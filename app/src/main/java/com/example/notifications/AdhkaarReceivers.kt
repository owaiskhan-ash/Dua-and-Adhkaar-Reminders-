package com.example.notifications

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.example.data.PreferencesRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class AdhkaarReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val typeName = intent.getStringExtra(ReminderScheduler.EXTRA_REMINDER_TYPE) ?: return
        val type = runCatching { ReminderType.valueOf(typeName) }.getOrNull() ?: return

        ReminderScheduler.showNotification(context, type)

        val pendingResult = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val prefs = PreferencesRepository(context.applicationContext).getSnapshot()
                when (type) {
                    ReminderType.MORNING -> if (prefs.morningReminderEnabled) {
                        ReminderScheduler.scheduleNext(
                            context.applicationContext,
                            ReminderType.MORNING,
                            prefs.morningReminderHour,
                            prefs.morningReminderMinute
                        )
                    }
                    ReminderType.EVENING -> if (prefs.eveningReminderEnabled) {
                        ReminderScheduler.scheduleNext(
                            context.applicationContext,
                            ReminderType.EVENING,
                            prefs.eveningReminderHour,
                            prefs.eveningReminderMinute
                        )
                    }
                }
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
            } finally {
                pendingResult.finish()
            }
        }
    }
}
