package app.sutras.shell

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.net.Uri
import android.util.Log
import android.view.View
import android.widget.RemoteViews
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.work.BackoffPolicy
import androidx.work.Constraints
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.time.LocalTime
import java.time.ZoneId
import java.time.ZonedDateTime
import java.util.concurrent.TimeUnit
import kotlin.concurrent.thread

/**
 * The two notifications Sutras may send, made on the phone itself: today's edition, once, when it is live and can be heard; and a quick story at
 * about 1:30 PM and 8 PM on a day Sutras hasn't been opened. Never between 10 PM and 7 AM, never more than three a day, and a new one replaces the old.
 *
 * An alarm wakes at each time worth looking. With no internet then, a job waits for it and looks again the moment it returns. Both are set again
 * after a restart, an update of the app or a changed clock. look() may run any number of times: what was sent is written down.
 */
object Daily {
    private val INDIA: ZoneId = ZoneId.of("Asia/Kolkata")
    private const val TAG = "SutrasDaily"
    private const val NOTE = 1
    private fun p(c: Context) = c.getSharedPreferences("daily", Context.MODE_PRIVATE)
    private fun now() = ZonedDateTime.now(INDIA)
    private fun t(h: Int, m: Int = 0) = LocalTime.of(h, m)

    private val SEVEN = t(7); private val NOON = t(12); private val LAST_LOOK = t(12, 50) // an edition late in the morning still gets its 45 minutes
    private val NOONSTORY = t(13, 30); private val NOONSTORY_END = t(17); private val EVENING = t(20); private val EVENING_END = t(21, 45)

    // ---- what the reader chose, and what Android allows ----

    fun channels(c: Context) {
        val m = c.getSystemService(NotificationManager::class.java)
        m.createNotificationChannel(NotificationChannel("edition", "Today’s edition", NotificationManager.IMPORTANCE_DEFAULT).apply { description = "Once, when the day’s Sutras is in"; setShowBadge(false) })
        m.createNotificationChannel(NotificationChannel("story", "A quick story", NotificationManager.IMPORTANCE_DEFAULT).apply { description = "On a day you haven’t opened Sutras"; setShowBadge(false) })
    }
    fun allowed(c: Context) = NotificationManagerCompat.from(c).areNotificationsEnabled()
    private fun open(c: Context, k: String) = c.getSystemService(NotificationManager::class.java).getNotificationChannel(k)?.importance != NotificationManager.IMPORTANCE_NONE
    private fun on(c: Context, k: String) = p(c).getBoolean("on_$k", true)
    fun set(c: Context, k: String, on: Boolean) { if (k == "edition" || k == "story") { p(c).edit().putBoolean("on_$k", on).apply(); plan(c) } }
    fun state(c: Context): JSONObject = JSONObject().put("edition", on(c, "edition")).put("story", on(c, "story")).put("allowed", allowed(c))
        .put("editionOpen", open(c, "edition")).put("storyOpen", open(c, "story"))

    // ---- what the reader has done today ----

    /** Sutras came to the front: no story is needed today. */
    fun opened(c: Context) { val d = now().toLocalDate().toString(); if (p(c).getString("opened", "") != d) { p(c).edit().putString("opened", d).apply(); plan(c) } }
    /** The page shows this day's edition. */
    fun seen(c: Context, d: String) {
        if (d.isEmpty()) return
        val news = p(c).getString("seen", "") != d; p(c).edit().putString("seen", d).apply()
        if (d == now().toLocalDate().toString()) { NotificationManagerCompat.from(c).cancel(NOTE); if (news) plan(c) }
    }

    // ---- when to look next ----

    fun plan(c: Context) {
        val n = now(); val day = n.toLocalDate(); val d = day.toString(); val h = n.toLocalTime(); val q = p(c)
        val times = ArrayList<ZonedDateTime>()
        fun at(x: LocalTime) = day.atTime(x).atZone(INDIA)
        if (on(c, "edition") && q.getString("told", "") != d && q.getString("seen", "") != d) {
            if (h < SEVEN) times += at(SEVEN) else if (h < NOON || (h < LAST_LOOK && q.getString("firstDay", "") == d)) times += n.plusMinutes(15)
        }
        if (on(c, "story") && q.getString("opened", "") != d) { if (h < NOONSTORY) times += at(NOONSTORY); if (h < EVENING) times += at(EVENING) }
        if (Kept.due(c) || h < Kept.FIRST) { if (h < Kept.FIRST) times += at(Kept.FIRST) else if (h < NOON) times += n.plusMinutes(15) }
        times += day.plusDays(1).atTime(Kept.FIRST).atZone(INDIA)
        val next = times.min()
        val i = PendingIntent.getBroadcast(c, 1, Intent(c, DailyAlarm::class.java), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        c.getSystemService(AlarmManager::class.java).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.toInstant().toEpochMilli(), i)
        Log.i(TAG, "next look $next")
    }

    /** An alarm or a restart: look now, or as soon as there is internet. */
    fun wake(c: Context, done: () -> Unit) {
        thread {
            try { if (!online(c) || !turn(c)) whenOnline(c) } catch (e: Exception) { Log.w(TAG, "look failed", e); whenOnline(c) }
            plan(c); done()
        }
    }
    /** The day comes to the phone first, then the look: a notification opens onto something that is already here. */
    fun turn(c: Context): Boolean { val a = Kept.bring(c); val b = look(c); return a && b }
    private fun online(c: Context): Boolean { val m = c.getSystemService(ConnectivityManager::class.java); return m.getNetworkCapabilities(m.activeNetwork)?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true }
    private fun whenOnline(c: Context) {
        Log.i(TAG, "waits for the internet")
        WorkManager.getInstance(c).enqueueUniqueWork("look", ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<DailyWork>()
            .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()).setBackoffCriteria(BackoffPolicy.LINEAR, 2, TimeUnit.MINUTES).build())
    }

    // ---- the look itself. False: the internet was needed and wasn't there ----

    @Synchronized fun look(c: Context): Boolean {
        val n = now(); val d = n.toLocalDate().toString(); val h = n.toLocalTime(); val q = p(c); val here = LocalTime.now()
        if (h < SEVEN || h >= t(22) || here < SEVEN || here >= t(22) || !allowed(c)) return true
        val edition = h < LAST_LOOK && on(c, "edition") && open(c, "edition") && q.getString("told", "") != d && q.getString("seen", "") != d
        val slot = if (h >= NOONSTORY && h < NOONSTORY_END) 1 else if (h >= EVENING && h < EVENING_END) 2 else 0
        val storyDay = q.getString("storyDay", "") == d; val last = if (storyDay) q.getInt("storySlot", 0) else 0
        val story = slot > last && on(c, "story") && open(c, "story") && q.getString("opened", "") != d
        if (!edition && !story) return true
        val j = fetch() ?: return false
        if (j.optString("date") != d) { Log.i(TAG, "no edition for $d yet"); return true }
        val posts = j.optJSONArray("posts") ?: return true
        if (edition) {
            // first met now, or published earlier than that: whichever is sooner starts the 45 minutes. A correction later in the day never starts it again.
            if (q.getString("firstDay", "") != d) {
                val at = try { ZonedDateTime.parse(j.optString("at")).toInstant().toEpochMilli() } catch (_: Exception) { Long.MAX_VALUE }
                q.edit().putString("firstDay", d).putLong("firstAt", minOf(at, System.currentTimeMillis())).apply()
            }
            if (j.optBoolean("rec") || System.currentTimeMillis() - q.getLong("firstAt", 0) >= 45 * 60_000L) {
                q.edit().putString("told", d).commit()
                note(c, "edition", "Today’s Sutras is in", j.optString("top"), d, posts.optJSONObject(0), j.optBoolean("rec"))
            }
            return true
        }
        val had = if (storyDay) q.getStringSet("storyKeys", emptySet())!! else emptySet()
        val top = j.optString("top")
        val fit = (0 until posts.length()).mapNotNull { posts.optJSONObject(it) }.filter { it.optString("mood") in setOf("light", "warm", "calm") && it.optString("top").isNotBlank() && it.optString("key").isNotBlank() && it.optString("key") !in had }
        // not the line this morning's notification already showed, and a light or warm one before a calm one
        val best = fit.filter { it.optString("top") != top }.ifEmpty { fit }.let { l -> l.filter { it.optString("mood") != "calm" }.ifEmpty { l } }
        if (best.isEmpty()) return true
        val x = best[Math.floorMod((d + slot).hashCode(), best.size)]
        q.edit().putString("storyDay", d).putInt("storySlot", slot).putStringSet("storyKeys", had + x.optString("key")).commit()
        note(c, "story", "A quick story", x.optString("top"), d + "." + x.optString("key"), x)
        return true
    }

    private fun fetch(): JSONObject? = try {
        val u = URL("$SITE/data/today.json?t=${System.currentTimeMillis()}").openConnection() as HttpURLConnection
        u.connectTimeout = 7000; u.readTimeout = 7000; u.useCaches = false; u.setRequestProperty("Cache-Control", "no-cache")
        if (u.responseCode == 200) JSONObject(u.inputStream.use { it.readBytes().decodeToString() }) else if (u.responseCode == 404) JSONObject() else null
    } catch (e: Exception) { Log.i(TAG, "no answer: ${e.message}"); null }

    private fun note(c: Context, k: String, title: String, text: String, go: String, post: JSONObject? = null, rec: Boolean = false) {
        channels(c)
        val b = plain(c, k, title, text, Today.open(c, go, 2)).setCategory(NotificationCompat.CATEGORY_RECOMMENDATION)
        val pic = if (post != null && post.optBoolean("pic")) try { Kept.picture(c, go.take(10), post.optString("key")) } catch (_: Exception) { null } else null
        if (pic != null) {
            val w = minOf(900, pic.width)
            val big = RemoteViews(c.packageName, R.layout.note).apply { setTextViewText(R.id.title, title); setTextViewText(R.id.text, text); setImageViewBitmap(R.id.pic, round(Kept.cut(pic, 2f), w, w / 2, 14f * w / 330)); setViewVisibility(R.id.pic, View.VISIBLE) }
            b.setLargeIcon(round(Kept.cut(pic, 1f), 192, 192, 30f)).setCustomBigContentView(big).setStyle(NotificationCompat.DecoratedCustomViewStyle())
        } else b.setStyle(NotificationCompat.BigTextStyle().bigText(text))
        if (k == "story") b.addAction(0, "Keep", PendingIntent.getBroadcast(c, 8, Intent(c, KeepTap::class.java).putExtra("go", go), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
        else if (rec) b.addAction(0, "Listen", Today.open(c, "listen", 22))
        post(c, b, true); Log.i(TAG, "sent $k $go${if (pic != null) " with its picture" else ""}")
    }
    private fun plain(c: Context, k: String, title: String, text: String, tap: PendingIntent) = NotificationCompat.Builder(c, k).setSmallIcon(R.drawable.ic_note).setColor(0xFFF4A340.toInt()).setContentTitle(title).setContentText(text)
        .setContentIntent(tap).setAutoCancel(true).setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
    private fun post(c: Context, b: NotificationCompat.Builder, new: Boolean) { val m = NotificationManagerCompat.from(c); try { if (new) m.cancel(NOTE); m.notify(NOTE, b.build()) } catch (e: SecurityException) { Log.w(TAG, "not allowed") } }
    private fun round(b: Bitmap, w: Int, h: Int, r: Float): Bitmap {
        val o = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); val a = RectF(0f, 0f, w.toFloat(), h.toFloat()); val c = Canvas(o)
        c.clipPath(Path().apply { addRoundRect(a, r, r, Path.Direction.CW) }); c.drawBitmap(b, null, a, Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)); return o
    }

    // ---- Keep, tapped on a notification. The book lives in the page, so it waits here until the page has put it there ----

    fun keep(c: Context, go: String) {
        if (!Regex("\\d{4}-\\d\\d-\\d\\d\\.[a-z0-9-]+").matches(go)) return
        p(c).edit().putStringSet("kept", kept(c) + go).commit()
        // the same notification, for a moment, saying what the tap did
        post(c, plain(c, "story", "Kept", "It’s in your book.", Today.open(c, "book", 23)).setSilent(true).setOnlyAlertOnce(true).setTimeoutAfter(5000), false)
        MainActivity.here?.get()?.tellKept()
    }
    fun kept(c: Context): Set<String> = p(c).getStringSet("kept", emptySet())!!.toSet()
    fun keptOk(c: Context, l: Set<String>) { p(c).edit().putStringSet("kept", kept(c) - l).apply() }
}

class KeepTap : BroadcastReceiver() { override fun onReceive(c: Context, i: Intent) { Daily.keep(c.applicationContext, i.getStringExtra("go") ?: "") } }

class DailyAlarm : BroadcastReceiver() { override fun onReceive(c: Context, i: Intent) { val r = goAsync(); Daily.wake(c.applicationContext) { r.finish() } } }

class DailyAgain : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        if (i.action !in setOf(Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED, Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED)) return
        val r = goAsync(); val a = c.applicationContext; if (i.action == Intent.ACTION_MY_PACKAGE_REPLACED) Soft.drop(a) // the new one is in
        thread { try { Today.draw(a) } catch (_: Exception) {}; Daily.wake(a) { r.finish() } }
    }
}

class DailyWork(c: Context, w: WorkerParameters) : Worker(c, w) {
    override fun doWork(): Result = if (Daily.turn(applicationContext)) { Daily.plan(applicationContext); Result.success() } else Result.retry()
}
