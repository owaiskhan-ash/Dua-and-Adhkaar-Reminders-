package com.example.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoStories
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.DuaCategory
import com.example.data.DuaEntity
import com.example.data.UserPreferences
import com.example.ui.AllDuasFilter
import com.example.ui.DayRhythm
import com.example.ui.components.DuaCard
import com.example.ui.components.PreviewReadyNoticeCard
import com.example.ui.components.RemembranceHeroBanner
import com.example.ui.components.StreakOverviewCard
import com.example.ui.theme.AdhkaarTheme

@Composable
fun RemembranceTabContent(
    isMorning: Boolean,
    duas: List<DuaEntity>,
    preferences: UserPreferences,
    hasTemplateSlots: Boolean,
    streakDays: Int,
    readToday: Int,
    rhythm: List<DayRhythm>,
    onOpenHistory: () -> Unit,
    onReminderClick: () -> Unit,
    onCardClick: (DuaEntity) -> Unit,
    onIncrement: (DuaEntity) -> Unit,
    onReset: (DuaEntity) -> Unit,
    onResetAllInCategory: () -> Unit,
    onToggleFavorite: (DuaEntity) -> Unit,
    onAddDua: () -> Unit,
    modifier: Modifier = Modifier
) {
    val completedCount = duas.count { it.isCompleted }
    val title = if (isMorning) "Morning Adhkaar" else "Evening Adhkaar"

    Box(modifier = modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .widthIn(max = 680.dp)
                .testTag(if (isMorning) "morning_list" else "evening_list"),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 2.dp, bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item(key = "hero") {
                RemembranceHeroBanner(
                    isMorning = isMorning,
                    title = title,
                    completedCount = completedCount,
                    totalCount = duas.size,
                    reminderEnabled = if (isMorning) preferences.morningReminderEnabled else preferences.eveningReminderEnabled,
                    reminderHour = if (isMorning) preferences.morningTime / 60 else preferences.eveningTime / 60,
                    reminderMinute = if (isMorning) preferences.morningTime % 60 else preferences.eveningTime % 60,
                    onReminderClick = onReminderClick
                )
            }

            item(key = "streak_overview") {
                StreakOverviewCard(
                    streakDays = streakDays,
                    readToday = readToday,
                    rhythm = rhythm,
                    onOpenHistory = onOpenHistory
                )
            }

            if (hasTemplateSlots) {
                item(key = "preview_notice") {
                    AnimatedVisibility(visible = true, enter = fadeIn(), exit = fadeOut()) {
                        PreviewReadyNoticeCard(onAddDua = onAddDua)
                    }
                }
            }

            if (duas.isNotEmpty()) {
                itemsIndexed(duas, key = { _, dua -> dua.id }) { index, dua ->
                    if (index == 0 || dua.subTag != duas[index - 1].subTag) {
                        Row(
                            modifier = Modifier.fillMaxWidth().heightIn(min = 38.dp).padding(horizontal = 3.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Text(
                                dua.subTag.ifBlank { dua.category.displayName }.uppercase(),
                                style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 1.5.sp),
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.widthIn(max = 140.dp)
                            )
                            HorizontalDivider(Modifier.weight(1f))
                            if (index == 0 && duas.any { it.currentCount > 0 }) {
                                TextButton(
                                    onClick = onResetAllInCategory,
                                    modifier = Modifier.testTag(
                                        if (isMorning) "reset_morning_all" else "reset_evening_all"
                                    )
                                ) {
                                    Icon(
                                        Icons.Rounded.Refresh,
                                        contentDescription = stringResource(R.string.cd_reset_all_counts),
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(Modifier.size(4.dp))
                                    Text("Reset", style = MaterialTheme.typography.labelMedium)
                                }
                            }
                        }
                    }
                    DuaCard(
                        dua = dua,
                        number = index + 1,
                        grouped = true,
                        arabicScale = preferences.arabicScale,
                        hapticsEnabled = preferences.hapticsEnabled,
                        onCardClick = { onCardClick(dua) },
                        onIncrement = { onIncrement(dua) },
                        onReset = { onReset(dua) },
                        onToggleFavorite = { onToggleFavorite(dua) }
                    )
                }
            } else {
                item(key = "empty") {
                    EmptyDuasCard(
                        title = if (isMorning) "No morning duas yet" else "No evening duas yet",
                        message = "Tap Add Dua to cache your first remembrance offline, or share your list to fill this tab.",
                        onAddDua = onAddDua
                    )
                }
            }
        }
    }
}

@Composable
fun AllDuasTabContent(
    filteredDuas: List<DuaEntity>,
    morningDuas: List<DuaEntity>,
    eveningDuas: List<DuaEntity>,
    searchQuery: String,
    selectedFilter: AllDuasFilter,
    preferences: UserPreferences,
    onSearchChange: (String) -> Unit,
    onFilterSelect: (AllDuasFilter) -> Unit,
    onOpenMorning: () -> Unit,
    onOpenEvening: () -> Unit,
    onCardClick: (DuaEntity) -> Unit,
    onIncrement: (DuaEntity) -> Unit,
    onReset: (DuaEntity) -> Unit,
    onToggleFavorite: (DuaEntity) -> Unit,
    onAddDua: () -> Unit,
    modifier: Modifier = Modifier
) {
    val ext = AdhkaarTheme.extendedColors

    Box(modifier = modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .widthIn(max = 680.dp)
                .testTag("all_duas_list"),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 2.dp, bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item(key = "search_bar") {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = onSearchChange,
                    placeholder = {
                        Text(
                            text = "Search titles, tags, or meanings…",
                            style = MaterialTheme.typography.bodyMedium
                        )
                    },
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Rounded.Search,
                            contentDescription = stringResource(R.string.cd_search),
                            tint = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    },
                    trailingIcon = {
                        if (searchQuery.isNotEmpty()) {
                            IconButton(
                                onClick = { onSearchChange("") },
                                modifier = Modifier.testTag("clear_search_btn")
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Close,
                                    contentDescription = stringResource(R.string.cd_clear_search),
                                    modifier = Modifier.size(18.dp)
                                )
                            }
                        }
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(20.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = MaterialTheme.colorScheme.surface,
                        unfocusedContainerColor = MaterialTheme.colorScheme.surface,
                        focusedBorderColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.6f),
                        unfocusedBorderColor = MaterialTheme.colorScheme.outlineVariant
                    ),
                    modifier = Modifier.fillMaxWidth().testTag("all_duas_search_input")
                )
            }

            if (searchQuery.isBlank() && selectedFilter == AllDuasFilter.ALL) {
                item(key = "quick_collections") {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        QuickCollectionTile(
                            title = "Morning",
                            subtitle = "${morningDuas.count { it.isCompleted }}/${morningDuas.size} done",
                            iconRes = R.drawable.img_morning_icon,
                            iconCd = stringResource(R.string.cd_morning_emblem),
                            containerColor = ext.morningContainer,
                            borderColor = ext.morningBorder,
                            textColor = ext.morningOnContainer,
                            onClick = onOpenMorning,
                            testTag = "quick_morning_card",
                            modifier = Modifier.weight(1f)
                        )
                        QuickCollectionTile(
                            title = "Evening",
                            subtitle = "${eveningDuas.count { it.isCompleted }}/${eveningDuas.size} done",
                            iconRes = R.drawable.img_evening_icon,
                            iconCd = stringResource(R.string.cd_evening_emblem),
                            containerColor = ext.eveningContainer,
                            borderColor = ext.eveningBorder,
                            textColor = ext.eveningOnContainer,
                            onClick = onOpenEvening,
                            testTag = "quick_evening_card",
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
            }

            item(key = "filters") {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    AllDuasFilter.entries.forEach { filter ->
                        FilterChip(
                            selected = selectedFilter == filter,
                            onClick = { onFilterSelect(filter) },
                            label = { Text(filter.label, style = MaterialTheme.typography.labelMedium) },
                            shape = RoundedCornerShape(50),
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = MaterialTheme.colorScheme.primaryContainer,
                                selectedLabelColor = MaterialTheme.colorScheme.onPrimaryContainer
                            ),
                            modifier = Modifier.testTag("filter_chip_${filter.name.lowercase()}")
                        )
                    }
                }
            }

            item(key = "count_label") {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = "All Duas",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = "${filteredDuas.size} items",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            if (filteredDuas.isNotEmpty()) {
                itemsIndexed(filteredDuas, key = { _, dua -> dua.id }) { index, dua ->
                    DuaCard(
                        dua = dua,
                        number = index + 1,
                        grouped = false,
                        arabicScale = preferences.arabicScale,
                        hapticsEnabled = preferences.hapticsEnabled,
                        onCardClick = { onCardClick(dua) },
                        onIncrement = { onIncrement(dua) },
                        onReset = { onReset(dua) },
                        onToggleFavorite = { onToggleFavorite(dua) }
                    )
                }
            } else {
                item(key = "empty_filtered") {
                    EmptyDuasCard(
                        title = "No matching duas",
                        message = if (selectedFilter == AllDuasFilter.FAVORITES) {
                            "Tap the heart icon on any remembrance card to keep it in your Favorites."
                        } else {
                            "Try another search word or add a new dua straight into your offline cache."
                        },
                        onAddDua = onAddDua
                    )
                }
            }
        }
    }
}

@Composable
private fun QuickCollectionTile(
    title: String,
    subtitle: String,
    iconRes: Int,
    iconCd: String,
    containerColor: androidx.compose.ui.graphics.Color,
    borderColor: androidx.compose.ui.graphics.Color,
    textColor: androidx.compose.ui.graphics.Color,
    onClick: () -> Unit,
    testTag: String,
    modifier: Modifier = Modifier
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(22.dp),
        color = containerColor,
        border = BorderStroke(1.dp, borderColor),
        modifier = modifier.testTag(testTag)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Surface(
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.dp, borderColor.copy(alpha = 0.8f))
            ) {
                Image(
                    painter = painterResource(id = iconRes),
                    contentDescription = iconCd,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.size(46.dp)
                )
            }
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleSmall,
                    color = textColor
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.labelSmall,
                    color = textColor.copy(alpha = 0.78f)
                )
            }
        }
    }
}

@Composable
private fun EmptyDuasCard(
    title: String,
    message: String,
    onAddDua: () -> Unit
) {
    Surface(
        modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 28.dp, vertical = 34.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Icon(
                imageVector = Icons.Outlined.AutoStories,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary.copy(alpha = 0.75f),
                modifier = Modifier.size(38.dp)
            )
            Text(
                text = title,
                style = MaterialTheme.typography.titleLarge,
                color = MaterialTheme.colorScheme.onSurface,
                textAlign = TextAlign.Center
            )
            Text(
                text = message,
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(6.dp))
            Button(
                onClick = onAddDua,
                modifier = Modifier.testTag("empty_state_add_btn")
            ) {
                Icon(
                    imageVector = Icons.Rounded.Add,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.size(6.dp))
                Text("Add Dua")
            }
        }
    }
}
