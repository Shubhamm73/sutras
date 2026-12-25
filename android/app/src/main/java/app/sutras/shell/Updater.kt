package app.sutras.shell

import android.app.Activity
import android.content.Intent
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.net.Uri
import android.os.SystemClock
import android.provider.Settings
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import kotlin.concurrent.thread

/**
 * Updates Sutras from inside Sutras. The new file comes only from Sutras' own site, and it is opened only if it is Sutras, signed with the same
 * key as this app, and newer. Android then shows its own "Update this app?" question.
 */
object Updater {
    @Volatile private var busy = false

    fun run(a: Activity, sha256: String, build: Int, tell: (JSONObject) -> Unit) {
        if (busy) return
        busy = true
        thread {
            try {
                val dir = File(a.cacheDir, "update").apply { mkdirs() }
                val f = File(dir, "sutras.apk")
                if (!(f.exists() && sha256.isNotEmpty() && sha(f) == sha256)) {
                    val c = URL("$SITE/downloads/sutras-android.apk?b=$build").openConnection() as HttpURLConnection
                    c.connectTimeout = 15000; c.readTimeout = 20000; c.useCaches = false
                    c.setRequestProperty("Cache-Control", "no-cache"); c.setRequestProperty("Accept-Encoding", "identity")
                    if (c.responseCode != 200) { tell(err("download")); return@thread }
                    val total = c.contentLengthLong
                    var got = 0L; var last = -1; var at = 0L
                    tell(JSONObject().put("pct", 0))
                    c.inputStream.use { i -> f.outputStream().use { o ->
                        val buf = ByteArray(65536)
                        while (true) {
                            val n = i.read(buf); if (n < 0) break
                            o.write(buf, 0, n); got += n
                            val p = if (total > 0) (got * 100 / total).toInt() else -1; val t = SystemClock.uptimeMillis()
                            if (p > last && (t - at >= 80 || p == 100)) { last = p; at = t; tell(JSONObject().put("pct", p)) }
                        }
                    } }
                    if (total > 0 && got < total) { f.delete(); tell(err("download")); return@thread } // the line went dead in the middle
                }
                if (sha256.isEmpty() || sha(f) != sha256) { f.delete(); tell(err("damaged")); return@thread }
                if (!ours(a, f)) { f.delete(); tell(err("other")); return@thread }
                a.runOnUiThread {
                    if (!a.packageManager.canRequestPackageInstalls()) {
                        // Some phones close an app when this switch is turned on, so what was waiting is written down.
                        MainActivity.prefs(a).edit().putLong("waiting", System.currentTimeMillis()).commit()
                        tell(JSONObject().put("allow", true))
                        try { a.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + a.packageName))) } catch (_: Exception) {}
                    } else { open(a, f); tell(JSONObject().put("opened", true)) }
                }
            } catch (_: Exception) { tell(err("download")) } finally { busy = false }
        }
    }

    /** Back from Android's "Allow from this source" switch: carry on with the file that is already here. */
    fun resume(a: Activity, tell: (JSONObject) -> Unit) {
        val p = MainActivity.prefs(a); val t = p.getLong("waiting", 0); if (t == 0L) return
        if (!a.packageManager.canRequestPackageInstalls()) { if (System.currentTimeMillis() - t > 30 * 60_000L) p.edit().remove("waiting").apply(); return }
        p.edit().remove("waiting").apply()
        val f = File(File(a.cacheDir, "update"), "sutras.apk")
        if (System.currentTimeMillis() - t < 30 * 60_000L && f.exists() && ours(a, f)) { open(a, f); tell(JSONObject().put("opened", true)) }
    }

    /** The file of an update that is already in goes. */
    fun tidy(a: Activity) { thread { val f = File(File(a.cacheDir, "update"), "sutras.apk"); if (f.exists() && !busy && !ours(a, f)) f.delete() } }

    private fun open(a: Activity, f: File) {
        val uri = FileProvider.getUriForFile(a, a.packageName + ".files", f)
        try {
            a.startActivity(Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK))
        } catch (_: Exception) {}
    }

    private fun err(k: String) = JSONObject().put("error", k)
    private fun sha(f: File): String {
        val d = MessageDigest.getInstance("SHA-256")
        f.inputStream().use { i -> val b = ByteArray(65536); while (true) { val n = i.read(b); if (n < 0) break; d.update(b, 0, n) } }
        return d.digest().joinToString("") { "%02x".format(it) }
    }
    private fun certs(p: PackageInfo?): Set<String> {
        val s = p?.signingInfo ?: return emptySet()
        val all = if (s.hasMultipleSigners()) s.apkContentsSigners else s.signingCertificateHistory
        return (all ?: emptyArray()).map { c -> MessageDigest.getInstance("SHA-256").digest(c.toByteArray()).joinToString("") { b -> "%02x".format(b) } }.toSet()
    }
    private fun ours(a: Activity, f: File): Boolean {
        val pm = a.packageManager
        val next = pm.getPackageArchiveInfo(f.path, PackageManager.GET_SIGNING_CERTIFICATES) ?: return false
        val mine = pm.getPackageInfo(a.packageName, PackageManager.GET_SIGNING_CERTIFICATES)
        val c = certs(mine)
        return next.packageName == a.packageName && next.longVersionCode > mine.longVersionCode && c.isNotEmpty() && certs(next) == c
    }
}
