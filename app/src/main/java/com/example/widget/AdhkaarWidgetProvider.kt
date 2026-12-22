package com.example.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.example.MainActivity
import com.example.R
import com.example.data.AdhkaarDatabase
import com.example.data.DuaCategory
import com.example.notifications.ReminderScheduler
import com.example.ui.ReadingLog
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class AdhkaarWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        val pendingResult = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try {
                updateWidgets(context.applicationContext, appWidgetManager, appWidgetIds)
            } finally {
                pendingResult.finish()
            }
        }
    }

    companion object {
        fun refreshAll(context: Context) {
            val appContext = context.applicationContext
            val manager = AppWidgetManager.getInstance(appContext)
            val ids = manager.getAppWidgetIds(
                ComponentName(appContext, AdhkaarWidgetProvider::class.java)
            )
            if (ids.isEmpty()) return
            CoroutineScope(Dispatchers.IO).launch {
                updateWidgets(appContext, manager, ids)
            }
        }

        private suspend fun updateWidgets(
            context: Context,
            manager: AppWidgetManager,
            appWidgetIds: IntArray
        ) {
            val duas = runCatching {
                AdhkaarDatabase.getInstance(context).duaDao().getAllSnapshot()
            }.getOrDefault(emptyList())

            val morning = duas.filter { it.category == DuaCategory.MORNING }
            val evening = duas.filter { it.category == DuaCategory.EVENING }
            val morningDone = morning.count { it.isCompleted }
            val eveningDone = evening.count { it.isCompleted }

            val streak = runCatching { ReadingLog(context).currentStreakDays() }.getOrDefault(0)
            val streakLabel = if (streak > 0) "${streak}d streak" else "Daily"

            val morningIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
                putExtra(ReminderScheduler.EXTRA_OPEN_TAB, "MORNING")
            }
            val morningPending = PendingIntent.getActivity(
                context,
                3001,
                morningIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            val eveningIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
                putExtra(ReminderScheduler.EXTRA_OPEN_TAB, "EVENING")
            }
            val eveningPending = PendingIntent.getActivity(
                context,
                3002,
                eveningIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            for (widgetId in appWidgetIds) {
                val views = RemoteViews(context.packageName, R.layout.widget_adhkaar).apply {
                    setTextViewText(R.id.widget_streak, streakLabel)
                    setTextViewText(R.id.widget_morning_count, "$morningDone / ${morning.size} read")
                    setTextViewText(R.id.widget_evening_count, "$eveningDone / ${evening.size} read")
                    setOnClickPendingIntent(R.id.widget_morning_btn, morningPending)
                    setOnClickPendingIntent(R.id.widget_evening_btn, eveningPending)
                    setOnClickPendingIntent(R.id.widget_root, morningPending)
                }
                manager.updateAppWidget(widgetId, views)
            }
        }
    }
}
