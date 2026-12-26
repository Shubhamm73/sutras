package app.sutras.shell

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build
import android.os.SystemClock
import android.util.Log
import kotlin.concurrent.thread

/**
 * An update without Android's question. An app may put a newer version of itself in place (Android 12 and later) when it is signed with the same
 * key. Updater has checked the file first. Only the reader starts it, with Install; it goes in a minute or two after they leave Sutras, never while
 * Sutras is on the screen or reading aloud, because Android closes an app for it. If Android wants to ask after all, it asks at the next opening.
 */
object Soft {
    private const val TAG = "SutrasUpdate"
    private const val LEFT = 60_000L
    private const val BUSY = 10 * 60_000L
    private fun p(c: Context) = MainActivity.prefs(c)
    fun can(c: Context) = Build.VERSION.SDK_INT >= 31 && c.packageManager.canRequestPackageInstalls()
    private fun waits(c: Context) = p(c).getString("softSha", null) != null
    fun ready(c: Context, sha: String) { p(c).edit().putString("softSha", sha).remove("softAsk").apply(); Log.i(TAG, "ready") }
    fun drop(c: Context) { p(c).edit().remove("softSha").remove("softAsk").apply(); c.getSystemService(AlarmManager::class.java).cancel(turnAt(c)) }

    private fun turnAt(c: Context) = PendingIntent.getBroadcast(c, 70, Intent(c, SoftReceiver::class.java).setAction("in"), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    private fun later(c: Context, ms: Long) = c.getSystemService(AlarmManager::class.java).setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + ms, turnAt(c))
    /** Sutras is out of sight. */
    fun away(c: Context) { if (waits(c)) later(c, LEFT) }
    /** Back again: not now. If Android wanted to ask, this is the moment. */
    fun front(a: MainActivity) {
        if (!waits(a)) return
        a.getSystemService(AlarmManager::class.java).cancel(turnAt(a))
        if (p(a).getBoolean("softAsk", false)) { drop(a); Updater.ask(a) }
    }
    fun turn(c: Context) { if (!waits(c)) return; if (MainActivity.visible || Ear.playing()) later(c, BUSY) else put(c) }

    @Synchronized private fun put(c: Context) {
        val sha = p(c).getString("softSha", null) ?: return
        if (!can(c) || !Updater.good(c, sha)) { drop(c); return }
        try {
            val f = Updater.file(c); val pi = c.packageManager.packageInstaller
            for (s in pi.mySessions) try { pi.abandonSession(s.sessionId) } catch (_: Exception) {}
            val how = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL).apply {
                setAppPackageName(c.packageName); setSize(f.length()); if (Build.VERSION.SDK_INT >= 31) setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
            }
            pi.openSession(pi.createSession(how)).use { s ->
                s.openWrite("sutras", 0, f.length()).use { o -> f.inputStream().use { it.copyTo(o, 65536) }; s.fsync(o) }
                val said = PendingIntent.getBroadcast(c, 71, Intent(c, SoftReceiver::class.java).setAction("said"), PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0))
                Log.i(TAG, "going in"); s.commit(said.intentSender)
            }
        } catch (e: Exception) { Log.w(TAG, "put", e); p(c).edit().putBoolean("softAsk", true).apply() }
    }
    /** Android's answer. When it went well this app is already gone, and the new one tidies up (DailyAgain). */
    fun said(c: Context, i: Intent) {
        val s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE); Log.i(TAG, "status $s ${i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)}")
        if (s != PackageInstaller.STATUS_SUCCESS) p(c).edit().putBoolean("softAsk", true).apply()
    }
}

class SoftReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) {
        val a = c.applicationContext; if (i.action == "said") { Soft.said(a, i); return }
        val r = goAsync(); thread { try { Soft.turn(a) } finally { r.finish() } }
    }
}
