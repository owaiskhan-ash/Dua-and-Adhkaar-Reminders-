package com.example.ui

import android.content.Context
import androidx.compose.runtime.*
import com.example.data.*
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

data class Shelf(val name: String, val ids: List<Long>)

data class DayRhythm(
    val dateKey: String,
    val dayInitial: String,
    val dayNumber: Int,
    val readCount: Int,
    val isToday: Boolean
)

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
    var historyRevision by mutableIntStateOf(0)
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
        historyRevision++
    }

    fun history(key: String): List<String> {
        val raw = prefs.getString(key, "[]") ?: "[]"
        val array = runCatching { JSONArray(raw) }.getOrDefault(JSONArray())
        return List(array.length()) { array.getString(it) }
    }

    fun currentStreakDays(): Int {
        val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.US)
        val cal = Calendar.getInstance()
        val todayKey = sdf.format(cal.time)
        var streak = 0
        if (history(todayKey).isNotEmpty()) {
            streak++
            cal.add(Calendar.DAY_OF_YEAR, -1)
        } else {
            // Keep yesterday's streak alive until the day ends so mornings feel calm.
            cal.add(Calendar.DAY_OF_YEAR, -1)
            if (history(sdf.format(cal.time)).isEmpty()) return 0
        }
        while (streak < 365) {
            val key = sdf.format(cal.time)
            if (history(key).isNotEmpty()) {
                streak++
                cal.add(Calendar.DAY_OF_YEAR, -1)
            } else {
                break
            }
        }
        return streak
    }

    fun last7DaysRhythm(): List<DayRhythm> {
        val keyFmt = SimpleDateFormat("yyyy-MM-dd", Locale.US)
        val letterFmt = SimpleDateFormat("EEEEE", Locale.getDefault())
        val todayKey = keyFmt.format(Calendar.getInstance().time)
        return (6 downTo 0).map { daysAgo ->
            val cal = Calendar.getInstance().apply { add(Calendar.DAY_OF_YEAR, -daysAgo) }
            val key = keyFmt.format(cal.time)
            DayRhythm(
                dateKey = key,
                dayInitial = letterFmt.format(cal.time).uppercase(Locale.getDefault()),
                dayNumber = cal.get(Calendar.DAY_OF_MONTH),
                readCount = history(key).size,
                isToday = key == todayKey
            )
        }
    }
}
