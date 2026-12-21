package com.example

import android.app.Application
import com.example.data.AdhkaarDatabase
import com.example.data.DuaRepository
import com.example.data.PreferencesRepository
import com.example.notifications.ReminderScheduler

class DuaAdhkaarApp : Application() {
    lateinit var database: AdhkaarDatabase
        private set

    lateinit var preferencesRepository: PreferencesRepository
        private set

    lateinit var duaRepository: DuaRepository
        private set

    override fun onCreate() {
        super.onCreate()
        database = AdhkaarDatabase.getInstance(this)
        preferencesRepository = PreferencesRepository(this)
        duaRepository = DuaRepository(database.duaDao(), preferencesRepository)
        ReminderScheduler.ensureChannels(this)
    }
}
