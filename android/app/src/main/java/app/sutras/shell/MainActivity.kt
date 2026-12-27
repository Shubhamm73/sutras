package app.sutras.shell

import android.Manifest
import android.annotation.SuppressLint
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.ClipData
import android.content.ClipboardManager
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.ConnectivityManager
import android.net.Network
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.SystemClock
import android.provider.MediaStore
import android.provider.Settings
import android.util.Base64
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.activity.BackEventCompat
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
import androidx.browser.customtabs.CustomTabColorSchemeParams
import androidx.browser.customtabs.CustomTabsIntent
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.ScriptHandler
import androidx.webkit.ServiceWorkerClientCompat
import androidx.webkit.ServiceWorkerControllerCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.lang.ref.WeakReference
import kotlin.concurrent.thread

const val SITE = "https://sutras.singh-shubhamm73.workers.dev"

/**
 * Sutras for Android: the same page as in the browser, in an app of its own. The page finds the app through window.SutrasNative (messages) and
 * window.SutrasApp (what it needs before it draws). Android gives both to the one address in SITE and to no other page. The page's half is
 * src/js/05-app.js.
 */
class MainActivity : ComponentActivity() {
    private lateinit var root: FrameLayout // black or white, and never moved by the bars or the keyboard
    private var web: WebView? = null
    private var cover: View? = null // the mark on black, until the page has drawn
    private var lost: View? = null // no internet, and never opened before
    private val still by lazy { Still(this) }
    private var page: JavaScriptReplyProxy? = null
    private var early: ScriptHandler? = null
    private var ready = false
    private var go: String? = null // what a tapped notification, a widget, a sent link or the icon's menu asks for: DATE, DATE.KEY, listen, book or look
    private var signIn: JSONObject? = null
    private var top = 0f
    private var bottom = 0f
    private var keys = 0f

    private lateinit var askNotes: ActivityResultLauncher<String>
    private lateinit var saveText: ActivityResultLauncher<String>
    private lateinit var shareOut: ActivityResultLauncher<Intent>
    private var textToSave: Pair<Int, String>? = null
    private var sharing = 0

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState); here = WeakReference(this)
        fromIcon = intent?.action == Intent.ACTION_MAIN && intent.hasCategory(Intent.CATEGORY_LAUNCHER)
        askNotes = registerForActivityResult(ActivityResultContracts.RequestPermission()) { Daily.plan(this); tellNotes() }
        saveText = registerForActivityResult(object : ActivityResultContracts.CreateDocument("text/markdown") {}) { u ->
            val (id, text) = textToSave ?: return@registerForActivityResult; textToSave = null
            val ok = u != null && try { contentResolver.openOutputStream(u, "wt")!!.use { it.write(text.toByteArray()) }; true } catch (_: Exception) { false }
            answer(id, JSONObject().put("ok", ok).put("left", u == null))
        }
        shareOut = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) {
            val id = sharing; root.postDelayed({ if (sharing == id && id != 0) { sharing = 0; answer(id, JSONObject().put("ok", false)) } }, 500)
        }
        val chosen = object : BroadcastReceiver() { override fun onReceive(c: Context, i: Intent) { val id = sharing; sharing = 0; if (id != 0) answer(id, JSONObject().put("ok", true)) } }
        ContextCompat.registerReceiver(this, chosen, IntentFilter(CHOSEN), ContextCompat.RECEIVER_NOT_EXPORTED); this.chosen = chosen

        WindowCompat.setDecorFitsSystemWindows(window, false)
        @Suppress("DEPRECATION") run { window.statusBarColor = Color.TRANSPARENT; window.navigationBarColor = Color.TRANSPARENT }
        if (Build.VERSION.SDK_INT >= 29) { window.isNavigationBarContrastEnforced = false; window.isStatusBarContrastEnforced = false }
        window.attributes = window.attributes.apply { layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES }
        // The screen's fastest speed at this size (120 a second on an S23). Without asking, Android may drop to 60 the moment the finger lifts.
        try {
            @Suppress("DEPRECATION") val d = if (Build.VERSION.SDK_INT >= 30) display else windowManager.defaultDisplay
            val now = d?.mode; val best = d?.supportedModes?.filter { it.physicalWidth == now?.physicalWidth && it.physicalHeight == now?.physicalHeight }?.maxByOrNull { it.refreshRate }
            if (best != null) window.attributes = window.attributes.apply { preferredDisplayModeId = best.modeId }
        } catch (_: Exception) {}

        root = FrameLayout(this)
        still.behind(root); setContentView(root); bars(light())
        cover = coverMade(); root.addView(cover, full())
        var asked = false
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, ins ->
            val b = ins.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val k = ins.getInsets(WindowInsetsCompat.Type.ime()).bottom
            val d = resources.displayMetrics.density
            // turned on its side, the camera hole and the buttons stand left and right: the page keeps clear of them
            if (v.paddingLeft != b.left || v.paddingRight != b.right) v.setPadding(b.left, 0, b.right, 0)
            val t = b.top / d; val m = b.bottom / d
            if (t != top || m != bottom) { top = t; bottom = m; early(); tell("bars", JSONObject().put("top", t.toDouble()).put("bot", m.toDouble())) }
            // The page keeps its full size and moves the field up by itself, told once, as the keyboard starts. Making the page shorter
            // means drawing all of it again in the middle of the keyboard's movement, which stuttered in Kaya.
            val h = k / d; if (h != keys) { keys = h; tell("keys", JSONObject().put("h", h.toDouble())) }
            lost?.setPadding(0, b.top, 0, b.bottom)
            if (!asked) { asked = true; open() }
            // The page has been told already. Newer web views would otherwise make room for the bars and the keyboard a second time.
            WindowInsetsCompat.Builder(ins).setInsets(WindowInsetsCompat.Type.ime(), Insets.NONE).build()
        }

        if (savedInstanceState != null) intent?.removeExtra("go") // opened again by Android: what you tapped back then is done
        take(intent)
        onBackPressedDispatcher.addCallback(this, back); backs()
        Ear.told = { o -> tell("ear", o); awake(o.optBoolean("play")) }
        Daily.channels(this); Daily.plan(this)
        Updater.tidy(this); worker()
    }
    private var chosen: BroadcastReceiver? = null

    override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); setIntent(intent); take(intent); hand() }
    override fun onRestart() { super.onRestart(); still.show() }
    override fun onStart() { super.onStart(); visible = true; Soft.front(this) }
    override fun onResume() {
        super.onResume(); still.front(); Updater.resume(this) { tell("update", it) }
        Daily.opened(this); tellNotes(); tellKept(); fresh()
        if (lost != null) open()
    }
    override fun onPause() { still.take(); super.onPause() }
    override fun onStop() { visible = false; still.stopped(); Soft.away(this); super.onStop() }
    override fun onDestroy() {
        chosen?.let { unregisterReceiver(it) }; netOff(); Ear.told = null; if (isFinishing) Ear.stop()
        web?.destroy(); web = null; super.onDestroy()
    }

    /** From a tapped notification, or back from Google. Each counts once. */
    private fun take(i: Intent?) {
        if (i == null || i.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0) return
        i.getStringExtra("go")?.let { if (GO.matches(it)) go = it; i.removeExtra("go") }
        val u = i.data ?: return
        val back = (u.scheme == "https" && u.host == Uri.parse(SITE).host && u.path?.startsWith("/signed-in") == true) || (u.scheme == "sutras" && u.host == "signed-in")
        if (back) signIn = JSONObject().put("code", u.getQueryParameter("code") ?: "").put("error", u.getQueryParameter("error") ?: "")
        sent(u)?.let { go = it }
        i.data = null
    }
    /** Gives the page what is waiting for it, once it can take it. */
    private fun hand() {
        if (!ready) return
        go?.let { go = null; early(); tell("go", JSONObject().put("to", it)) }
        signIn?.let { signIn = null; tell("signin", it) }
    }

    // ---- the page ----

    private fun full() = FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
    private fun open() {
        lost?.let { root.removeView(it); lost = null }; netOff()
        val w = web ?: make().also { web = it; root.addView(it, 0, full()) }
        w.visibility = View.VISIBLE; ready = false; failed = false; page = null
        if (cover == null) { cover = coverMade(); root.addView(cover, full()) }
        early(); w.loadUrl("$SITE/")
        // a page that is very slow, but there: show what it has
        w.postDelayed({ if (web === w && !failed) uncover() }, 9000)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun make(): WebView = WebView(this).also { w ->
        w.settings.run {
            javaScriptEnabled = true; domStorageEnabled = true; mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false; allowContentAccess = false; setSupportZoom(false); textZoom = 100 // Sutras has text sizes of its own
        }
        w.setBackgroundColor(Color.TRANSPARENT) // the box behind it has the colour, or the screen you left
        w.overScrollMode = View.OVER_SCROLL_NEVER; w.isVerticalScrollBarEnabled = false; w.isHorizontalScrollBarEnabled = false
        w.isLongClickable = true
        // stays alive while another app is in front, so nothing reloads
        w.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false)
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER))
            WebViewCompat.addWebMessageListener(w, "SutrasNative", setOf(SITE)) { v, m, origin, main, reply ->
                if (main && v === web && origin.toString().trimEnd('/') == SITE) { page = reply; try { heard(JSONObject(m.data ?: "{}")) } catch (_: Exception) {} }
            }
        w.webChromeClient = WebChromeClient()
        w.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, r: WebResourceRequest): Boolean {
                val u = r.url; val own = "${u.scheme}://${u.host}" == SITE && u.port == -1
                if (own && (u.path.isNullOrEmpty() || u.path == "/" || u.path == "/index.html")) return false
                if (r.isForMainFrame) { val s = if (own) sent(u) else null; if (s != null) { go = s; hand() } else outside(u) }
                return r.isForMainFrame
            }
            override fun shouldInterceptRequest(view: WebView, r: WebResourceRequest): WebResourceResponse? = Kept.serve(applicationContext, r.url, r.method)
            override fun onReceivedError(view: WebView, r: WebResourceRequest, e: WebResourceError) { if (r.isForMainFrame && view === web) noNet() }
            override fun onReceivedHttpError(view: WebView, r: WebResourceRequest, e: WebResourceResponse) { if (r.isForMainFrame && view === web && e.statusCode >= 400) noNet() }
            // a wrong clock, or a network that wants a sign-in of its own first: never opened, and said the same way
            override fun onReceivedSslError(view: WebView, h: android.webkit.SslErrorHandler, e: android.net.http.SslError) { h.cancel(); if (view === web && !ready && e.url.startsWith("$SITE/")) noNet() }
            // Android may close the page when memory runs out. It opens again quietly; everything you saved is on the phone.
            override fun onRenderProcessGone(view: WebView, d: android.webkit.RenderProcessGoneDetail): Boolean {
                root.removeView(view); view.destroy()
                if (web === view) { web = null; page = null; early = null; if (!isFinishing) open() }
                return true
            }
        }
    }

    /** What the page must know before its first line runs. */
    private fun early() {
        val w = web ?: return
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) return
        early?.remove()
        val o = JSONObject().put("build", BuildConfig.VERSION_CODE).put("version", BuildConfig.VERSION_NAME).put("top", top.toDouble()).put("bot", bottom.toDouble()).put("go", go ?: "")
        val day = Kept.edition(this)?.let { "window.SutrasApp.day=$it;" } ?: ""
        early = WebViewCompat.addDocumentStartJavaScript(w, "if(window===top){window.SutrasApp=$o;$day(function f(){var r=document.documentElement;if(!r)return setTimeout(f,0);r.classList.add('app');r.style.setProperty('--sat','${top}px');r.style.setProperty('--sab','${bottom}px')})()}", setOf(SITE))
    }
    /** The offline worker of the page asks for pictures too, and is answered the same way. */
    private fun worker() {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.SERVICE_WORKER_BASIC_USAGE) || !WebViewFeature.isFeatureSupported(WebViewFeature.SERVICE_WORKER_SHOULD_INTERCEPT_REQUEST)) return
        val a = applicationContext; ServiceWorkerControllerCompat.getInstance().setServiceWorkerClient(object : ServiceWorkerClientCompat() { override fun shouldInterceptRequest(r: WebResourceRequest): WebResourceResponse? = Kept.serve(a, r.url, r.method) })
    }
    /** Opened before the morning's look came round: the day is brought now, for the widget and for later. And a page left open since yesterday gets the day that is here. */
    private fun fresh() {
        val a = applicationContext; val n = SystemClock.elapsedRealtime(); if (n - freshAt > 10 * 60_000L || freshAt == 0L) { val first = freshAt == 0L; freshAt = n; thread { try { Kept.bring(a); if (first) Today.draw(a) } catch (_: Exception) {} } }
        if (ready && pageDay.isNotEmpty() && pageDay < Kept.today()) Kept.edition(this)?.let { tell("day", JSONObject().put("day", JSONObject(it))) }
    }
    private var freshAt = 0L
    private var pageDay = ""
    fun tellKept() { val l = Daily.kept(this); if (ready && l.isNotEmpty()) tell("kept", JSONObject().put("list", JSONArray(l))) }

    private fun tell(t: String, o: JSONObject) { val p = page ?: return; val s = o.put("t", t).toString(); runOnUiThread { try { p.postMessage(s) } catch (_: Exception) {} } }
    private fun answer(id: Int, o: JSONObject) = tell("re", o.put("id", id))

    /** Everything the page may ask for. */
    private fun heard(m: JSONObject) {
        val id = m.optInt("id")
        when (m.optString("t")) {
            "hi" -> { ready = true; tellKept(); go?.let { if (m.optString("go") == it) { go = null; early() } }; tellNotes(); Ear.state()?.let { tell("ear", it.put("again", true)) }; if (keys > 0) tell("keys", JSONObject().put("h", keys.toDouble())); hand() }
            "ready" -> uncover()
            "bars" -> { val l = m.optBoolean("light"); val was = light(); prefs(this).edit().putBoolean("light", l).apply(); bars(l); splash(l); if (l != was) thread { try { Today.draw(applicationContext) } catch (_: Exception) {} } }
            "seen" -> { pageDay = m.optString("d"); Daily.seen(this, pageDay) }
            "depth" -> { depth = m.optInt("n"); backs() }
            "feel" -> Touch.feel(this, m.optJSONArray("p"))
            "keptOk" -> m.optJSONArray("list")?.let { a -> Daily.keptOk(this, (0 until a.length()).map { a.optString(it) }.toSet()) }
            "tab" -> outside(Uri.parse(m.optString("u")))
            "copy" -> { (getSystemService(CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("Sutras", m.optString("text"))); answer(id, JSONObject().put("ok", true)) }
            "share" -> share(id, m)
            "picture" -> picture(id, m)
            "text" -> { textToSave = id to m.optString("text"); try { saveText.launch(m.optString("name", "my-sutras.md")) } catch (_: Exception) { textToSave = null; answer(id, JSONObject().put("ok", false)) } }
            "ear" -> Ear.heard(this, m)
            "notes" -> notes(m)
            "pin" -> { val w = android.appwidget.AppWidgetManager.getInstance(this); if (!w.isRequestPinAppWidgetSupported || !w.requestPinAppWidget(android.content.ComponentName(this, TodayWide::class.java), null, null)) Toast.makeText(this, "Hold an empty spot on your home screen, then choose Widgets.", Toast.LENGTH_LONG).show() }
            "update" -> Updater.run(this, m.optString("sha256"), m.optInt("build"), m.optBoolean("hold")) { tell("update", it) }
            "updateOpen" -> Updater.open(this) { tell("update", it) }
        }
    }

    /**
     * The gesture for Back. While something is open the page is told where the finger is and moves with it (52-app-more.js). With nothing open Android has it
     * to itself, and shows the home screen behind Sutras as the finger goes (Android 13 and later, and only when Sutras was opened from its icon:
     * otherwise Android would close Sutras instead of putting it away).
     */
    private val back = object : OnBackPressedCallback(true) {
        var x0 = 0f; var left = true; var on = false
        override fun handleOnBackStarted(e: BackEventCompat) {
            on = depth > 0 && ready && keys == 0f && !e.touchX.isNaN(); if (!on) return
            x0 = e.touchX; left = e.swipeEdge == BackEventCompat.EDGE_LEFT; tell("back", JSONObject().put("s", "start"))
        }
        override fun handleOnBackProgressed(e: BackEventCompat) { if (on && !e.touchX.isNaN()) tell("back", JSONObject().put("s", "move").put("x", (((if (left) e.touchX - x0 else x0 - e.touchX).coerceAtLeast(0f)) / resources.displayMetrics.density).toDouble())) }
        override fun handleOnBackCancelled() { if (on) { on = false; tell("back", JSONObject().put("s", "cancel")) } }
        override fun handleOnBackPressed() { if (on) { on = false; tell("back", JSONObject().put("s", "done")) }; backed() }
    }
    private var depth = 0
    private var fromIcon = false
    private fun backs() { back.isEnabled = Build.VERSION.SDK_INT < 33 || depth > 0 || !fromIcon }

    private fun backed() {
        // With the keyboard open, Back only closes it. The gesture starts with a touch at the edge, which the page takes as a tap outside:
        // the keyboard is already closing then, so this Back has done its work.
        val v = window.decorView; val ime = WindowInsetsCompat.Type.ime()
        val same = edgeAt > 0 && SystemClock.uptimeMillis() - edgeAt < 3000; edgeAt = 0
        if (ViewCompat.getRootWindowInsets(v)?.isVisible(ime) == true) { WindowInsetsControllerCompat(window, v).hide(ime); return }
        if (same) return
        val w = web; if (w == null || lost != null) { moveTaskToBack(true); return }
        // The page knows what is open. Its history can't be asked: Android skips steps that a page added without a tap.
        var done = false; fun leave() { moveTaskToBack(true) } // stays in memory, so it comes back exactly as it was
        w.evaluateJavascript("window.__sutrasBack?__sutrasBack():null") { r -> if (!done) { done = true; if (r != "true") leave() } }
        w.postDelayed({ if (!done) { done = true; leave() } }, 1500)
    }
    private var edgeAt = 0L
    override fun dispatchTouchEvent(e: MotionEvent): Boolean {
        if (e.actionMasked == MotionEvent.ACTION_DOWN) {
            val w = window.decorView; val rim = 40 * resources.displayMetrics.density
            val open = ViewCompat.getRootWindowInsets(w)?.isVisible(WindowInsetsCompat.Type.ime()) == true
            edgeAt = if (open && (e.x < rim || e.x > w.width - rim)) SystemClock.uptimeMillis() else 0
        }
        return super.dispatchTouchEvent(e)
    }

    /** Other sites, and Sutras' own small pages, open in a tab over Sutras. Back returns to the same post. */
    private fun outside(u: Uri) {
        try {
            if (u.scheme != "https" && u.scheme != "http") { if (u.scheme == "mailto" || u.scheme == "tel") startActivity(Intent(Intent.ACTION_VIEW, u)); return }
            val c = CustomTabColorSchemeParams.Builder().setToolbarColor(if (light()) Color.WHITE else Color.BLACK).build()
            CustomTabsIntent.Builder().setDefaultColorSchemeParams(c).setColorScheme(if (light()) CustomTabsIntent.COLOR_SCHEME_LIGHT else CustomTabsIntent.COLOR_SCHEME_DARK)
                .setShowTitle(true).setShareState(CustomTabsIntent.SHARE_STATE_ON).build().launchUrl(this, u)
        } catch (_: Exception) { Toast.makeText(this, "There’s no browser to open this with.", Toast.LENGTH_SHORT).show() }
    }

    // ---- how it looks ----

    private fun light() = prefs(this).getBoolean("light", false)
    /** Dark clock and icons on a light page, white ones on black. */
    private fun bars(l: Boolean) {
        WindowInsetsControllerCompat(window, window.decorView).run { isAppearanceLightStatusBars = l; isAppearanceLightNavigationBars = l }
        still.colour(if (l) Color.WHITE else Color.BLACK)
    }
    private fun splash(l: Boolean) { if (Build.VERSION.SDK_INT >= 31) splashScreen.setSplashScreenTheme(if (l) R.style.SutrasLight else R.style.Sutras) }
    private fun awake(on: Boolean) { if (on) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) }

    private fun coverMade(): View = FrameLayout(this).apply {
        setBackgroundColor(if (light()) Color.WHITE else Color.BLACK); isClickable = true
        val s = (288 * resources.displayMetrics.density).toInt()
        addView(ImageView(context).apply { setImageResource(if (light()) R.drawable.ic_front_light else R.drawable.ic_front) }, FrameLayout.LayoutParams(s, s, Gravity.CENTER))
    }
    /** The page says it stands. Its picture must really be on the glass before the mark goes. */
    private fun uncover() {
        val c = cover ?: return; val w = web ?: return
        w.postVisualStateCallback(1, object : WebView.VisualStateCallback() {
            override fun onComplete(id: Long) { if (cover === c) { cover = null; c.animate().alpha(0f).setDuration(220).withEndAction { root.removeView(c) }.start() } }
        })
    }

    // ---- no internet, and nothing kept on the phone yet ----

    private var failed = false
    private var net: ConnectivityManager.NetworkCallback? = null
    private fun noNet() {
        failed = true; if (lost != null) return
        val l = light(); val d = resources.displayMetrics.density; val ink = if (l) 0xFF17130E.toInt() else 0xFFF3EFE8.toInt()
        web?.visibility = View.INVISIBLE; cover?.let { root.removeView(it); cover = null }
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER; setBackgroundColor(if (l) Color.WHITE else Color.BLACK); isClickable = true
            addView(ImageView(context).apply { setImageResource(if (l) R.drawable.ic_front_light else R.drawable.ic_front) }, LinearLayout.LayoutParams((200 * d).toInt(), (200 * d).toInt()))
            addView(TextView(context).apply { text = "Sutras needs the internet once.\nAfter that, it opens without it."; setTextColor(ink); textSize = 17f; gravity = Gravity.CENTER; setLineSpacing(4 * d, 1f); setPadding((32 * d).toInt(), 0, (32 * d).toInt(), (18 * d).toInt()); typeface = android.graphics.Typeface.SERIF })
            addView(TextView(context).apply {
                text = "Try again"; textSize = 16f; gravity = Gravity.CENTER; setTextColor(0xFF1A1208.toInt()); setPadding((28 * d).toInt(), 0, (28 * d).toInt(), 0); isClickable = true; isFocusable = true
                background = android.graphics.drawable.GradientDrawable().apply { setColor(0xFFF4A340.toInt()); cornerRadius = 24 * d }
                setOnClickListener { open() }
            }, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, (48 * d).toInt()))
        }
        lost = box; root.addView(box, full()); ViewCompat.requestApplyInsets(root)
        // the internet is back: it opens by itself
        val cm = getSystemService(ConnectivityManager::class.java)
        val was = cm.activeNetwork
        net = object : ConnectivityManager.NetworkCallback() { override fun onAvailable(n: Network) { if (n != was) runOnUiThread { if (lost != null) root.postDelayed({ if (lost != null) open() }, 700) } } }
        try { cm.registerDefaultNetworkCallback(net!!) } catch (_: Exception) { net = null }
    }
    private fun netOff() { net?.let { try { getSystemService(ConnectivityManager::class.java).unregisterNetworkCallback(it) } catch (_: Exception) {} }; net = null }

    // ---- Send, Save ----

    private fun bytes(m: JSONObject) = Base64.decode(m.optString("jpg").substringAfter(','), Base64.DEFAULT)
    private fun share(id: Int, m: JSONObject) {
        thread {
            val i = Intent(Intent.ACTION_SEND).putExtra(Intent.EXTRA_TEXT, m.optString("text"))
            try {
                if (m.optString("jpg").isNotEmpty()) {
                    val dir = File(cacheDir, "share").apply { mkdirs() }; dir.listFiles()?.filter { System.currentTimeMillis() - it.lastModified() > 86400000L }?.forEach { it.delete() }
                    val f = File(dir, "sutras-${System.currentTimeMillis()}.jpg"); f.writeBytes(bytes(m))
                    val u = FileProvider.getUriForFile(this, "$packageName.files", f)
                    i.setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.clipData = ClipData.newUri(contentResolver, "Sutras", u)
                } else i.type = "text/plain"
            } catch (_: Exception) { i.type = "text/plain" }
            runOnUiThread {
                sharing = id
                val p = PendingIntent.getBroadcast(this, 7, Intent(CHOSEN).setPackage(packageName), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE)
                try { shareOut.launch(Intent.createChooser(i, null, p.intentSender)) } catch (_: Exception) { sharing = 0; answer(id, JSONObject().put("ok", false)) }
            }
        }
    }
    /** The card goes into the phone's pictures, in an album called Sutras. */
    private fun picture(id: Int, m: JSONObject) {
        thread {
            var made: Uri? = null
            val ok = try {
                // a name of its own each time: Android refuses one it remembers, even when that picture was removed by a file manager
                val name = m.optString("name", "sutras.jpg").removeSuffix(".jpg") + "-" + System.currentTimeMillis() / 1000 % 1000000 + ".jpg"
                val v = ContentValues().apply { put(MediaStore.Images.Media.DISPLAY_NAME, name); put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg") }
                if (Build.VERSION.SDK_INT >= 29) {
                    v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Sutras"); v.put(MediaStore.Images.Media.IS_PENDING, 1)
                    val u = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v)!!; made = u
                    contentResolver.openOutputStream(u)!!.use { it.write(bytes(m)) }
                    contentResolver.update(u, ContentValues().apply { put(MediaStore.Images.Media.IS_PENDING, 0) }, null, null); true
                } else false // Android 9 would ask to read all your files for this, so the page offers Send in its place
            } catch (_: Exception) { try { made?.let { contentResolver.delete(it, null, null) } } catch (_: Exception) {}; false }
            answer(id, JSONObject().put("ok", ok))
        }
    }

    // ---- the two notifications ----

    private fun notes(m: JSONObject) {
        when (m.optString("do")) {
            "ask" -> { prefs(this).edit().putBoolean("asked", true).apply(); if (m.optBoolean("yes")) allow() else { Daily.set(this, "edition", false); Daily.set(this, "story", false); tellNotes() } }
            "set" -> { val on = m.optBoolean("on"); Daily.set(this, m.optString("k"), on); if (on && !Daily.allowed(this)) allow() else tellNotes() }
            "phone" -> phoneNotes()
        }
    }
    private fun allow() {
        prefs(this).edit().putBoolean("asked", true).apply()
        if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED && !prefs(this).getBoolean("refused", false)) {
            askNotes.launch(Manifest.permission.POST_NOTIFICATIONS)
        } else if (!Daily.allowed(this)) phoneNotes() else tellNotes()
    }
    private fun phoneNotes() { try { startActivity(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, packageName)) } catch (_: Exception) {} }
    private fun tellNotes() {
        if (Build.VERSION.SDK_INT >= 33 && prefs(this).getBoolean("asked", false)) prefs(this).edit().putBoolean("refused", !Daily.allowed(this) && !shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)).apply()
        tell("notes", Daily.state(this).put("asked", prefs(this).getBoolean("asked", false) || Build.VERSION.SDK_INT < 33))
    }

    companion object {
        const val CHOSEN = "app.sutras.shell.CHOSEN"
        @Volatile var visible = false
        var here: WeakReference<MainActivity>? = null
        private val GO = Regex("listen|book|look|\\d{4}-\\d\\d-\\d\\d(\\.[a-z0-9-]+)?")
        /** A link somebody sent: /s/DATE.KEY */
        private fun sent(u: Uri): String? = if (u.scheme == "https" && u.host == Uri.parse(SITE).host) Regex("/s/(\\d{4}-\\d\\d-\\d\\d\\.[a-z0-9-]+?)(\\.html)?").matchEntire(u.path ?: "")?.groupValues?.get(1) else null
        fun prefs(c: Context) = c.getSharedPreferences("sutras", Context.MODE_PRIVATE)!!
    }
}
