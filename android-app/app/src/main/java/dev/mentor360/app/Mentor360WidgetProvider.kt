package dev.mentor360.app

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

class Mentor360WidgetProvider : AppWidgetProvider() {

    data class DailyWord(
        val level: String,
        val domain: String,
        val en: String,
        val phonetic: String,
        val pl: String
    )

    companion object {
        const val ACTION_NEXT_WORD = "dev.mentor360.app.ACTION_NEXT_WORD"
        private const val PREFS = "mentor360_widget_prefs"
        private const val KEY_INDEX = "word_index"

        private val WORDS = listOf(
            DailyWord("A1", "IT & Kodowanie", "bug", "/bag/", "błąd w programie"),
            DailyWord("A2", "Biznes & Klient", "deadline", "/DED-lajn/", "ostateczny termin"),
            DailyWord("B1", "Biznes & Klient", "scope creep", "/skoup krip/", "rozrastanie się zakresu"),
            DailyWord("B1", "UI/UX & Produkt", "wireframe", "/ŁAJR-frejm/", "szkic / makieta ekranu"),
            DailyWord("B1", "Gamedev & 3D", "polycount", "/PO-li-kaunt/", "liczba wielokątów 3D"),
            DailyWord("B2", "UI/UX & Produkt", "cognitive load", "/KOG-ni-tiw loud/", "obciążenie poznawcze"),
            DailyWord("B2", "IT & Kodowanie", "bottleneck", "/BO-tyl-nek/", "wąskie gardło systemu"),
            DailyWord("B2", "DevOps", "rollback", "/ROUL-bek/", "bezpieczne cofnięcie wdrożenia"),
            DailyWord("C1", "IT & Kodowanie", "mitigate technical debt", "/MI-ti-gejt TEK-ni-kyl det/", "ograniczać dług techniczny"),
            DailyWord("C1", "AI & Prompty", "deterministic output", "/di-ter-mi-NI-stik AUT-put/", "powtarzalny wynik AI"),
            DailyWord("C2", "Biznes & Klient", "asymmetric leverage", "/ej-sy-ME-trik LE-wrydż/", "asymetryczna dźwignia"),
            DailyWord("C2", "DevOps", "zero-trust posture", "/ZI-rou trast POS-czer/", "architektura zero-trust")
        )

        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val idx = prefs.getInt(KEY_INDEX, 0) % WORDS.size
            val word = WORDS[idx]

            val views = RemoteViews(context.packageName, R.layout.widget_mentor360)
            views.setTextViewText(R.id.widget_badge, "Mentor 360° · ${word.level} · ${word.domain}")
            views.setTextViewText(R.id.widget_word_en, word.en)
            views.setTextViewText(R.id.widget_phonetic, word.phonetic)
            views.setTextViewText(R.id.widget_word_pl, "[${word.pl}]")

            // Next word button
            val nextIntent = Intent(context, Mentor360WidgetProvider::class.java).apply {
                action = ACTION_NEXT_WORD
            }
            val nextPending = PendingIntent.getBroadcast(
                context,
                1,
                nextIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_btn_next, nextPending)

            // Open app directly in SRS Review
            val openIntent = Intent(context, MainActivity::class.java).apply {
                putExtra("section", "srs-review")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val openPending = PendingIntent.getActivity(
                context,
                2,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_btn_practice, openPending)
            views.setOnClickPendingIntent(R.id.widget_root, openPending)

            manager.updateAppWidget(widgetId, views)
        }
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (id in appWidgetIds) {
            updateWidget(context, appWidgetManager, id)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_NEXT_WORD) {
            val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val nextIdx = (prefs.getInt(KEY_INDEX, 0) + 1) % WORDS.size
            prefs.edit().putInt(KEY_INDEX, nextIdx).apply()

            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, Mentor360WidgetProvider::class.java))
            for (id in ids) {
                updateWidget(context, manager, id)
            }
        }
    }
}
