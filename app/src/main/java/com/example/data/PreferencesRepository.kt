package com.example.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map

private val Context.adhkaarDataStore: DataStore<Preferences> by preferencesDataStore(
    name = "adhkaar_settings"
)

class PreferencesRepository(private val context: Context) {

    suspend fun offset(morning: Boolean, minutes: Int) {
        val key = if (morning) Keys.MORNING_OFFSET else Keys.EVENING_OFFSET
        context.adhkaarDataStore.edit { it[key] = minutes }
    }

    private object Keys {
        val MORNING_OFFSET = intPreferencesKey("morning_offset")
        val EVENING_OFFSET = intPreferencesKey("evening_offset")
        val THEME_MODE = stringPreferencesKey("theme_mode")
        val MORNING_ENABLED = booleanPreferencesKey("morning_reminder_enabled")
        val MORNING_HOUR = intPreferencesKey("morning_reminder_hour")
        val MORNING_MINUTE = intPreferencesKey("morning_reminder_minute")
        val EVENING_ENABLED = booleanPreferencesKey("evening_reminder_enabled")
        val EVENING_HOUR = intPreferencesKey("evening_reminder_hour")
        val EVENING_MINUTE = intPreferencesKey("evening_reminder_minute")
        val ARABIC_SCALE = floatPreferencesKey("arabic_scale")
        val SHOW_TRANSLITERATION = booleanPreferencesKey("show_transliteration")
        val SHOW_TRANSLATION = booleanPreferencesKey("show_translation")
        val HAPTICS_ENABLED = booleanPreferencesKey("haptics_enabled")
        val LAST_RESET_DATE = stringPreferencesKey("last_reset_date")
    }

    val preferences: Flow<UserPreferences> = context.adhkaarDataStore.data.map { prefs ->
        val themeName = prefs[Keys.THEME_MODE] ?: ThemeMode.LIGHT.name
        UserPreferences(
            themeMode = runCatching { ThemeMode.valueOf(themeName) }.getOrDefault(ThemeMode.LIGHT),
            morningReminderEnabled = prefs[Keys.MORNING_ENABLED] ?: true,
            morningReminderHour = prefs[Keys.MORNING_HOUR] ?: 6,
            morningReminderMinute = prefs[Keys.MORNING_MINUTE] ?: 30,
            eveningReminderEnabled = prefs[Keys.EVENING_ENABLED] ?: true,
            eveningReminderHour = prefs[Keys.EVENING_HOUR] ?: 17,
            eveningReminderMinute = prefs[Keys.EVENING_MINUTE] ?: 30,
            arabicScale = prefs[Keys.ARABIC_SCALE] ?: 1.0f,
            showTransliteration = prefs[Keys.SHOW_TRANSLITERATION] ?: true,
            showTranslation = prefs[Keys.SHOW_TRANSLATION] ?: true,
            hapticsEnabled = prefs[Keys.HAPTICS_ENABLED] ?: true,
            morningOffset = prefs[Keys.MORNING_OFFSET] ?: 0,
            eveningOffset = prefs[Keys.EVENING_OFFSET] ?: 0,
            lastResetDate = prefs[Keys.LAST_RESET_DATE] ?: ""
        )
    }

    suspend fun getSnapshot(): UserPreferences = preferences.first()

    suspend fun setThemeMode(mode: ThemeMode) {
        context.adhkaarDataStore.edit { it[Keys.THEME_MODE] = mode.name }
    }

    suspend fun setMorningReminder(enabled: Boolean, hour: Int, minute: Int) {
        context.adhkaarDataStore.edit {
            it[Keys.MORNING_ENABLED] = enabled
            it[Keys.MORNING_HOUR] = hour
            it[Keys.MORNING_MINUTE] = minute
        }
    }

    suspend fun setEveningReminder(enabled: Boolean, hour: Int, minute: Int) {
        context.adhkaarDataStore.edit {
            it[Keys.EVENING_ENABLED] = enabled
            it[Keys.EVENING_HOUR] = hour
            it[Keys.EVENING_MINUTE] = minute
        }
    }

    suspend fun setArabicScale(scale: Float) {
        context.adhkaarDataStore.edit { it[Keys.ARABIC_SCALE] = scale.coerceIn(0.8f, 1.5f) }
    }

    suspend fun setShowTransliteration(show: Boolean) {
        context.adhkaarDataStore.edit { it[Keys.SHOW_TRANSLITERATION] = show }
    }

    suspend fun setShowTranslation(show: Boolean) {
        context.adhkaarDataStore.edit { it[Keys.SHOW_TRANSLATION] = show }
    }

    suspend fun setHapticsEnabled(enabled: Boolean) {
        context.adhkaarDataStore.edit { it[Keys.HAPTICS_ENABLED] = enabled }
    }

    suspend fun setLastResetDate(dateKey: String) {
        context.adhkaarDataStore.edit { it[Keys.LAST_RESET_DATE] = dateKey }
    }
}
