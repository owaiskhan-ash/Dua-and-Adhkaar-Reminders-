package com.example.data

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import kotlinx.coroutines.flow.Flow

@Dao
interface DuaDao {
    @Query("SELECT * FROM duas ORDER BY sortOrder ASC, id ASC")
    fun observeAll(): Flow<List<DuaEntity>>

    @Query("SELECT * FROM duas WHERE category = :category ORDER BY sortOrder ASC, id ASC")
    fun observeByCategory(category: DuaCategory): Flow<List<DuaEntity>>

    @Query("SELECT * FROM duas ORDER BY sortOrder ASC, id ASC")
    suspend fun getAllSnapshot(): List<DuaEntity>

    @Query("SELECT COUNT(*) FROM duas")
    suspend fun countAll(): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(dua: DuaEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(duas: List<DuaEntity>)

    @Update
    suspend fun update(dua: DuaEntity)

    @Delete
    suspend fun delete(dua: DuaEntity)

    @Query("UPDATE duas SET currentCount = :count, lastCompletedDate = :completedDate, updatedAtMillis = :updatedAt WHERE id = :id")
    suspend fun updateProgress(id: Long, count: Int, completedDate: String?, updatedAt: Long)

    @Query("UPDATE duas SET isFavorite = :isFavorite, updatedAtMillis = :updatedAt WHERE id = :id")
    suspend fun setFavorite(id: Long, isFavorite: Boolean, updatedAt: Long)

    @Query("UPDATE duas SET currentCount = 0, updatedAtMillis = :updatedAt WHERE category = :category")
    suspend fun resetCategoryCounts(category: DuaCategory, updatedAt: Long)

    @Query("UPDATE duas SET currentCount = 0, updatedAtMillis = :updatedAt")
    suspend fun resetAllCounts(updatedAt: Long)

    @Query("DELETE FROM duas WHERE isTemplateSlot = 1")
    suspend fun clearTemplateSlots()
}
