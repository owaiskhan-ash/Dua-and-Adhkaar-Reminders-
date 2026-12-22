package com.example.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.DateRange
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Spa
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.example.data.DuaRepository
import com.example.ui.DayRhythm
import com.example.ui.ReadingLog
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

@Composable
fun StreakOverviewCard(
    streakDays: Int,
    readToday: Int,
    rhythm: List<DayRhythm>,
    onOpenHistory: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = MaterialTheme.colorScheme
    val activeDays = rhythm.count { it.readCount > 0 }

    Surface(
        onClick = onOpenHistory,
        shape = RoundedCornerShape(18.dp),
        color = colors.surface,
        border = BorderStroke(1.dp, colors.outlineVariant),
        modifier = modifier
            .fillMaxWidth()
            .animateContentSize(spring(stiffness = Spring.StiffnessMediumLow))
            .testTag("streak_overview_card")
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(34.dp)
                            .clip(CircleShape)
                            .background(colors.primaryContainer),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Spa,
                            contentDescription = null,
                            tint = colors.primary,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                    Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
                        Text(
                            text = if (streakDays > 0) {
                                "$streakDays-day streak"
                            } else {
                                "Daily rhythm"
                            },
                            style = MaterialTheme.typography.titleSmall,
                            color = colors.onSurface
                        )
                        Text(
                            text = "$readToday read today · $activeDays of 7 days active",
                            style = MaterialTheme.typography.bodySmall,
                            color = colors.onSurfaceVariant
                        )
                    }
                }

                Icon(
                    imageVector = Icons.Outlined.DateRange,
                    contentDescription = "Open reading history",
                    tint = colors.onSurfaceVariant.copy(alpha = 0.8f),
                    modifier = Modifier.size(19.dp)
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                rhythm.forEach { day ->
                    val completed = day.readCount > 0
                    val bgColor by animateColorAsState(
                        targetValue = when {
                            completed -> colors.primary
                            day.isToday -> colors.primaryContainer.copy(alpha = 0.55f)
                            else -> colors.surfaceContainerLow
                        },
                        label = "day_bg_${day.dateKey}"
                    )
                    val dotScale by animateFloatAsState(
                        targetValue = if (completed) 1.05f else 1f,
                        animationSpec = spring(
                            dampingRatio = Spring.DampingRatioMediumBouncy,
                            stiffness = Spring.StiffnessMediumLow
                        ),
                        label = "day_scale_${day.dateKey}"
                    )

                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(5.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(
                            text = day.dayInitial,
                            style = MaterialTheme.typography.labelSmall.copy(
                                fontWeight = if (day.isToday) FontWeight.Bold else FontWeight.Medium
                            ),
                            color = if (day.isToday) colors.primary else colors.onSurfaceVariant
                        )
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .scale(dotScale)
                                .size(30.dp)
                                .clip(CircleShape)
                                .background(bgColor)
                                .then(
                                    if (day.isToday && !completed) {
                                        Modifier.border(1.5.dp, colors.primary.copy(alpha = 0.65f), CircleShape)
                                    } else Modifier
                                )
                        ) {
                            if (completed) {
                                Icon(
                                    imageVector = Icons.Rounded.Check,
                                    contentDescription = "Read on ${day.dateKey}",
                                    tint = colors.onPrimary,
                                    modifier = Modifier.size(16.dp)
                                )
                            } else {
                                Text(
                                    text = "${day.dayNumber}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = if (day.isToday) colors.primary else colors.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ReadingHistoryCalendarDialog(
    log: ReadingLog,
    onDismiss: () -> Unit
) {
    val colors = MaterialTheme.colorScheme
    var offset by remember { mutableIntStateOf(0) }
    var selectedKey by remember { mutableStateOf(DuaRepository.currentDateKey()) }
    val month = remember(offset) {
        Calendar.getInstance().apply {
            set(Calendar.DAY_OF_MONTH, 1)
            add(Calendar.MONTH, offset)
        }
    }
    val start = month.get(Calendar.DAY_OF_WEEK) - 1
    val daysInMonth = month.getActualMaximum(Calendar.DAY_OF_MONTH)
    val prefix = remember(offset) { SimpleDateFormat("yyyy-MM-", Locale.US).format(month.time) }
    val monthTitle = remember(offset) { SimpleDateFormat("MMMM yyyy", Locale.getDefault()).format(month.time) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                TextButton(onClick = { offset--; selectedKey = "" }) {
                    Text("‹", style = MaterialTheme.typography.titleLarge)
                }
                Text(
                    text = monthTitle,
                    style = MaterialTheme.typography.titleMedium,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.weight(1f)
                )
                TextButton(onClick = { offset++; selectedKey = "" }, enabled = offset < 0) {
                    Text("›", style = MaterialTheme.typography.titleLarge)
                }
            }
        },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(modifier = Modifier.fillMaxWidth()) {
                    listOf("S", "M", "T", "W", "T", "F", "S").forEach { label ->
                        Text(
                            text = label,
                            style = MaterialTheme.typography.labelSmall,
                            color = colors.onSurfaceVariant,
                            textAlign = TextAlign.Center,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
                repeat((daysInMonth + start + 6) / 7) { week ->
                    Row(modifier = Modifier.fillMaxWidth()) {
                        repeat(7) { col ->
                            val day = week * 7 + col - start + 1
                            val valid = day in 1..daysInMonth
                            val dateKey = prefix + day.toString().padStart(2, '0')
                            val active = valid && log.history(dateKey).isNotEmpty()
                            val selected = valid && dateKey == selectedKey

                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .weight(1f)
                                    .height(40.dp)
                                    .clip(CircleShape)
                                    .background(
                                        when {
                                            selected -> colors.primaryContainer
                                            active -> colors.primary.copy(alpha = 0.14f)
                                            else -> colors.surface.copy(alpha = 0f)
                                        }
                                    )
                                    .clickable(enabled = valid) { selectedKey = dateKey }
                            ) {
                                if (valid) {
                                    Text(
                                        text = "$day",
                                        style = MaterialTheme.typography.bodySmall.copy(
                                            fontWeight = if (active || selected) FontWeight.SemiBold else FontWeight.Normal
                                        ),
                                        color = when {
                                            selected -> colors.onPrimaryContainer
                                            active -> colors.primary
                                            else -> colors.onSurface
                                        }
                                    )
                                }
                            }
                        }
                    }
                }
                if (selectedKey.isNotEmpty()) {
                    val titles = log.history(selectedKey)
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = if (titles.isEmpty()) "$selectedKey · No duas recorded" else "$selectedKey · ${titles.size} completed",
                        style = MaterialTheme.typography.labelLarge,
                        color = colors.primary
                    )
                    titles.forEach { title ->
                        Text(
                            text = "• $title",
                            style = MaterialTheme.typography.bodySmall,
                            color = colors.onSurfaceVariant
                        )
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) {
                Text("Done")
            }
        }
    )
}
