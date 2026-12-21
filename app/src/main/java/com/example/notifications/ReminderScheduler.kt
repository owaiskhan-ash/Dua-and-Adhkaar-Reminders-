package com.example.notifications

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.example.MainActivity
import com.example.R
import com.example.data.UserPreferences
import java.util.Calendar

enum class ReminderType(val requestCode: Int, val channelId: String, val notificationId: Int, val tabKey: String) {
    MORNING(1001, "adhkaar_morning_channel", 2001, "MORNING"),
    EVENING(1002, "adhkaar_evening_channel", 2002, "EVENING")
}

object ReminderScheduler {
    const val EXTRA_REMINDER_TYPE = "extra_reminder_type"
    const val EXTRA_OPEN_TAB = "extra_open_tab"

    fun ensureChannels(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

            val morningChannel = NotificationChannel(
                ReminderType.MORNING.channelId,
                context.getString(R.string.notif_channel_morning_name),
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = context.getString(R.string.notif_channel_morning_desc)
            }

            val eveningChannel = NotificationChannel(
                ReminderType.EVENING.channelId,
                context.getString(R.string.notif_channel_evening_name),
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = context.getString(R.string.notif_channel_evening_desc)
            }

            manager.createNotificationChannel(morningChannel)
            manager.createNotificationChannel(eveningChannel)
        }
    }

    fun syncReminders(context: Context, prefs: UserPreferences) {
        ensureChannels(context)
        if (prefs.morningReminderEnabled) {
            scheduleNext(context, ReminderType.MORNING, prefs.morningTime / 60, prefs.morningTime % 60)
        } else {
            cancel(context, ReminderType.MORNING)
        }

        if (prefs.eveningReminderEnabled) {
            scheduleNext(context, ReminderType.EVENING, prefs.eveningTime / 60, prefs.eveningTime % 60)
        } else {
            cancel(context, ReminderType.EVENING)
        }
    }

    fun scheduleNext(context: Context, type: ReminderType, hour: Int, minute: Int) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, AdhkaarReminderReceiver::class.java).apply {
            putExtra(EXTRA_REMINDER_TYPE, type.name)
        }
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            type.requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val now = Calendar.getInstance()
        val trigger = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (timeInMillis <= now.timeInMillis + 1000L) {
                add(Calendar.DAY_OF_YEAR, 1)
            }
        }

        // Inexact idle-safe alarm: zero restricted exact-alarm permission required.
        alarmManager.setAndAllowWhileIdle(
            AlarmManager.RTC_WAKEUP,
            trigger.timeInMillis,
            pendingIntent
        )
    }

    fun cancel(context: Context, type: ReminderType) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(context, AdhkaarReminderReceiver::class.java)
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            type.requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        alarmManager.cancel(pendingIntent)
        alarmManager.cancel(snoozeIntent(context, type, "deliver"))
        NotificationManagerCompat.from(context).cancel(type.notificationId)
    }

    private fun snoozeIntent(context: Context, type: ReminderType, action: String): PendingIntent =
        PendingIntent.getBroadcast(context, type.requestCode,
            Intent(context, AdhkaarReminderReceiver::class.java).setAction(action)
                .putExtra(EXTRA_REMINDER_TYPE, type.name),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

    fun snooze(context: Context, type: ReminderType) {
        NotificationManagerCompat.from(context).cancel(type.notificationId)
        val manager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + 600000L,
            snoozeIntent(context, type, "deliver"))
    }

    fun hasNotificationPermission(context: Context): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                android.Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            NotificationManagerCompat.from(context).areNotificationsEnabled()
        }
    }

    fun showNotification(context: Context, type: ReminderType) {
        ensureChannels(context)
        if (!hasNotificationPermission(context)) return

        val openIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra(EXTRA_OPEN_TAB, type.tabKey)
        }
        val contentIntent = PendingIntent.getActivity(
            context,
            type.notificationId,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val smallIcon = if (type == ReminderType.MORNING) {
            R.drawable.ic_notif_morning
        } else {
            R.drawable.ic_notif_evening
        }

        val title = if (type == ReminderType.MORNING) {
            context.getString(R.string.notif_morning_title)
        } else {
            context.getString(R.string.notif_evening_title)
        }

        val body = if (type == ReminderType.MORNING) {
            context.getString(R.string.notif_morning_body)
        } else {
            context.getString(R.string.notif_evening_body)
        }

        val notification = NotificationCompat.Builder(context, type.channelId)
            .setSmallIcon(smallIcon)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setAutoCancel(true)
            .addAction(smallIcon, "Snooze 10 min", snoozeIntent(context, type, "snooze"))
            .setContentIntent(contentIntent)
            .build()

        runCatching {
            NotificationManagerCompat.from(context).notify(type.notificationId, notification)
        }
    }
}
