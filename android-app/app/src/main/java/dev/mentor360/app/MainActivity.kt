package dev.mentor360.app

import android.Manifest
import android.annotation.SuppressLint
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private val baseUrl = "https://mentor360-89v.pages.dev"

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this)
        setContentView(webView)

        val settings: WebSettings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.allowFileAccess = true

        webView.webViewClient = WebViewClient()
        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) {
                runOnUiThread {
                    if (ContextCompat.checkSelfPermission(
                            this@MainActivity,
                            Manifest.permission.RECORD_AUDIO
                        ) == PackageManager.PERMISSION_GRANTED
                    ) {
                        request.grant(request.resources)
                    } else {
                        ActivityCompat.requestPermissions(
                            this@MainActivity,
                            arrayOf(Manifest.permission.RECORD_AUDIO),
                            101
                        )
                        request.grant(request.resources)
                    }
                }
            }
        }

        webView.addJavascriptInterface(AndroidBridge(), "Mentor360Android")

        val startSection = intent?.getStringExtra("section")
        val targetUrl = if (!startSection.isNullOrBlank()) {
            "$baseUrl/?section=$startSection"
        } else {
            baseUrl
        }
        webView.loadUrl(targetUrl)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    finish()
                }
            }
        })
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        val section = intent.getStringExtra("section")
        if (!section.isNullOrBlank()) {
            webView.loadUrl("$baseUrl/?section=$section")
        }
    }

    inner class AndroidBridge {
        @JavascriptInterface
        fun isAndroidApp(): Boolean = true

        @JavascriptInterface
        fun syncWidgetQueue(itemsJson: String) {
            Mentor360WidgetProvider.saveSyncedQueue(this@MainActivity, itemsJson)
            Mentor360WidgetProvider.refreshAll(this@MainActivity)
        }

        @JavascriptInterface
        fun requestPinWidget(): Boolean {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val appWidgetManager = AppWidgetManager.getInstance(this@MainActivity)
                val widgetProvider = ComponentName(this@MainActivity, Mentor360WidgetProvider::class.java)
                if (appWidgetManager.isRequestPinAppWidgetSupported) {
                    appWidgetManager.requestPinAppWidget(widgetProvider, null, null)
                    return true
                }
            }
            runOnUiThread {
                Toast.makeText(
                    this@MainActivity,
                    "Przytrzymaj pulpit telefonu → Widżety → Mentor 360°",
                    Toast.LENGTH_LONG
                ).show()
            }
            return false
        }
    }
}
