package com.example.notifications

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.example.data.PreferencesRepository
import com.example.widget.AdhkaarWidgetProvider
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class AdhkaarReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val typeName = intent.getStringExtra(ReminderScheduler.EXTRA_REMINDER_TYPE) ?: return
        val type = runCatching { ReminderType.valueOf(typeName) }.getOrNull() ?: return



        val pendingResult = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val prefs = PreferencesRepository(context.applicationContext).getSnapshot()
                val morning = type == ReminderType.MORNING
                val enabled = if (morning) prefs.morningReminderEnabled else prefs.eveningReminderEnabled
                if (!enabled) return@launch
                if (intent.action == "snooze") {
                    ReminderScheduler.snooze(context, type)
                    return@launch
                }
                val time = if (morning) prefs.morningTime else prefs.eveningTime
                if (intent.action != "deliver") ReminderScheduler.scheduleNext(context, type, time / 60, time % 60)
                val app = context.applicationContext as com.example.DuaAdhkaarApp
                val rows = app.database.duaDao().getAllSnapshot().filter { it.category.name == type.name }
                if (prefs.lastResetDate != com.example.data.DuaRepository.currentDateKey() ||
                    rows.any { !it.isCompleted }) ReminderScheduler.showNotification(context, type)
                AdhkaarWidgetProvider.refreshAll(context.applicationContext)
            } finally {
                pendingResult.finish()
            }
        }
    }
}

class BootRescheduleReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED) return
        val pendingResult = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val prefs = PreferencesRepository(context.applicationContext).getSnapshot()
                ReminderScheduler.syncReminders(context.applicationContext, prefs)
                AdhkaarWidgetProvider.refreshAll(context.applicationContext)
            } finally {
                pendingResult.finish()
            }
        }
    }
}
