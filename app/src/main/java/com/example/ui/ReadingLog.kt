package com.example.ui

import android.content.Context
import androidx.compose.runtime.*
import com.example.data.*
import org.json.JSONArray
import org.json.JSONObject

data class Shelf(val name: String, val ids: List<Long>)

class ReadingLog(context: Context) {
    private val prefs = context.getSharedPreferences("reading", Context.MODE_PRIVATE)
    private fun ids(key: String) = prefs.getString(key, "").orEmpty().split(",").mapNotNull { it.toLongOrNull() }

    var learned by mutableStateOf(ids("memorized"))
        private set

    fun toggleLearned(id: Long) {
        learned = if (id in learned) learned - id else learned + id
        prefs.edit().putString("memorized", learned.joinToString(",")).apply()
    }

    var queue by mutableStateOf(ids("queue"))
        private set
    var last by mutableStateOf(prefs.getLong("last", -1L))
        private set
    var recent by mutableStateOf(ids("recent"))
        private set
    var shelves by mutableStateOf(JSONArray(prefs.getString("groups", "[]")!!).let { groups ->
        List(groups.length()) { i ->
            val g = groups.getJSONObject(i)
            val items = g.getJSONArray("ids")
            Shelf(g.getString("name"), List(items.length()) { items.getLong(it) })
        }
    })
        private set

    fun save(index: Int, shelf: Shelf) {
        shelves = shelves.toMutableList().apply {
            if (index < 0) add(shelf) else set(index, shelf)
        }
        val json = JSONArray()
        shelves.forEach { json.put(JSONObject().put("name", it.name).put("ids", JSONArray(it.ids))) }
        prefs.edit().putString("groups", json.toString()).apply()
    }

    fun visit(id: Long, sequence: List<Long>) {
        queue = sequence
        last = id
        recent = (listOf(id) + recent).distinct().take(20)
        prefs.edit().putString("queue", queue.joinToString(",")).putLong("last", id)
            .putString("recent", recent.joinToString(",")).apply()
    }

    fun record(duas: List<DuaEntity>) {
        val key = DuaRepository.currentDateKey()
        val titles = duas.filter { it.isCompleted }.map { it.title }
        prefs.edit().putString(key, JSONArray(titles).toString()).apply()
    }

    fun history(key: String): List<String> {
        val array = JSONArray(prefs.getString(key, "[]")!!)
        return List(array.length()) { array.getString(it) }
    }
}
