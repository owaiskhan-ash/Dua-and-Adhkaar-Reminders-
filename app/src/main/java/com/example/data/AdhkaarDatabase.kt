package com.example.data

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverter
import androidx.room.TypeConverters

class DuaTypeConverters {
    @TypeConverter
    fun fromCategory(category: DuaCategory): String = category.name

    @TypeConverter
    fun toCategory(value: String): DuaCategory =
        runCatching { DuaCategory.valueOf(value) }.getOrDefault(DuaCategory.GENERAL)
}

@Database(entities = [DuaEntity::class], version = 1, exportSchema = false)
@TypeConverters(DuaTypeConverters::class)
abstract class AdhkaarDatabase : RoomDatabase() {
    abstract fun duaDao(): DuaDao

    companion object {
        @Volatile
        private var instance: AdhkaarDatabase? = null

        fun getInstance(context: Context): AdhkaarDatabase {
            return instance ?: synchronized(this) {
                instance ?: Room.databaseBuilder(
                    context.applicationContext,
                    AdhkaarDatabase::class.java,
                    "dua_adhkaar_cache.db"
                ).build().also { instance = it }
            }
        }
    }
}
