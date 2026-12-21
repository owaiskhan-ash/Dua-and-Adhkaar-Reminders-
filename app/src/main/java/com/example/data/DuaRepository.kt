package com.example.data

import kotlinx.coroutines.flow.Flow
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class DuaRepository(
    private val duaDao: DuaDao,
    private val preferencesRepository: PreferencesRepository
) {
    val allDuas: Flow<List<DuaEntity>> = duaDao.observeAll()

    suspend fun ensureSeededAndDailyReset() {
        // Ensure any leftover dummy preview rows are removed.
        duaDao.clearTemplateSlots()

        if (duaDao.countAll() == 0) {
            duaDao.insertAll(DuaSeedData.authenticDuas)
        }
        val todayKey = currentDateKey()
        val prefs = preferencesRepository.getSnapshot()
        if (prefs.lastResetDate.isNotEmpty() && prefs.lastResetDate != todayKey) {
            duaDao.resetAllCounts(System.currentTimeMillis())
        }
        if (prefs.lastResetDate != todayKey) {
            preferencesRepository.setLastResetDate(todayKey)
        }
    }

    suspend fun incrementCount(dua: DuaEntity) {
        val next = (dua.currentCount + 1).coerceAtMost(dua.targetCount.coerceAtLeast(1))
        val completedDate = if (next >= dua.targetCount) currentDateKey() else dua.lastCompletedDate
        duaDao.updateProgress(
            id = dua.id,
            count = next,
            completedDate = completedDate,
            updatedAt = System.currentTimeMillis()
        )
    }

    suspend fun resetCount(dua: DuaEntity) {
        duaDao.updateProgress(
            id = dua.id,
            count = 0,
            completedDate = dua.lastCompletedDate,
            updatedAt = System.currentTimeMillis()
        )
    }

    suspend fun toggleFavorite(dua: DuaEntity) {
        duaDao.setFavorite(dua.id, !dua.isFavorite, System.currentTimeMillis())
    }

    suspend fun resetCategoryCounts(category: DuaCategory) {
        duaDao.resetCategoryCounts(category, System.currentTimeMillis())
    }

    suspend fun resetAllCounts() {
        duaDao.resetAllCounts(System.currentTimeMillis())
    }

    suspend fun saveDua(dua: DuaEntity) {
        if (dua.id == 0L) {
            duaDao.insert(dua.copy(updatedAtMillis = System.currentTimeMillis()))
        } else {
            duaDao.update(dua.copy(updatedAtMillis = System.currentTimeMillis(), isTemplateSlot = false))
        }
    }

    suspend fun deleteDua(dua: DuaEntity) {
        duaDao.delete(dua)
    }

    suspend fun clearTemplateSlots() {
        duaDao.clearTemplateSlots()
    }

    suspend fun restoreAuthenticCollection() {
        duaDao.clearTemplateSlots()
        val existingKeys = duaDao.getAllSnapshot().map { it.title to it.arabicText }.toSet()
        val missing = DuaSeedData.authenticDuas.filter { (it.title to it.arabicText) !in existingKeys }
        if (missing.isNotEmpty()) {
            duaDao.insertAll(missing)
        }
    }

    companion object {
        fun currentDateKey(): String {
            val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.US)
            return sdf.format(Date())
        }
    }
}
