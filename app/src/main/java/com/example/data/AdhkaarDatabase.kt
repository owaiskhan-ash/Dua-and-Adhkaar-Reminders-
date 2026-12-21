package com.example.data

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverter
import androidx.room.TypeConverters
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase

class DuaTypeConverters {
    @TypeConverter
    fun fromCategory(category: DuaCategory): String = category.name

    @TypeConverter
    fun toCategory(value: String): DuaCategory =
        runCatching { DuaCategory.valueOf(value) }.getOrDefault(DuaCategory.GENERAL)
}

@Database(entities = [DuaEntity::class], version = 2, exportSchema = false)
@TypeConverters(DuaTypeConverters::class)
abstract class AdhkaarDatabase : RoomDatabase() {
    abstract fun duaDao(): DuaDao

    companion object {
        @Volatile
        private var instance: AdhkaarDatabase? = null

        private val MIGRATION_1_2 = object : Migration(1, 2) {
            override fun migrate(db: SupportSQLiteDatabase) {
                // Remove all previous dummy preview slots so authentic Kitāb al-Adhkār entries seed cleanly.
                db.execSQL("DELETE FROM duas WHERE isTemplateSlot = 1")
            }
        }

        fun getInstance(context: Context): AdhkaarDatabase {
            return instance ?: synchronized(this) {
                instance ?: Room.databaseBuilder(
                    context.applicationContext,
                    AdhkaarDatabase::class.java,
                    "dua_adhkaar_cache.db"
                )
                    .addMigrations(MIGRATION_1_2)
                    .build()
                    .also { instance = it }
            }
        }
    }
}
