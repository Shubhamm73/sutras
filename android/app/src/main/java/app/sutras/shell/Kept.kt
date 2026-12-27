package app.sutras.shell

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.util.Log
import android.webkit.WebResourceResponse
import androidx.work.Constraints
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.time.LocalTime
import java.time.ZoneId
import java.time.ZonedDateTime

/**
 * The day, brought before it is opened. In the morning the edition, the pictures of its scenes and the picture for the widget come to the phone, and
 * on Wi-Fi the recording too. The page is handed the edition with its first line, so it opens at once; its pictures come from here, and what the
 * recording needs does when there is no internet. A correction made later in the day still reaches the page from the site, as before.
 */
object Kept {
    private const val TAG = "SutrasKept"
    private val INDIA: ZoneId = ZoneId.of("Asia/Kolkata")
    private fun p(c: Context) = c.getSharedPreferences("kept", Context.MODE_PRIVATE)
    private fun dir(c: Context, n: String = "") = File(File(c.filesDir, "kept"), n).apply { mkdirs() }
    private fun day(c: Context) = File(dir(c), "latest.json")
    fun today(): String = ZonedDateTime.now(INDIA).toLocalDate().toString()

    fun online(c: Context): Boolean { val m = c.getSystemService(ConnectivityManager::class.java); return m.getNetworkCapabilities(m.activeNetwork)?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true }
    /** What today.json said when the day was brought: its date, first line, whether it can be heard. */
    fun about(c: Context): JSONObject? = try { p(c).getString("about", null)?.let { JSONObject(it) } } catch (_: Exception) { null }
    /** Today's edition, as the page wants it; null when it isn't here. */
    fun edition(c: Context): String? = if (about(c)?.optString("date") == today()) try { day(c).readText().takeIf { it.isNotBlank() } } catch (_: Exception) { null } else null

    /** Is there something to look for now? Until noon, and while the recording is still missing. */
    fun due(c: Context): Boolean {
        val a = about(c); if (a == null) return true
        val h = ZonedDateTime.now(INDIA).toLocalTime(); return h >= FIRST && (a.optString("date") != today() || (!a.optBoolean("rec") && h < LocalTime.NOON))
    }
    val FIRST: LocalTime = LocalTime.of(6, 15)

    fun json(path: String): JSONObject? = get(path)?.let { try { JSONObject(it.decodeToString()) } catch (_: Exception) { null } }
    private fun get(path: String): ByteArray? = try {
        val u = URL("$SITE/$path").openConnection() as HttpURLConnection; u.connectTimeout = 7000; u.readTimeout = 9000; u.useCaches = false; u.setRequestProperty("Cache-Control", "no-cache")
        if (u.responseCode == 200) { val n = u.contentLengthLong; u.inputStream.use { it.readBytes() }.takeIf { n <= 0 || u.contentEncoding != null || it.size.toLong() == n } } else null
    } catch (_: Exception) { null }
    private fun put(f: File, b: ByteArray): Boolean { val t = File(f.path + ".part"); t.writeBytes(b); return t.renameTo(f) }

    /** False only when the internet was needed and failed. */
    @Synchronized fun bring(c: Context): Boolean {
        if (!due(c)) return true
        val j = json("data/today.json") ?: return false; val d = j.optString("date"); if (!Regex("\\d{4}-\\d\\d-\\d\\d").matches(d)) return true
        val had = about(c); if (had != null && had.optString("date") == d && had.optBoolean("rec") == j.optBoolean("rec")) { Log.i(TAG, "nothing newer than $d"); return true }
        if (had?.optString("date") != d) {
            val b = get("data/latest.json") ?: return false
            if (try { JSONObject(b.decodeToString()).optString("date") } catch (_: Exception) { "" } != d) return true // the site is changing just now: the next look
            put(day(c), b)
            val a = j.optJSONArray("art"); val art = dir(c, "art"); var n = 0
            for (i in 0 until minOf(a?.length() ?: 0, 160)) { val x = a!!.optString(i); if (ART.matches(x)) { val f = File(art, x.replace('/', '_')); if (!f.exists()) { get("art/$x")?.let { put(f, it); n++ } } } }
            val top = j.optJSONArray("posts")?.optJSONObject(0); if (top != null && top.optBoolean("pic")) for (l in listOf("", ".w", ".l")) picture(c, d, top.optString("key"), l)
            dir(c, "pic").listFiles()?.filter { System.currentTimeMillis() - it.lastModified() > 7 * 86400000L }?.forEach { it.delete() }
            Log.i(TAG, "brought $d, $n new pictures")
        }
        p(c).edit().putString("about", j.toString()).commit()
        Today.draw(c); if (j.optBoolean("rec")) voiceSoon(c)
        return true
    }
    private val ART = Regex("(p/)?[a-z0-9-]+\\.webp")

    /** A post's ordinary side, as the page draws it (tools/share_pictures.mjs). From the phone, or fetched now. For the widget: .w on black, .l on white. */
    fun picture(c: Context, d: String, key: String, kind: String = ""): Bitmap? {
        if (!Regex("[a-z0-9-]+").matches(key)) return null
        val n = "$d.$key$kind.webp"; val f = File(dir(c, "pic"), n)
        if (!f.exists()) get("data/pic/$n")?.let { put(f, it) }
        return if (f.exists()) BitmapFactory.decodeFile(f.path) else null
    }
    /** Cut to a shape round what stands in the picture, so nothing of it is lost and little of the dark round it is kept. */
    fun cut(b: Bitmap, ratio: Float): Bitmap = box(b, ratio).let { Bitmap.createBitmap(b, it.left.toInt(), it.top.toInt(), it.width().toInt().coerceAtLeast(1), it.height().toInt().coerceAtLeast(1)) }
    fun box(b: Bitmap, ratio: Float): android.graphics.RectF {
        val s = Bitmap.createScaledBitmap(b, 48, 48 * b.height / b.width, true); val bg = s.getPixel(1, 1); var x0 = 99; var y0 = 99; var x1 = -1; var y1 = -1
        fun far(p: Int) = maxOf(kotlin.math.abs((p shr 16 and 255) - (bg shr 16 and 255)), kotlin.math.abs((p shr 8 and 255) - (bg shr 8 and 255)), kotlin.math.abs((p and 255) - (bg and 255))) > 56
        for (y in 0 until s.height) for (x in 0 until s.width) if (far(s.getPixel(x, y))) { x0 = minOf(x0, x); y0 = minOf(y0, y); x1 = maxOf(x1, x); y1 = maxOf(y1, y) }
        val k = b.width / 48f; if (x1 < 0) { x0 = 0; y0 = 0; x1 = 47; y1 = s.height - 1 }
        val cx = (x0 + x1 + 1) / 2f * k; val cy = (y0 + y1 + 1) / 2f * k
        var h = maxOf((y1 - y0 + 1) * k * 1.1f, b.height * .6f, (x1 - x0 + 1) * k * 1.06f / ratio); var w = h * ratio
        if (w > b.width) { w = b.width.toFloat(); h = w / ratio }; if (h > b.height) { h = b.height.toFloat(); w = h * ratio }
        val x = (cx - w / 2).coerceIn(0f, b.width - w); val y = (cy - h / 2).coerceIn(0f, b.height - h)
        return android.graphics.RectF(x, y, x + w, y + h)
    }

    // ---- the recording: 7 MB, so on Wi-Fi only. Without it, Listen fetches it when it is tapped, as before ----

    private fun voiceSoon(c: Context) = WorkManager.getInstance(c).enqueueUniqueWork("voice", ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<KeptWork>().setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.UNMETERED).build()).build())
    fun voice(c: Context): Boolean {
        val d = about(c)?.optString("date") ?: return true; if (d != today()) return true
        val a = dir(c, "audio"); val b = get("data/audio/brief-$d.json") ?: return false; val j = try { JSONObject(b.decodeToString()) } catch (_: Exception) { return true }
        val v = j.optLong("size").takeIf { it > 0 } ?: j.optLong("dur"); if (!Ear.bring(c, "data/audio/brief-$d.mp3" + if (v > 0) "?v=$v" else "")) return false
        a.listFiles()?.filter { it.name.startsWith("brief-") }?.forEach { it.delete() }; put(File(a, "brief-$d.json"), b)
        // the bell and the few words between posts, kept once
        val q = get("data/audio/cues/cues.json") ?: return false; val k = try { JSONObject(q.decodeToString()).optJSONObject("cues") } catch (_: Exception) { null } ?: return true
        val all = arrayListOf("bell.mp3"); for (n in k.keys()) { val l = k.optJSONArray(n) ?: continue; for (i in 0 until l.length()) l.optJSONObject(i)?.optString("f")?.let { all += it } }
        for (f in all.distinct()) if (!Ear.bring(c, "data/audio/cues/$f")) return false
        put(File(a, "cues.json"), q); Log.i(TAG, "the recording of $d is here"); return true
    }

    // ---- what the page asks the site for, answered from the phone ----

    fun serve(c: Context, u: Uri, method: String): WebResourceResponse? {
        if (method != "GET" || "${u.scheme}://${u.host}" != SITE) return null; val q = u.path ?: return null
        if (q.startsWith("/art/")) { val n = q.removePrefix("/art/"); if (!ART.matches(n)) return null; return file(File(dir(c, "art"), n.replace('/', '_')), "image/webp", "public, max-age=604800") }
        if (q.startsWith("/data/audio/") && q.endsWith(".json") && !online(c)) return file(File(dir(c, "audio"), q.substringAfterLast('/')), "application/json", "no-store")
        return null
    }
    private fun file(f: File, type: String, keep: String): WebResourceResponse? = try { if (f.exists()) WebResourceResponse(type, if (type.startsWith("image")) null else "utf-8", 200, "OK", mapOf("Cache-Control" to keep), f.inputStream()) else null } catch (_: Exception) { null }
}

class KeptWork(c: Context, w: WorkerParameters) : Worker(c, w) { override fun doWork(): Result = if (Kept.voice(applicationContext)) Result.success() else if (runAttemptCount > 8) Result.failure() else Result.retry() }
