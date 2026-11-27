package dev.mentor360.app

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import org.json.JSONArray
import org.json.JSONObject

class Mentor360WidgetProvider : AppWidgetProvider() {

    data class ReviewItem(
        val id: String,
        val kind: String, // "topic" | "word"
        val level: String,
        val domain: String,
        val title: String,
        val phonetic: String,
        val subtitle: String,
        val box: Int, // 1..5 Ebbinghaus forgetting curve step
        val nextReviewEpochDay: Long
    )

    companion object {
        const val ACTION_GRADE_GOOD = "dev.mentor360.app.ACTION_GRADE_GOOD"
        const val ACTION_GRADE_AGAIN = "dev.mentor360.app.ACTION_GRADE_AGAIN"
        private const val PREFS = "mentor360_widget_prefs"
        private const val KEY_QUEUE_JSON = "ebbinghaus_queue_json"
        private const val KEY_CURSOR = "queue_cursor"

        // Ebbinghaus forgetting-curve intervals in days (Box 1 -> 1d, 2 -> 3d, 3 -> 7d, 4 -> 14d, 5 -> 30d)
        private val INTERVALS_DAYS = intArrayOf(1, 1, 3, 7, 14, 30)

        private fun todayEpochDay(): Long = System.currentTimeMillis() / 86_400_000L

        private fun defaultItems(): MutableList<ReviewItem> {
            val today = todayEpochDay()
            return mutableListOf(
                ReviewItem("def-1", "word", "B1", "Biznes", "scope creep", "/skoup krip/", "rozrastanie się zakresu", 1, today),
                ReviewItem("def-2", "topic", "A1", "IT", "Zgłaszanie błędu (bug)", "Temat lekcji", "bug · fix · check", 1, today),
                ReviewItem("def-3", "word", "B2", "UI/UX", "cognitive load", "/KOG-ni-tiw loud/", "obciążenie poznawcze", 1, today),
                ReviewItem("def-4", "word", "C1", "IT", "mitigate technical debt", "/MI-ti-gejt det/", "ograniczać dług techniczny", 1, today)
            )
        }

        fun saveSyncedQueue(context: Context, itemsJson: String) {
            val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            prefs.edit().putString(KEY_QUEUE_JSON, itemsJson).putInt(KEY_CURSOR, 0).apply()
        }

        private fun loadQueue(context: Context): MutableList<ReviewItem> {
            val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val raw = prefs.getString(KEY_QUEUE_JSON, null)
            if (raw.isNullOrBlank()) return defaultItems()
            return try {
                val arr = JSONArray(raw)
                val list = mutableListOf<ReviewItem>()
                for (i in 0 until arr.length()) {
                    val o = arr.getJSONObject(i)
                    list.add(
                        ReviewItem(
                            id = o.optString("id", "item-$i"),
                            kind = o.optString("kind", "word"),
                            level = o.optString("level", "B1"),
                            domain = o.optString("domain", "IT"),
                            title = o.optString("title", ""),
                            phonetic = o.optString("phonetic", ""),
                            subtitle = o.optString("subtitle", ""),
                            box = o.optInt("box", 1).coerceIn(1, 5),
                            nextReviewEpochDay = o.optLong("nextReviewEpochDay", todayEpochDay())
                        )
                    )
                }
                if (list.isEmpty()) defaultItems() else list
            } catch (_: Exception) {
                defaultItems()
            }
        }

        private fun persistQueue(context: Context, list: List<ReviewItem>) {
            val arr = JSONArray()
            for (item in list) {
                val o = JSONObject()
                o.put("id", item.id)
                o.put("kind", item.kind)
                o.put("level", item.level)
                o.put("domain", item.domain)
                o.put("title", item.title)
                o.put("phonetic", item.phonetic)
                o.put("subtitle", item.subtitle)
                o.put("box", item.box)
                o.put("nextReviewEpochDay", item.nextReviewEpochDay)
                arr.put(o)
            }
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit()
                .putString(KEY_QUEUE_JSON, arr.toString())
                .apply()
        }

        private fun pickNextItem(context: Context, queue: List<ReviewItem>): ReviewItem {
            val today = todayEpochDay()
            val due = queue.filter { it.nextReviewEpochDay <= today }.sortedBy { it.box }
            val pool = if (due.isNotEmpty()) due else queue.sortedBy { it.nextReviewEpochDay }
            val cursor = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getInt(KEY_CURSOR, 0)
            return pool[cursor % pool.size]
        }

        fun refreshAll(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, Mentor360WidgetProvider::class.java))
            for (id in ids) {
                updateWidget(context, manager, id)
            }
        }

        fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val queue = loadQueue(context)
            val item = pickNextItem(context, queue)
            val today = todayEpochDay()
            val dueCount = queue.count { it.nextReviewEpochDay <= today }
            val intervalDays = INTERVALS_DAYS[item.box.coerceIn(1, 5)]
            val kindLabel = if (item.kind == "topic") "Temat" else "Słówko"

            val views = RemoteViews(context.packageName, R.layout.widget_mentor360)
            views.setTextViewText(
                R.id.widget_badge,
                "Krzywa pamięci · $kindLabel ${item.level} · Krok ${item.box}/5 (${intervalDays}d) · Do powtórki: $dueCount"
            )
            views.setTextViewText(R.id.widget_word_en, item.title)
            views.setTextViewText(R.id.widget_phonetic, item.phonetic)
            views.setTextViewText(R.id.widget_word_pl, "[${item.subtitle}]")

            // "Powtórz ↻" -> reset to Box 1 (1 day)
            val againIntent = Intent(context, Mentor360WidgetProvider::class.java).apply {
                action = ACTION_GRADE_AGAIN
                putExtra("item_id", item.id)
            }
            val againPending = PendingIntent.getBroadcast(
                context,
                10,
                againIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_btn_next, againPending)

            // "Pamiętam ✓" -> advance along Ebbinghaus curve (1d -> 3d -> 7d -> 14d -> 30d)
            val goodIntent = Intent(context, Mentor360WidgetProvider::class.java).apply {
                action = ACTION_GRADE_GOOD
                putExtra("item_id", item.id)
            }
            val goodPending = PendingIntent.getBroadcast(
                context,
                11,
                goodIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_btn_practice, goodPending)

            // Tap card body to open SRS review in app
            val openIntent = Intent(context, MainActivity::class.java).apply {
                putExtra("section", if (item.kind == "topic") "cefr-course" else "srs-review")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val openPending = PendingIntent.getActivity(
                context,
                12,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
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
        if (intent.action == ACTION_GRADE_GOOD || intent.action == ACTION_GRADE_AGAIN) {
            val itemId = intent.getStringExtra("item_id")
            val queue = loadQueue(context)
            val today = todayEpochDay()
            val idx = queue.indexOfFirst { it.id == itemId }
            if (idx != -1) {
                val cur = queue[idx]
                val remembered = intent.action == ACTION_GRADE_GOOD
                val nextBox = if (remembered) (cur.box + 1).coerceAtMost(5) else 1
                val addDays = if (remembered) INTERVALS_DAYS[nextBox].toLong() else 0L
                queue[idx] = cur.copy(
                    box = nextBox,
                    nextReviewEpochDay = today + addDays
                )
                persistQueue(context, queue)
            }
            val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            prefs.edit().putInt(KEY_CURSOR, prefs.getInt(KEY_CURSOR, 0) + 1).apply()
            refreshAll(context)
        }
    }
}
