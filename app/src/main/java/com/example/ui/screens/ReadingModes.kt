package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.DuaEntity
import com.example.data.UserPreferences
import com.example.ui.theme.AmiriFontFamily

enum class ReadingMode { Read, Focus, Memorize }

@Composable
fun KeepReaderAwake() {
    val view = LocalView.current
    DisposableEffect(view) {
        val previous = view.keepScreenOn
        view.keepScreenOn = true
        onDispose { view.keepScreenOn = previous }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ReadingPractice(
    dua: DuaEntity,
    prefs: UserPreferences,
    mode: ReadingMode,
    learned: Boolean,
    onToggle: () -> Unit,
    exit: () -> Unit
) {
    BackHandler(onBack = exit)
    var level by remember(dua.id) { mutableIntStateOf(0) }
    val hints = remember(dua.id, level) { mutableStateListOf<Int>() }
    val words = remember(dua.arabicText) { dua.arabicText.trim().split(Regex("\\s+")) }
    val focus = mode == ReadingMode.Focus
    Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
        Column(Modifier.safeDrawingPadding().padding(horizontal = 22.dp),
            horizontalAlignment = Alignment.CenterHorizontally) {
            TextButton(onClick = exit, modifier = Modifier.align(Alignment.End)) {
                Text(if (focus) "Exit focus" else "Back to reading")
            }
            Column(Modifier.weight(1f).verticalScroll(rememberScrollState()),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(22.dp)) {
                Spacer(Modifier.height(if (focus) 42.dp else 4.dp))
                Text(dua.title, style = MaterialTheme.typography.headlineSmall, textAlign = TextAlign.Center)
                val arabic = MaterialTheme.typography.bodyLarge.copy(
                    fontFamily = AmiriFontFamily, fontSize = (29 * prefs.arabicScale).sp,
                    lineHeight = (52 * prefs.arabicScale).sp, textAlign = TextAlign.Center
                )
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                    if (level == 0) {
                        Text(dua.arabicText, style = arabic)
                    } else {
                        FlowRow(Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally)) {
                            words.forEachIndexed { index, word ->
                                val hidden = level == 3 || index % (if (level == 1) 4 else 2) == 0
                                if (hidden && index !in hints) {
                                    FilledTonalButton(onClick = { hints.add(index) },
                                        contentPadding = PaddingValues(horizontal = 12.dp)) { Text("•••") }
                                } else Text(word, style = arabic)
                            }
                        }
                    }
                }
                if (focus) {
                    if (prefs.showTransliteration) Text(dua.transliteration, textAlign = TextAlign.Center)
                    if (prefs.showTranslation) Text(dua.translation, textAlign = TextAlign.Center)
                } else {
                    Text(if (level == 0) "Read aloud, then hide a few words." else "Tap a blank to reveal a word.")
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        TextButton(onClick = { level = 0; hints.clear() }) { Text("Reveal all") }
                        TextButton(onClick = { level = (level + 1) % 4 }) {
                            Text(listOf("Hide words", "Hide more", "Hide all", "Read again")[level])
                        }
                    }
                    Button(onClick = onToggle, modifier = Modifier.fillMaxWidth()) {
                        Text(if (learned) "Memorized · Undo" else "Mark as memorized")
                    }
                }
                Spacer(Modifier.height(16.dp))
            }
        }
    }
}
