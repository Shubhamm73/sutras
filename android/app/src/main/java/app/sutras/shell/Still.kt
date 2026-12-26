package app.sutras.shell

import android.app.Activity
import android.graphics.Bitmap
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.ColorDrawable
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.Gravity
import android.view.PixelCopy
import android.view.View

/**
 * Coming back to Sutras without a flicker. While Sutras is away, Android throws away what the page had drawn, and on the way back
 * the page can be empty for the first few frames. You then saw the plain colour behind it, and after that the page again.
 * So Sutras keeps a picture of the screen you left and puts it behind the page for a moment on return: an empty frame looks
 * like the screen you left. The picture stays in memory only, and is dropped as soon as the page has surely drawn.
 */
class Still(private val a: Activity) {
    private val main = Handler(Looper.getMainLooper())
    private var pic: Bitmap? = null
    private var at = 0L
    private var no = 0
    private var box: View? = null
    private var plain = 0xFF000000.toInt()
    private val drop = Runnable { clear() }

    /** The view behind the page, and its plain colour. */
    fun behind(v: View) { clear(); box = v; v.setBackgroundColor(plain) }
    fun colour(c: Int) { plain = c; val b = box ?: return; if (b.background !is BitmapDrawable) b.setBackgroundColor(c) }

    /** Leaving, with the screen still up. Something may only be in front of Sutras for a moment, so nothing changes yet. */
    fun take() {
        val v = a.window.decorView; if (box == null || v.width <= 0 || v.height <= 0) return
        clear(); val n = no
        try {
            val b = Bitmap.createBitmap(v.width, v.height, Bitmap.Config.ARGB_8888)
            PixelCopy.request(a.window, b, { r -> if (n == no && r == PixelCopy.SUCCESS) { b.setHasAlpha(false); pic = b; at = SystemClock.elapsedRealtime() } }, main)
        } catch (_: Exception) { } catch (_: OutOfMemoryError) { }
    }

    /** Out of sight. A picture from well before that may show an older screen, so it isn't used. */
    fun stopped() { if (pic != null && SystemClock.elapsedRealtime() - at > 3000) clear() }

    /** In front again, before the first frame. */
    fun show() {
        val b = pic ?: return; val v = box ?: return
        if (b.width != v.width || b.height != v.height) { clear(); return } // turned or folded meanwhile
        v.background = BitmapDrawable(a.resources, b).apply { gravity = Gravity.TOP or Gravity.START; setTargetDensity(b.density) }
        main.postDelayed(drop, 1500)
    }

    /** In front. If Sutras never went out of sight, the page is still drawn and the picture isn't needed. */
    fun front() { if (box?.background !is BitmapDrawable) clear() }

    private fun clear() {
        no++; main.removeCallbacks(drop); pic = null
        val v = box ?: return; if (v.background is BitmapDrawable) v.background = ColorDrawable(plain)
    }
}
