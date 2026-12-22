package com.example.data

import androidx.room.Entity
import androidx.room.PrimaryKey

enum class DuaCategory(val displayName: String) {
    MORNING("Morning"),
    EVENING("Evening"),
    GENERAL("General"),
    RABBANA("Rabbanas")
}

enum class ThemeMode(val label: String) {
    LIGHT("Light"),
    DARK("Dark"),
    SYSTEM("System")
}

@Entity(tableName = "duas")
data class DuaEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val title: String,
    val category: DuaCategory,
    val subTag: String,
    val arabicText: String,
    val transliteration: String,
    val translation: String,
    val virtueOrSource: String,
    val targetCount: Int = 1,
    val currentCount: Int = 0,
    val lastCompletedDate: String? = null,
    val isFavorite: Boolean = false,
    val sortOrder: Int = 0,
    val isTemplateSlot: Boolean = false,
    val updatedAtMillis: Long = System.currentTimeMillis()
) {
    val isCompleted: Boolean
        get() = targetCount > 0 && currentCount >= targetCount
}

data class UserPreferences(
    val themeMode: ThemeMode = ThemeMode.LIGHT,
    val morningReminderEnabled: Boolean = true,
    val morningReminderHour: Int = 6,
    val morningReminderMinute: Int = 30,
    val eveningReminderEnabled: Boolean = true,
    val eveningReminderHour: Int = 17,
    val eveningReminderMinute: Int = 30,
    val arabicScale: Float = 1.0f,
    val showTransliteration: Boolean = true,
    val showTranslation: Boolean = true,
    val hapticsEnabled: Boolean = true,
    val lastResetDate: String = "",
    val morningOffset: Int = 0,
    val eveningOffset: Int = 0
) {
    val morningTime get() = (morningReminderHour * 60 + morningReminderMinute + morningOffset + 1440) % 1440
    val eveningTime get() = (eveningReminderHour * 60 + eveningReminderMinute + eveningOffset + 1440) % 1440
}
