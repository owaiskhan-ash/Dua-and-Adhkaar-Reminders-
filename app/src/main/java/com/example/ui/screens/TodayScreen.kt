package com.example.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import com.example.ui.*
import com.example.ui.components.*
import com.example.data.*
import java.text.SimpleDateFormat
import java.util.*

@Composable
fun TodayScreen(state: AdhkaarUiState, vm: AdhkaarViewModel, saved: Boolean) {
    val log = vm.log
    val byId = state.duas.associateBy { it.id }
    val prefs = state.preferences
    var editing by remember { mutableStateOf<Int?>(null) }
    var calendar by remember { mutableStateOf(false) }
    var opened by remember { mutableStateOf<Shelf?>(null) }
    val colors = MaterialTheme.colorScheme
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 18.dp)) {
        if (!saved) {
            val resume = log.queue.mapNotNull { byId[it] }
            val last = byId[log.last]?.takeUnless { it.isCompleted }
            val morning = last?.let { it.category != DuaCategory.EVENING }
                ?: (Calendar.getInstance().get(Calendar.HOUR_OF_DAY) < 16)
            val session = if (last != null) resume else if (morning) state.morningDuas else state.eveningDuas
            val next = last ?: session.firstOrNull { !it.isCompleted } ?: session.firstOrNull()
            Text(SimpleDateFormat("EEEE, d MMMM", Locale.getDefault()).format(Date()),
                style = MaterialTheme.typography.labelLarge, color = colors.onSurfaceVariant)
            Text("Assalamu Alaikum", style = MaterialTheme.typography.displaySmall)
            Spacer(Modifier.height(18.dp))
            RemembranceHeroBanner(
                isMorning = morning,
                title = when {
                    session.any { it.category != next?.category } || next?.category == DuaCategory.GENERAL -> "Your reading"
                    morning -> "Morning Adhkaar"
                    else -> "Evening Adhkaar"
                },
                completedCount = session.count { it.isCompleted }, totalCount = session.size,
                reminderEnabled = if (morning) prefs.morningReminderEnabled else prefs.eveningReminderEnabled,
                reminderHour = if (morning) prefs.morningTime / 60 else prefs.eveningTime / 60,
                reminderMinute = if (morning) prefs.morningTime % 60 else prefs.eveningTime % 60,
                onReminderClick = vm::openSettings,
                action = {
                    if (next != null) {
                    Button(onClick = { vm.begin(next.id, session.map { it.id }) }) {
                        Text(when {
                            session.all { it.isCompleted } -> "Review"
                            last != null || session.any { it.currentCount > 0 } -> "Continue reading"
                            else -> "Start reading"
                        })
                    }
                    }
                }
            )
            if (last != null) Text(last.title, style = MaterialTheme.typography.bodySmall,
                modifier = Modifier.padding(vertical = 8.dp))
            Entry("Morning Adhkaar", Icons.Outlined.WbSunny,
                if (prefs.morningReminderEnabled) formatReminderTime(prefs.morningTime / 60, prefs.morningTime % 60) else "Off"
            ) { vm.selectTab(AppTab.MORNING) }
            Entry("Evening Adhkaar", Icons.Outlined.Bedtime,
                if (prefs.eveningReminderEnabled) formatReminderTime(prefs.eveningTime / 60, prefs.eveningTime % 60) else "Off"
            ) { vm.selectTab(AppTab.EVENING) }
        }
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Text("YOUR COLLECTIONS", Modifier.weight(1f), style = MaterialTheme.typography.labelSmall)
            TextButton(onClick = { editing = -1 }) { Text("+ New") }
        }
        val favorites = state.duas.filter { it.isFavorite }.map { it.id }
        Entry("Favorites", Icons.Outlined.FavoriteBorder, favorites.size.toString()) {
            opened = Shelf("Favorites", favorites)
        }
        val recent = log.recent.filter { it in byId }
        Entry("Recently read", Icons.Outlined.History, recent.size.toString()) { opened = Shelf("Recently read", recent) }
        val learned = log.learned.filter { it in byId }
        Entry("Memorized", Icons.Outlined.Check, learned.size.toString()) {
            opened = Shelf("Memorized", learned)
        }
        log.shelves.forEachIndexed { index, shelf ->
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.weight(1f)) {
                    Entry(shelf.name, Icons.Outlined.Folder, shelf.ids.count { it in byId }.toString()) { opened = shelf }
                }
                TextButton(onClick = { editing = index }) { Text("Edit") }
            }
        }
        Entry("Reading history", Icons.Outlined.DateRange, "${state.totalCompleted} today") { calendar = true }
    }

    editing?.let { index ->
        val shelf = log.shelves.getOrNull(index)
        var name by remember { mutableStateOf(shelf?.name.orEmpty()) }
        var ids by remember { mutableStateOf(shelf?.ids.orEmpty()) }
        AlertDialog(onDismissRequest = { editing = null }, title = { Text("Collection") }, text = {
            Column {
                OutlinedTextField(name, { name = it.take(42) }, label = { Text("Name") }, singleLine = true)
                Column(Modifier.weight(1f, fill = false).verticalScroll(rememberScrollState())) {
                    state.duas.forEach { d ->
                        Row(Modifier.fillMaxWidth().clickable {
                            ids = if (d.id in ids) ids - d.id else ids + d.id
                        }.padding(vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Checkbox(d.id in ids, null)
                            Text(d.title, Modifier.padding(start = 10.dp))
                        }
                    }
                }
            }
        }, confirmButton = {
            TextButton(enabled = name.isNotBlank(), onClick = {
                log.save(index, Shelf(name.trim(), ids)); editing = null
            }) { Text("Save collection") }
        })
    }
    opened?.let { shelf ->
        val ids = shelf.ids.filter { it in byId }
        AlertDialog(onDismissRequest = { opened = null }, title = { Text(shelf.name) }, text = {
            Column(Modifier.verticalScroll(rememberScrollState())) {
                if (ids.isEmpty()) Text("No duas here yet.")
                ids.forEach { id ->
                    TextButton(onClick = { opened = null; vm.begin(id, ids) }) { Text(byId.getValue(id).title) }
                }
            }
        }, confirmButton = { TextButton(onClick = { opened = null }) { Text("Close") } })
    }
    if (calendar) HistoryDialog(log) { calendar = false }
}

@Composable
private fun Entry(label: String, image: ImageVector, detail: String, click: () -> Unit) {
    Row(Modifier.fillMaxWidth().clickable(onClick = click).heightIn(min = 54.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(image, null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(20.dp))
        Text(label, Modifier.weight(1f), style = MaterialTheme.typography.titleSmall)
        Text(detail, style = MaterialTheme.typography.bodySmall)
        Icon(Icons.Outlined.ChevronRight, null, Modifier.size(16.dp))
    }
    HorizontalDivider()
}

@Composable
private fun HistoryDialog(log: ReadingLog, close: () -> Unit) {
    var offset by remember { mutableIntStateOf(0) }
    var key by remember { mutableStateOf(DuaRepository.currentDateKey()) }
    val month = Calendar.getInstance().apply { set(Calendar.DAY_OF_MONTH, 1); add(Calendar.MONTH, offset) }
    val start = month.get(Calendar.DAY_OF_WEEK) - 1
    val count = month.getActualMaximum(Calendar.DAY_OF_MONTH)
    val prefix = SimpleDateFormat("yyyy-MM-", Locale.US).format(month.time)
    AlertDialog(onDismissRequest = close, title = {
        Row(verticalAlignment = Alignment.CenterVertically) {
            TextButton(onClick = { offset--; key = "" }) { Text("‹") }
            Text(SimpleDateFormat("MMM yyyy", Locale.getDefault()).format(month.time), Modifier.weight(1f))
            TextButton(onClick = { offset++; key = "" }, enabled = offset < 0) { Text("›") }
        }
    }, text = {
        Column(Modifier.verticalScroll(rememberScrollState())) {
            Row { "SMTWTFS".forEach { Text(it.toString(), Modifier.weight(1f)) } }
            repeat((count + start + 6) / 7) { week ->
                Row {
                    repeat(7) { col ->
                        val day = week * 7 + col - start + 1
                        val date = prefix + day.toString().padStart(2, '0')
                        val active = log.history(date).isNotEmpty()
                        Box(Modifier.weight(1f).height(40.dp).clickable(enabled = day in 1..count) { key = date }) {
                            if (day in 1..count) Text(if (active) "$day•" else "$day",
                                color = if (active) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface)
                        }
                    }
                }
            }
            if (key.isNotEmpty()) {
                val titles = log.history(key)
                Text("$key · ${titles.size} read")
                titles.forEach { Text(it, Modifier.padding(top = 6.dp)) }
            }
        }
    }, confirmButton = { TextButton(onClick = close) { Text("Done") } })
}
