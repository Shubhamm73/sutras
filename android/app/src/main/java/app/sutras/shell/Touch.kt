package app.sutras.shell

import android.content.Context
import android.media.AudioAttributes
import android.os.Build
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import org.json.JSONArray

/**
 * The touch under a tap. The page says how long each touch would be in a browser, with the quiet between them; here each becomes one of the phone's own
 * fine touches, light for a small number and firmer for a larger one. The phone's setting for touch feedback counts for it too.
 */
object Touch {
    fun feel(c: Context, a: JSONArray?) {
        val p = (0 until (a?.length() ?: 0)).map { a!!.optInt(it).coerceIn(0, 2000) }.take(12); if (p.isEmpty()) return
        val v = c.getSystemService(Vibrator::class.java) ?: return; if (!v.hasVibrator()) return
        try { play(v, effect(v, p)) } catch (_: Exception) {}
    }
    private fun effect(v: Vibrator, p: List<Int>): VibrationEffect {
        if (Build.VERSION.SDK_INT >= 31 && v.areAllPrimitivesSupported(VibrationEffect.Composition.PRIMITIVE_LOW_TICK, VibrationEffect.Composition.PRIMITIVE_TICK, VibrationEffect.Composition.PRIMITIVE_CLICK)) {
            val k = VibrationEffect.startComposition()
            for (i in p.indices step 2) {
                val quiet = if (i > 0) p[i - 1] else 0
                when { p[i] <= 4 -> k.addPrimitive(VibrationEffect.Composition.PRIMITIVE_LOW_TICK, .6f, quiet); p[i] <= 6 -> k.addPrimitive(VibrationEffect.Composition.PRIMITIVE_TICK, .6f, quiet)
                    p[i] <= 9 -> k.addPrimitive(VibrationEffect.Composition.PRIMITIVE_CLICK, .45f, quiet); else -> k.addPrimitive(VibrationEffect.Composition.PRIMITIVE_CLICK, .9f, quiet) }
            }
            return k.compose()
        }
        if (p.size == 1 && Build.VERSION.SDK_INT >= 29) return VibrationEffect.createPredefined(if (p[0] <= 6) VibrationEffect.EFFECT_TICK else VibrationEffect.EFFECT_CLICK)
        val t = LongArray(p.size + 1); p.forEachIndexed { i, x -> t[i + 1] = x.toLong() }; return VibrationEffect.createWaveform(t, -1)
    }
    private fun play(v: Vibrator, e: VibrationEffect) {
        if (Build.VERSION.SDK_INT >= 33) v.vibrate(e, VibrationAttributes.createForUsage(VibrationAttributes.USAGE_TOUCH))
        else @Suppress("DEPRECATION") v.vibrate(e, AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
    }
}
