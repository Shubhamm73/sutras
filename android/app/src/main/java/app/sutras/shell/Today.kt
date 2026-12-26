package app.sutras.shell

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.os.Build
import android.os.Bundle
import android.text.StaticLayout
import android.text.TextPaint
import android.util.TypedValue
import android.view.View
import android.widget.RemoteViews
import kotlin.concurrent.thread

/**
 * The widget: today's first line and the ordinary side of its picture. A tap opens that post; Listen starts the briefing. It wears the look chosen in
 * Sutras. No numbers on it and nothing that asks. It is drawn again when a new day has been brought (Kept), and never by a timer.
 */
object Today {
    fun draw(c: Context) { val m = AppWidgetManager.getInstance(c); for (k in listOf(TodayWide::class.java, TodaySmall::class.java)) for (id in m.getAppWidgetIds(ComponentName(c, k))) draw(c, m, id, k == TodaySmall::class.java) }

    fun draw(c: Context, m: AppWidgetManager, id: Int, small: Boolean) {
        val o = m.getAppWidgetOptions(id); fun n(k: String, d: Int) = o.getInt(k, 0).let { if (it > 40) it else d }
        val w0 = n(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, if (small) 150 else 320); val w1 = n(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, w0)
        val h0 = n(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 150); val h1 = n(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, h0)
        try { m.updateAppWidget(id, RemoteViews(one(c, w1, h0), one(c, w0, h1))) } catch (e: Exception) { android.util.Log.w("SutrasToday", "not drawn", e) }
    }

    private fun one(c: Context, w: Int, h: Int): RemoteViews {
        val a = Kept.about(c); val l = MainActivity.prefs(c).getBoolean("light", false); val d = c.resources.displayMetrics.density.coerceAtMost(3f); val wide = w >= 230
        val v = RemoteViews(c.packageName, if (wide) R.layout.today_wide else R.layout.today_small)
        val post = a?.optJSONArray("posts")?.optJSONObject(0); val day = a?.optString("date") ?: ""; val text = post?.optString("top")?.takeIf { it.isNotBlank() } ?: "Every ordinary thing has a loose end. Pull it."
        val b = if (post != null && post.optBoolean("pic")) (Kept.picture(c, day, post.optString("key"), if (l) ".l" else ".w") ?: Kept.picture(c, day, post.optString("key"))) else null
        v.setInt(android.R.id.background, "setBackgroundResource", if (l) R.drawable.today_light else R.drawable.today_dark)
        val ink = if (l) 0xFF17130E.toInt() else 0xFFF3EFE8.toInt(); v.setTextColor(R.id.line, ink)
        val go = if (post != null && day.isNotEmpty()) "$day.${post.optString("key")}" else ""
        v.setOnClickPendingIntent(android.R.id.background, open(c, go, 20))
        if (wide) {
            val side = minOf(h, (w * (if (w < 290) .5f else .54f)).toInt()); val listen = a?.optBoolean("rec") == true && h >= 104
            if (b != null) v.setImageViewBitmap(R.id.pic, stand(b, (side * d).toInt(), (h * d).toInt(), d)) else v.setViewVisibility(R.id.pic, View.GONE)
            v.setTextColor(R.id.su, ink); v.setViewVisibility(R.id.su, if (h >= 104) View.VISIBLE else View.GONE)
            v.setViewVisibility(R.id.listen, if (listen) View.VISIBLE else View.GONE)
            if (listen) { v.setTextColor(R.id.listen, if (l) 0xFFA85C00.toInt() else 0xFFF4A340.toInt()); v.setTextViewCompoundDrawablesRelative(R.id.listen, if (l) R.drawable.ic_play_light else R.drawable.ic_play, 0, 0, 0); v.setOnClickPendingIntent(R.id.listen, open(c, "listen", 21)) }
            val right = if (b != null) side + 9 else 18; val t = if (h >= 104) 42 else 14; val f = if (listen) 48 else 14
            v.setViewPadding(R.id.box, px(c, 18), px(c, t), px(c, right), px(c, f)); fit(c, v, text, w - 18 - right, h - t - f, 18)
        } else {
            /* the line comes first: where it is long, the picture gives it room until all of it stands */
            var t = 16
            if (b != null) for (k in SHARE) {
                val ph = (h * k).toInt(); val p = Kept.cut(b, w.toFloat() / ph); val g = floor(p); t = (ph * g).toInt() + 5
                if (k > SHARE.last() && size(c, text, w - 26, h - t - 11, 16).first < 13f) continue
                v.setImageViewBitmap(R.id.pic, dress(p, (w * d).toInt(), (ph * d).toInt(), d, false, g)); break
            } else v.setViewVisibility(R.id.pic, View.GONE)
            v.setViewPadding(R.id.box, px(c, 14), px(c, t), px(c, 12), px(c, 11)); fit(c, v, text, w - 26, h - t - 11, 16)
        }
        return v
    }
    private fun px(c: Context, v: Int) = (v * c.resources.displayMetrics.density).toInt()
    private val SHARE = floatArrayOf(.6f, .54f, .48f, .42f)
    /** The largest size at which the whole line stands, and how many lines it may have; where none does, it ends with "…". */
    private fun size(c: Context, s: String, w: Int, h: Int, max: Int): Pair<Float, Int> {
        val p = TextPaint(Paint.ANTI_ALIAS_FLAG).apply { typeface = Typeface.SERIF }; val dm = c.resources.displayMetrics; var z = max.toFloat()
        while (true) {
            p.textSize = z * dm.density; val l = StaticLayout.Builder.obtain(s, 0, s.length, p, (w * dm.density).toInt().coerceAtLeast(40)).setLineSpacing(0f, 1.08f).build()
            if (l.height <= h * dm.density) return z to 12
            if (z <= 12f) return 11.5f to (h * dm.density / (l.height / l.lineCount.toFloat())).toInt().coerceAtLeast(1); z -= .5f
        }
    }
    private fun fit(c: Context, v: RemoteViews, s: String, w: Int, h: Int, max: Int) { val (z, n) = size(c, s, w, h, max); v.setTextViewText(R.id.line, s); v.setTextViewTextSize(R.id.line, TypedValue.COMPLEX_UNIT_DIP, maxOf(z, 12f)); v.setInt(R.id.line, "setMaxLines", n) }
    /** Where the scene ends, as a part of the picture's height: under its ground there is only the plain page. */
    private fun floor(b: Bitmap): Float {
        val s = Bitmap.createScaledBitmap(b, 24, 240, true); val bg = s.getPixel(0, 239); fun far(p: Int) = listOf(16, 8, 0).any { kotlin.math.abs((p shr it and 255) - (bg shr it and 255)) > 14 }
        return ((239 downTo 80).firstOrNull { y -> (0 until 24).count { far(s.getPixel(it, y)) } > 0 }?.plus(1) ?: 240) / 240f
    }
    /** Beside the words the scene stands whole, the lowest thing in it just above the widget's foot, as high as the widget: Android draws it to that height. */
    private fun stand(b: Bitmap, w: Int, h: Int, d: Float): Bitmap {
        val q = Kept.box(b, w / h.toFloat()); val foot = minOf(b.height.toFloat(), floor(b) * b.height / .94f)
        val rh = minOf(q.height(), foot); val rw = rh * w / h; val x = (q.centerX() - rw / 2).coerceIn(0f, maxOf(0f, b.width - rw)); val r = RectF(x, foot - rh, x + rw, foot)
        val o = Bitmap.createBitmap(w.coerceAtLeast(1), h.coerceAtLeast(1), Bitmap.Config.ARGB_8888); val k = h / r.height()
        Canvas(o).drawBitmap(b, null, RectF(-r.left * k, -r.top * k, (b.width - r.left) * k, (b.height - r.top) * k), Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG))
        return dress(o, w, h, d, true, 1f)
    }
    /** The picture melts into the widget at its edges. */
    private fun dress(b: Bitmap, w: Int, h: Int, d: Float, side: Boolean, floor: Float, from: Float = floor - .05f): Bitmap {
        val o = Bitmap.createBitmap(w.coerceAtLeast(1), h.coerceAtLeast(1), Bitmap.Config.ARGB_8888); val c = Canvas(o); val r = RectF(0f, 0f, w.toFloat(), h.toFloat())
        if (Build.VERSION.SDK_INT < 31) c.clipPath(android.graphics.Path().apply { addRoundRect(r, 22 * d, 22 * d, android.graphics.Path.Direction.CW) })
        c.drawBitmap(b, null, r, Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG))
        val q = Paint().apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.DST_IN) }; val on = 0xFF000000.toInt()
        if (side) { q.shader = LinearGradient(0f, 0f, w * .2f, 0f, intArrayOf(0, 0x28000000, 0xD7000000.toInt(), on), floatArrayOf(0f, .25f, .75f, 1f), Shader.TileMode.CLAMP); c.drawRect(r, q) }
        q.shader = LinearGradient(0f, h * from, 0f, h * floor, on, 0, Shader.TileMode.CLAMP); c.drawRect(r, q)
        return o
    }
    fun open(c: Context, go: String, no: Int): PendingIntent = PendingIntent.getActivity(c, no, Intent(c, MainActivity::class.java).setAction("open.$no").putExtra("go", go).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
}

open class TodayWide : AppWidgetProvider() {
    override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) {
        val r = goAsync(); val a = c.applicationContext
        thread { try { for (i in ids) Today.draw(a, m, i, this is TodaySmall); if (Kept.about(a)?.optString("date") != Kept.today()) Kept.bring(a) } catch (_: Exception) {} finally { r?.finish() } }
    }
    override fun onAppWidgetOptionsChanged(c: Context, m: AppWidgetManager, id: Int, o: Bundle) { val a = c.applicationContext; val r = goAsync(); thread { try { Today.draw(a, m, id, this is TodaySmall) } finally { r?.finish() } } }
}
class TodaySmall : TodayWide()
