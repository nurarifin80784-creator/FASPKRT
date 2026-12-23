package com.faspkrt2027.app

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.webkit.ConsoleMessage
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var swipeRefresh: SwipeRefreshLayout
    private var fallbackLoaded = false

    private val appsScriptUrl =
        "https://script.google.com/macros/s/AKfycbzjJmQcgKRsXGqoGiqWdvv7k3gVQNO0_3ptdCWcKv98ZguaFRgBED_PWTmTbrDRxaxjQA/exec"
    private val offlineUrl = "file:///android_asset/index.html"

    companion object {
        private const val TAG = "FASPKRT_WEBVIEW"
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        WindowCompat.setDecorFitsSystemWindows(window, false)
        window.statusBarColor = Color.parseColor("#062119")
        window.navigationBarColor = Color.parseColor("#062119")

        swipeRefresh = SwipeRefreshLayout(this).apply {
            setBackgroundColor(Color.parseColor("#072920"))
        }

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#072920"))
        }

        swipeRefresh.addView(webView)
        setContentView(swipeRefresh)

        ViewCompat.setOnApplyWindowInsetsListener(swipeRefresh) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        CookieManager.getInstance().apply {
            setAcceptCookie(true)
            setAcceptThirdPartyCookies(webView, true)
        }

        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.setSupportZoom(false)
        settings.builtInZoomControls = false
        settings.displayZoomControls = false
        settings.allowFileAccess = true
        settings.allowContentAccess = true
        settings.javaScriptCanOpenWindowsAutomatically = true
        settings.setSupportMultipleWindows(false)
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
        settings.userAgentString = settings.userAgentString.replace("; wv", "")

        webView.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                consoleMessage?.let {
                    Log.d(
                        TAG,
                        "JS [${it.messageLevel()}] ${it.sourceId()}:${it.lineNumber()} -> ${it.message()}"
                    )
                }
                return true
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val uri = request?.url ?: return false
                val scheme = uri.scheme?.lowercase().orEmpty()
                val host = uri.host?.lowercase().orEmpty()

                if (scheme == "file") return false

                val isAllowedWeb = scheme in setOf("http", "https") && (
                    host.endsWith("google.com") ||
                        host.endsWith("googleusercontent.com") ||
                        host.endsWith("gstatic.com") ||
                        host.endsWith("script.google.com") ||
                        host.endsWith("script.googleusercontent.com")
                    )

                if (isAllowedWeb) return false

                return try {
                    startActivity(Intent(Intent.ACTION_VIEW, uri))
                    true
                } catch (_: Exception) {
                    false
                }
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                swipeRefresh.isRefreshing = true
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                swipeRefresh.isRefreshing = false
            }

            override fun onReceivedHttpError(
                view: WebView?,
                request: WebResourceRequest?,
                errorResponse: WebResourceResponse?
            ) {
                if (request?.isForMainFrame == true) {
                    swipeRefresh.isRefreshing = false
                    val code = errorResponse?.statusCode ?: 0
                    Log.e(TAG, "HTTP Error on main frame: $code (${request.url})")
                    if (code == 401 || code == 403) {
                        view?.loadDataWithBaseURL(
                            null,
                            """
                            <html><body style="font-family:sans-serif;background:#072920;color:#f5f2e8;padding:24px;">
                              <h3 style="color:#d4af37;">Akses Ditolak (HTTP $code)</h3>
                              <p>Web App Google Apps Script kemungkinan belum disetel ke <b>Anyone</b> atau butuh login akun Google.</p>
                            </body></html>
                            """.trimIndent(),
                            "text/html",
                            "utf-8",
                            null
                        )
                    }
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                if (request?.isForMainFrame == true && !fallbackLoaded) {
                    val code = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        error?.errorCode
                    } else {
                        null
                    }
                    Log.e(TAG, "WebView error code=$code url=${request.url}")
                    if (code != ERROR_HOST_LOOKUP &&
                        code != ERROR_CONNECT &&
                        code != ERROR_TIMEOUT &&
                        code != ERROR_IO
                    ) {
                        return
                    }
                    fallbackLoaded = true
                    swipeRefresh.isRefreshing = false
                    view?.loadUrl(offlineUrl)
                }
            }
        }

        swipeRefresh.setOnRefreshListener {
            fallbackLoaded = false
            loadTarget()
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })

        if (savedInstanceState == null) {
            loadTarget()
        }
    }

    private fun loadTarget() {
        swipeRefresh.isRefreshing = true
        if (isOnline()) {
            webView.loadUrl(appsScriptUrl)
        } else {
            webView.loadUrl(offlineUrl)
        }
    }

    private fun isOnline(): Boolean {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val network = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(network) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onRestoreInstanceState(savedInstanceState: Bundle) {
        super.onRestoreInstanceState(savedInstanceState)
        webView.restoreState(savedInstanceState)
    }
}
