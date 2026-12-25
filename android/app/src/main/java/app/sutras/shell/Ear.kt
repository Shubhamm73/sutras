package app.sutras.shell

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.ForwardingPlayer
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.FileDataSource
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.ClippingMediaSource
import androidx.media3.exoplayer.source.ConcatenatingMediaSource2
import androidx.media3.exoplayer.source.MediaSource
import androidx.media3.exoplayer.source.ProgressiveMediaSource
import androidx.media3.exoplayer.source.SilenceMediaSource
import androidx.media3.extractor.DefaultExtractorsFactory
import androidx.media3.extractor.mp3.Mp3Extractor
import androidx.media3.session.CommandButton
import androidx.media3.session.DefaultMediaNotificationProvider
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import androidx.media3.session.SessionCommand
import androidx.media3.session.SessionResult
import com.google.common.collect.ImmutableList
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

/**
 * The briefing, played by the phone itself and not by the page. In the browser the page's own timers put the bell and the few words between two
 * posts; a hidden page's timers are slowed down, so with the screen off the reading would stop between posts. Here every part is laid out
 * beforehand, as one list: quiet, bell and words, quiet, the post. Nothing is timed while it plays.
 *
 * The page sends the parts in the reader's own order (src/js/35-app-listen.js) and is told where the reading is.
 */
@UnstableApi
object Ear {
    class Part(val key: String, val title: String, val kind: String, val t0: Long, val t1: Long, val cue: String?, val cueMs: Long, val before: Long, val after: Long) { val gap get() = before + cueMs + after }

    var told: ((JSONObject) -> Unit)? = null
    internal var svc: EarService? = null
    private val main = Handler(Looper.getMainLooper())
    private var parts: List<Part> = emptyList()
    private var audio = ""
    private var files: Map<String, File> = emptyMap()
    private var rate = 1f
    private var no = 0
    private var on = false // a reading is open, playing or paused
    private var at = 0
    private var pos = 0L
    private var heardAll = LinkedHashSet<String>()

    fun heard(c: Context, m: JSONObject) {
        when (m.optString("do")) {
            "start" -> start(c.applicationContext, m)
            "play" -> play(c)
            "pause" -> svc?.player?.pause()
            "next" -> step(c, 1)
            "back" -> step(c, -1)
            "rate" -> { rate = m.optDouble("rate", 1.0).toFloat(); svc?.player?.setPlaybackSpeed(rate) }
            "stop" -> stop()
        }
    }

    private fun start(c: Context, m: JSONObject) {
        stop(false); val my = ++no; on = true; at = 0; pos = 0; heardAll = LinkedHashSet()
        rate = m.optDouble("rate", 1.0).toFloat(); audio = m.optString("audio")
        val a = m.optJSONArray("parts") ?: JSONArray()
        val list = (0 until a.length()).map { a.getJSONObject(it) }.map { o -> Part(o.optString("key"), o.optString("title"), o.optString("kind"), (o.optDouble("t0") * 1000).toLong(), (o.optDouble("t1") * 1000).toLong(), o.optString("cue").ifEmpty { null }, (o.optDouble("cueDur", 0.0) * 1000).toLong(), o.optLong("before"), o.optLong("after")) }
        thread {
            val f = HashMap<String, File>()
            val whole = get(c, audio)
            if (whole == null) { main.post { if (my == no) { on = false; told?.invoke(JSONObject().put("err", "net")) } }; return@thread }
            f[audio] = whole
            for (q in list.mapNotNull { it.cue }.toSet()) get(c, q)?.let { f[q] = it }
            tidy(c)
            main.post { if (my == no && on) { parts = list; files = f; begin(c, 0, 0) } }
        }
    }

    /** From Sutras' own recordings only. Kept on the phone, so the day can be heard again with no internet. */
    private fun get(c: Context, path: String): File? {
        if (!Regex("data/audio/[\\w/-]+\\.(mp3|ogg|m4a)(\\?v=[\\w.]+)?").matches(path)) return null
        val dir = File(c.filesDir, "ear").apply { mkdirs() }; val f = File(dir, path.substringAfter("data/audio/").replace(Regex("[^\\w.-]"), "_"))
        if (f.length() > 0) { f.setLastModified(System.currentTimeMillis()); return f }
        val part = File(dir, f.name + ".part")
        for (go in 1..2) try {
            val u = URL("$SITE/$path").openConnection() as HttpURLConnection; u.connectTimeout = 9000; u.readTimeout = 15000
            if (u.responseCode != 200) return null
            val n = u.contentLengthLong; u.inputStream.use { i -> part.outputStream().use { i.copyTo(it) } }
            if (n > 0 && part.length() != n) continue
            if (part.renameTo(f)) return f
        } catch (_: Exception) {}
        part.delete(); return null
    }
    /** Recordings not heard for five days go; the bell and the few words stay. */
    private fun tidy(c: Context) { File(c.filesDir, "ear").listFiles()?.filter { it.name.startsWith("brief-") && System.currentTimeMillis() - it.lastModified() > 5 * 86400000L }?.forEach { it.delete() } }

    private fun begin(c: Context, i: Int, ms: Long) {
        at = i; pos = ms
        val s = svc; if (s != null) { s.load(parts, files, audio, i, ms, rate); return }
        try { c.startService(Intent(c, EarService::class.java)) } catch (_: Exception) { on = false; told?.invoke(JSONObject().put("end", true)) }
    }
    internal fun up(s: EarService) { svc = s; if (on && parts.isNotEmpty()) s.load(parts, files, audio, at, pos, rate) else s.stopSelf() }

    /** Android may have closed a reading that stood paused for long. It goes on from the same word. */
    private fun play(c: Context) { val p = svc?.player; if (p != null) p.play() else if (on && parts.isNotEmpty()) begin(c.applicationContext, at, pos) }
    private fun step(c: Context, d: Int) {
        val p = svc?.player; val i = p?.currentMediaItemIndex ?: at; val ms = p?.currentPosition ?: pos
        jump(c, if (d < 0) { if (ms - parts.getOrNull(i).let { it?.gap ?: 0 } > 4000) i else maxOf(0, i - 1) } else i + 1)
    }
    /** To the first word of a part. The bell between posts belongs to a reading that runs on by itself. */
    internal fun jump(c: Context, i: Int) {
        if (i >= parts.size) { stop(); return }
        val p = svc?.player; if (p == null) { if (on) begin(c.applicationContext, i, parts[i].gap); return }
        p.seekTo(i, parts[i].gap); p.play()
    }

    fun stop(tell: Boolean = true) {
        no++; val was = on; on = false; parts = emptyList(); svc?.end(); svc = null
        if (tell && was) told?.invoke(JSONObject().put("end", true).put("done", JSONArray(heardAll)))
    }
    internal fun gone(s: EarService) { if (svc === s) { svc = null; if (on) told?.invoke(state()!!.put("play", false)) } }

    internal fun finished(i: Int) { parts.getOrNull(i)?.key?.takeIf { it.isNotEmpty() }?.let { heardAll.add(it) } }
    internal fun changed() { state()?.let { told?.invoke(it) } }
    fun state(): JSONObject? {
        if (!on || parts.isEmpty()) return null
        svc?.player?.let { at = it.currentMediaItemIndex.coerceIn(0, parts.size - 1); pos = it.currentPosition.coerceAtLeast(0) }
        val p = svc?.player
        return JSONObject().put("i", at).put("pos", pos).put("play", p?.isPlaying == true || (p?.playWhenReady == true && p.playbackState == Player.STATE_BUFFERING && p.playbackSuppressionReason == Player.PLAYBACK_SUPPRESSION_REASON_NONE))
            .put("audio", audio).put("keys", JSONArray(parts.map { it.key })).put("done", JSONArray(heardAll)).put("rate", rate.toDouble())
    }
}

@UnstableApi
class EarService : MediaSessionService() {
    var player: ExoPlayer? = null
    private var session: MediaSession? = null
    private var icon: ByteArray? = null
    private var last = 0

    override fun onCreate() {
        super.onCreate()
        val p = ExoPlayer.Builder(this)
            // speech: another app's sound, a call or a voice message pauses it, and it goes on afterwards
            .setAudioAttributes(AudioAttributes.Builder().setUsage(C.USAGE_MEDIA).setContentType(C.AUDIO_CONTENT_TYPE_SPEECH).build(), true)
            .setHandleAudioBecomingNoisy(true) // earphones pulled out
            .setWakeMode(C.WAKE_MODE_LOCAL).build()
        player = p
        p.addListener(object : Player.Listener {
            override fun onMediaItemTransition(m: MediaItem?, why: Int) { if (why == Player.MEDIA_ITEM_TRANSITION_REASON_AUTO) Ear.finished(last); last = p.currentMediaItemIndex; Ear.changed() }
            override fun onIsPlayingChanged(on: Boolean) { Ear.changed() }
            override fun onPositionDiscontinuity(a: Player.PositionInfo, b: Player.PositionInfo, why: Int) { if (why == Player.DISCONTINUITY_REASON_SEEK) Ear.changed() }
            override fun onPlaybackStateChanged(s: Int) { if (s == Player.STATE_ENDED) { Ear.finished(last); Ear.stop() } }
            override fun onPlayerError(e: PlaybackException) { android.util.Log.w("SutrasEar", "stopped", e); Ear.stop() }
        })
        // the lock screen's next and back mean posts, as they do in the page
        val shown = object : ForwardingPlayer(p) {
            override fun seekToNext() = Ear.jump(this@EarService, p.currentMediaItemIndex + 1)
            override fun seekToNextMediaItem() = seekToNext()
            override fun seekToPrevious() = Ear.heard(this@EarService, JSONObject().put("do", "back"))
            override fun seekToPreviousMediaItem() = seekToPrevious()
            override fun stop() { Ear.stop() }
        }
        val off = SessionCommand("stop", Bundle.EMPTY)
        val button = CommandButton.Builder(CommandButton.ICON_UNDEFINED).setDisplayName("Stop").setCustomIconResId(R.drawable.ic_stop).setSessionCommand(off).build()
        val home = PendingIntent.getActivity(this, 3, Intent(this, MainActivity::class.java).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE)
        session = MediaSession.Builder(this, shown).setSessionActivity(home).setCustomLayout(ImmutableList.of(button)).setCallback(object : MediaSession.Callback {
            override fun onConnect(s: MediaSession, c: MediaSession.ControllerInfo): MediaSession.ConnectionResult =
                MediaSession.ConnectionResult.AcceptedResultBuilder(s).setAvailableSessionCommands(MediaSession.ConnectionResult.DEFAULT_SESSION_COMMANDS.buildUpon().add(off).build()).build()
            override fun onCustomCommand(s: MediaSession, c: MediaSession.ControllerInfo, k: SessionCommand, a: Bundle): ListenableFuture<SessionResult> {
                if (k.customAction == "stop") Handler(Looper.getMainLooper()).post { Ear.stop() }
                return Futures.immediateFuture(SessionResult(SessionResult.RESULT_SUCCESS))
            }
        }).build()
        setMediaNotificationProvider(DefaultMediaNotificationProvider.Builder(this).setChannelName(R.string.ear).build().apply { setSmallIcon(R.drawable.ic_note) })
        addSession(session!!)
        Ear.up(this)
    }

    fun load(parts: List<Ear.Part>, files: Map<String, File>, audio: String, i: Int, ms: Long, rate: Float) {
        val p = player ?: return; last = i
        val src = ProgressiveMediaSource.Factory(FileDataSource.Factory(), DefaultExtractorsFactory().setMp3ExtractorFlags(Mp3Extractor.FLAG_ENABLE_INDEX_SEEKING))
        val art = icon ?: picture().also { icon = it }
        fun file(f: File) = src.createMediaSource(MediaItem.fromUri(Uri.fromFile(f)))
        fun quiet(l: ConcatenatingMediaSource2.Builder, t: Long) { if (t > 0) l.add(SilenceMediaSource(t * 1000), t) }
        val list: List<MediaSource> = parts.map { x ->
            val l = ConcatenatingMediaSource2.Builder()
            quiet(l, x.before)
            val cue = x.cue?.let { files[it] }
            // cut to its own length, so the part always lasts exactly as long as the page was told
            if (x.cueMs > 0) { if (cue != null) l.add(ClippingMediaSource(file(cue), 0, x.cueMs * 1000), x.cueMs) else quiet(l, x.cueMs) }
            quiet(l, x.after)
            // the last breath before the next part is left out, so not a sound of it is heard before its bell
            l.add(ClippingMediaSource(file(files[audio]!!), x.t0 * 1000, (x.t1 - 30) * 1000), x.t1 - 30 - x.t0)
            l.setMediaItem(MediaItem.Builder().setMediaId(x.key.ifEmpty { "part" }).setUri("sutras:" + x.key).setMediaMetadata(MediaMetadata.Builder().setTitle(x.title).setArtist(x.kind).setAlbumTitle("Sutras").setArtworkData(art, MediaMetadata.PICTURE_TYPE_FRONT_COVER).build()).build())
            l.build()
        }
        p.setMediaSources(list, i, ms); p.setPlaybackSpeed(rate); p.prepare(); p.play()
    }
    private fun picture(): ByteArray {
        val b = android.graphics.Bitmap.createBitmap(384, 384, android.graphics.Bitmap.Config.ARGB_8888); val c = android.graphics.Canvas(b); c.drawColor(android.graphics.Color.BLACK)
        getDrawable(R.drawable.ic_front)!!.apply { mutate(); setBounds(-24, -24, 408, 408); alpha = 150; draw(c) } // quiet: Android writes the title over it
        return java.io.ByteArrayOutputStream().also { b.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it) }.toByteArray()
    }

    override fun onGetSession(c: MediaSession.ControllerInfo): MediaSession? = session
    override fun onTaskRemoved(i: Intent?) { Ear.stop() } // Sutras swiped away: nothing is left running
    fun end() {
        session?.let { try { removeSession(it) } catch (_: Exception) {}; it.release() }; session = null; player?.release(); player = null
        stopForeground(STOP_FOREGROUND_REMOVE); stopSelf()
    }
    override fun onDestroy() { Ear.gone(this); session?.release(); session = null; player?.release(); player = null; super.onDestroy() }
}
