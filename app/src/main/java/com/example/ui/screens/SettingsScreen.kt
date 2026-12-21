package com.example.ui.screens

import android.Manifest
import android.os.Build
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.outlined.NotificationsActive
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.SettingsBrightness
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Slider
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.ThemeMode
import com.example.data.UserPreferences
import com.example.notifications.ReminderScheduler
import com.example.notifications.ReminderType
import com.example.ui.components.ReminderTimePickerDialog
import com.example.ui.components.formatReminderTime
import com.example.ui.theme.AdhkaarTheme
import com.example.ui.theme.AmiriFontFamily

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(
    preferences: UserPreferences,
    totalCachedDuas: Int,
    completedToday: Int,
    templateSlotCount: Int,
    onBack: () -> Unit,
    onThemeModeChange: (ThemeMode) -> Unit,
    onOffset: (Boolean, Int) -> Unit,
    onMorningReminderChange: (Boolean, Int, Int) -> Unit,
    onEveningReminderChange: (Boolean, Int, Int) -> Unit,
    onTestNotification: (ReminderType) -> Unit,
    onArabicScaleChange: (Float) -> Unit,
    onShowTransliterationChange: (Boolean) -> Unit,
    onShowTranslationChange: (Boolean) -> Unit,
    onHapticsChange: (Boolean) -> Unit,
    onResetAllCounts: () -> Unit,
    onRestoreCollection: () -> Unit,
    snackbarHostState: SnackbarHostState
) {
    BackHandler(onBack = onBack)

    val context = LocalContext.current
    var hasNotifPermission by remember {
        mutableStateOf(ReminderScheduler.hasNotificationPermission(context))
    }
    var pickingType by remember { mutableStateOf<ReminderType?>(null) }

    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        hasNotifPermission = granted || ReminderScheduler.hasNotificationPermission(context)
    }

    val ext = AdhkaarTheme.extendedColors

    Scaffold(
        contentWindowInsets = WindowInsets.safeDrawing,
        containerColor = MaterialTheme.colorScheme.background,
        snackbarHost = { SnackbarHost(snackbarHostState) },
        topBar = {
            TopAppBar(
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background
                ),
                navigationIcon = {
                    IconButton(
                        onClick = onBack,
                        modifier = Modifier.testTag("settings_back_btn")
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = stringResource(R.string.cd_back)
                        )
                    }
                },
                title = {
                    Text(
                        text = stringResource(R.string.settings_title),
                        style = MaterialTheme.typography.headlineSmall
                    )
                }
            )
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentAlignment = Alignment.TopCenter
        ) {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .widthIn(max = 640.dp)
                    .testTag("settings_list"),
                contentPadding = PaddingValues(horizontal = 20.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(20.dp)
            ) {
                // Appearance section
                item(key = "appearance") {
                    SettingsSection(title = "Appearance") {
                        Text(
                            text = "Choose Light, Dark, or System to follow your device.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
                            ThemeMode.entries.forEachIndexed { index, mode ->
                                SegmentedButton(
                                    selected = preferences.themeMode == mode,
                                    onClick = { onThemeModeChange(mode) },
                                    shape = SegmentedButtonDefaults.itemShape(
                                        index = index,
                                        count = ThemeMode.entries.size
                                    ),
                                    icon = {
                                        val icon = when (mode) {
                                            ThemeMode.LIGHT -> Icons.Rounded.LightMode
                                            ThemeMode.DARK -> Icons.Rounded.DarkMode
                                            ThemeMode.SYSTEM -> Icons.Rounded.SettingsBrightness
                                        }
                                        Icon(
                                            imageVector = icon,
                                            contentDescription = null,
                                            modifier = Modifier.size(16.dp)
                                        )
                                    },
                                    modifier = Modifier.testTag("theme_mode_${mode.name.lowercase()}")
                                ) {
                                    Text(mode.label)
                                }
                            }
                        }
                    }
                }

                // Daily Notifications section
                item(key = "reminders") {
                    SettingsSection(title = "Daily Reminders") {
                        Text("Enter local prayer times manually. Adjust them as times change. Snooze from the notification for 10 minutes.")
                        if (!hasNotifPermission && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.6f),
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.2f)),
                                modifier = Modifier.fillMaxWidth().padding(bottom = 14.dp)
                            ) {
                                Row(
                                    modifier = Modifier.padding(14.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Column(modifier = Modifier.weight(1f).padding(end = 10.dp)) {
                                        Text(
                                            text = "Allow Notifications",
                                            style = MaterialTheme.typography.titleSmall,
                                            color = MaterialTheme.colorScheme.onPrimaryContainer
                                        )
                                        Text(
                                            text = "Needed to gently alert you for morning and evening adhkaar.",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.8f)
                                        )
                                    }
                                    Button(
                                        onClick = { permissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS) },
                                        modifier = Modifier.testTag("enable_notif_perm_btn")
                                    ) {
                                        Text("Allow")
                                    }
                                }
                            }
                        }

                        ReminderConfigRow(
                            title = "Fajr / morning",
                            timeText = formatReminderTime(
                                preferences.morningReminderHour,
                                preferences.morningReminderMinute
                            ),
                            iconRes = R.drawable.img_morning_icon,
                            borderColor = ext.morningBorder,
                            enabled = preferences.morningReminderEnabled,
                            onToggle = { checked ->
                                if (checked && !hasNotifPermission && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                                    permissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                                }
                                onMorningReminderChange(
                                    checked,
                                    preferences.morningReminderHour,
                                    preferences.morningReminderMinute
                                )
                            },
                            onTimeClick = { pickingType = ReminderType.MORNING },
                            onPreviewClick = { onTestNotification(ReminderType.MORNING) },
                            switchTestTag = "morning_reminder_switch",
                            timeTestTag = "morning_time_btn",
                            previewTestTag = "morning_preview_notif_btn"
                        )
                        OffsetControl(preferences.morningOffset, preferences.morningTime) { onOffset(true, it) }

                        HorizontalDivider(
                            modifier = Modifier.padding(vertical = 12.dp),
                            color = MaterialTheme.colorScheme.outlineVariant
                        )

                        ReminderConfigRow(
                            title = "Maghrib / evening",
                            timeText = formatReminderTime(
                                preferences.eveningReminderHour,
                                preferences.eveningReminderMinute
                            ),
                            iconRes = R.drawable.img_evening_icon,
                            borderColor = ext.eveningBorder,
                            enabled = preferences.eveningReminderEnabled,
                            onToggle = { checked ->
                                if (checked && !hasNotifPermission && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                                    permissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                                }
                                onEveningReminderChange(
                                    checked,
                                    preferences.eveningReminderHour,
                                    preferences.eveningReminderMinute
                                )
                            },
                            onTimeClick = { pickingType = ReminderType.EVENING },
                            onPreviewClick = { onTestNotification(ReminderType.EVENING) },
                            switchTestTag = "evening_reminder_switch",
                            timeTestTag = "evening_time_btn",
                            previewTestTag = "evening_preview_notif_btn"
                        )
                        OffsetControl(preferences.eveningOffset, preferences.eveningTime) { onOffset(false, it) }
                    }
                }

                // Reading preferences
                item(key = "reading") {
                    SettingsSection(title = "Reading Experience") {
                        Text(
                            text = "Arabic Text Size (${(preferences.arabicScale * 100).toInt()}%)",
                            style = MaterialTheme.typography.titleSmall,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Slider(
                            value = preferences.arabicScale,
                            onValueChange = onArabicScaleChange,
                            valueRange = 0.85f..1.45f,
                            modifier = Modifier.testTag("arabic_size_slider")
                        )
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = ext.subtleSurface,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                                Text(
                                    text = "سُبْحَانَ اللهِ الْعَظِيمِ وَبِحَمْدِهِ.",
                                    fontFamily = AmiriFontFamily,
                                    fontSize = (24f * preferences.arabicScale).sp,
                                    lineHeight = (42f * preferences.arabicScale).sp,
                                    textAlign = TextAlign.Center,
                                    color = MaterialTheme.colorScheme.onSurface,
                                    modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp, horizontal = 12.dp)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        SettingsToggleRow(
                            title = "Show Transliteration",
                            subtitle = "Display pronunciation guide beneath Arabic text",
                            checked = preferences.showTransliteration,
                            onCheckedChange = onShowTransliterationChange,
                            testTag = "toggle_transliteration"
                        )
                        HorizontalDivider(
                            modifier = Modifier.padding(vertical = 6.dp),
                            color = MaterialTheme.colorScheme.outlineVariant
                        )
                        SettingsToggleRow(
                            title = "Show Translation",
                            subtitle = "Display meaning beneath each remembrance",
                            checked = preferences.showTranslation,
                            onCheckedChange = onShowTranslationChange,
                            testTag = "toggle_translation"
                        )
                        HorizontalDivider(
                            modifier = Modifier.padding(vertical = 6.dp),
                            color = MaterialTheme.colorScheme.outlineVariant
                        )
                        SettingsToggleRow(
                            title = "Gentle Haptics",
                            subtitle = "Soft pulse on each tasbih counter tap",
                            checked = preferences.hapticsEnabled,
                            onCheckedChange = onHapticsChange,
                            testTag = "toggle_haptics"
                        )
                    }
                }

                // Mobile cache management
                item(key = "cache") {
                    SettingsSection(title = "Mobile Cache & Storage") {
                        Text(
                            text = "All Duas, progress counters, favorites, and preferences are stored locally in your device cache for instant offline reading.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            CacheStatPill(
                                label = "Cached Duas",
                                value = "$totalCachedDuas",
                                modifier = Modifier.weight(1f)
                            )
                            CacheStatPill(
                                label = "Completed Today",
                                value = "$completedToday",
                                modifier = Modifier.weight(1f)
                            )
                        }
                        Spacer(modifier = Modifier.height(14.dp))
                        OutlinedButton(
                            onClick = onResetAllCounts,
                            modifier = Modifier.fillMaxWidth().testTag("settings_reset_all_counts")
                        ) {
                            Text("Reset Today's Counters")
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        TextButton(
                            onClick = onRestoreCollection,
                            modifier = Modifier.fillMaxWidth().testTag("restore_collection_btn")
                        ) {
                            Text("Re-add Authentic Duas Collection")
                        }
                    }
                }

                item(key = "bottom_space") {
                    Spacer(modifier = Modifier.height(16.dp))
                }
            }
        }
    }

    pickingType?.let { type ->
        val initHour = if (type == ReminderType.MORNING) {
            preferences.morningReminderHour
        } else {
            preferences.eveningReminderHour
        }
        val initMinute = if (type == ReminderType.MORNING) {
            preferences.morningReminderMinute
        } else {
            preferences.eveningReminderMinute
        }
        ReminderTimePickerDialog(
            title = if (type == ReminderType.MORNING) "Morning Reminder Time" else "Evening Reminder Time",
            initialHour = initHour,
            initialMinute = initMinute,
            onDismiss = { pickingType = null },
            onConfirm = { hour, minute ->
                if (type == ReminderType.MORNING) {
                    onMorningReminderChange(true, hour, minute)
                } else {
                    onEveningReminderChange(true, hour, minute)
                }
                pickingType = null
            }
        )
    }
}

@Composable
private fun SettingsSection(
    title: String,
    content: @Composable () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(18.dp)) {
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.onSurface
            )
            Spacer(modifier = Modifier.height(10.dp))
            content()
        }
    }
}

@Composable
private fun ReminderConfigRow(
    title: String,
    timeText: String,
    iconRes: Int,
    borderColor: androidx.compose.ui.graphics.Color,
    enabled: Boolean,
    onToggle: (Boolean) -> Unit,
    onTimeClick: () -> Unit,
    onPreviewClick: () -> Unit,
    switchTestTag: String,
    timeTestTag: String,
    previewTestTag: String
) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Surface(
                shape = RoundedCornerShape(12.dp),
                border = BorderStroke(1.dp, borderColor)
            ) {
                Image(
                    painter = painterResource(id = iconRes),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.size(44.dp)
                )
            }

            Column(
                modifier = Modifier
                    .weight(1f)
                    .clickable(onClick = onTimeClick)
                    .testTag(timeTestTag)
            ) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = if (enabled) "Daily at $timeText · Tap to change" else "Paused · Tap to set time",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            Switch(
                checked = enabled,
                onCheckedChange = onToggle,
                modifier = Modifier.testTag(switchTestTag)
            )
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.End
        ) {
            TextButton(
                onClick = onPreviewClick,
                modifier = Modifier.testTag(previewTestTag)
            ) {
                Icon(
                    imageVector = Icons.Outlined.NotificationsActive,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp)
                )
                Spacer(modifier = Modifier.size(6.dp))
                Text("Preview Notification", style = MaterialTheme.typography.labelMedium)
            }
        }
    }
}

@Composable
private fun SettingsToggleRow(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    testTag: String
) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Column(modifier = Modifier.weight(1f).padding(end = 12.dp)) {
            Text(
                text = title,
                style = MaterialTheme.typography.titleSmall,
                color = MaterialTheme.colorScheme.onSurface
            )
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            modifier = Modifier.testTag(testTag)
        )
    }
}

@Composable
private fun CacheStatPill(
    label: String,
    value: String,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = modifier
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            Text(
                text = value,
                style = MaterialTheme.typography.headlineSmall,
                color = MaterialTheme.colorScheme.primary
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}

@Composable
private fun OffsetControl(offset: Int, minutes: Int, change: (Int) -> Unit) {
    val values = listOf(-30, -15, 0, 15, 30, 60)
    val index = values.indexOf(offset)
    Row(verticalAlignment = Alignment.CenterVertically) {
        TextButton(enabled = index > 0, onClick = { change(values[index - 1]) }) { Text("−") }
        Text("${if (offset > 0) "+" else ""}$offset min · ${formatReminderTime(minutes / 60, minutes % 60)}")
        TextButton(enabled = index < values.lastIndex, onClick = { change(values[index + 1]) }) { Text("+") }
    }
}
