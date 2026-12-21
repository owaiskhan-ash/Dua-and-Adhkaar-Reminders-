package com.example

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.Crossfade
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoStories
import androidx.compose.material.icons.outlined.Bedtime
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.WbSunny
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.AutoStories
import androidx.compose.material.icons.rounded.Bedtime
import androidx.compose.material.icons.rounded.WbSunny
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.data.DuaCategory
import com.example.data.ThemeMode
import com.example.notifications.ReminderScheduler
import com.example.ui.AdhkaarViewModel
import com.example.ui.AppTab
import com.example.ui.components.AddEditDuaDialog
import com.example.ui.screens.AllDuasTabContent
import com.example.ui.screens.DuaReaderScreen
import com.example.ui.screens.RemembranceTabContent
import com.example.ui.screens.SettingsScreen
import com.example.ui.theme.DuaAdhkaarTheme

class MainActivity : ComponentActivity() {
    private val viewModel: AdhkaarViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        viewModel.openTabFromNotification(intent?.getStringExtra(ReminderScheduler.EXTRA_OPEN_TAB))

        setContent {
            val state by viewModel.uiState.collectAsStateWithLifecycle()
            val toast by viewModel.toastMessage.collectAsStateWithLifecycle()

            val useDarkTheme = when (state.preferences.themeMode) {
                ThemeMode.LIGHT -> false
                ThemeMode.DARK -> true
                ThemeMode.SYSTEM -> isSystemInDarkTheme()
            }

            LaunchedEffect(useDarkTheme) {
                enableEdgeToEdge(
                    statusBarStyle = if (useDarkTheme) {
                        SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
                    } else {
                        SystemBarStyle.light(
                            android.graphics.Color.TRANSPARENT,
                            android.graphics.Color.TRANSPARENT
                        )
                    },
                    navigationBarStyle = if (useDarkTheme) {
                        SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
                    } else {
                        SystemBarStyle.light(
                            android.graphics.Color.TRANSPARENT,
                            android.graphics.Color.TRANSPARENT
                        )
                    }
                )
            }

            DuaAdhkaarTheme(darkTheme = useDarkTheme) {
                DuaAdhkaarRoot(
                    viewModel = viewModel,
                    toastMessage = toast
                )
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        viewModel.openTabFromNotification(intent.getStringExtra(ReminderScheduler.EXTRA_OPEN_TAB))
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun DuaAdhkaarRoot(
    viewModel: AdhkaarViewModel,
    toastMessage: String?
) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(toastMessage) {
        if (!toastMessage.isNullOrBlank()) {
            snackbarHostState.showSnackbar(toastMessage)
            viewModel.clearToast()
        }
    }

    val activeReaderDua = state.activeReaderDua
    LaunchedEffect(state.duas, state.isLoaded, state.preferences.lastResetDate) {
        if (state.isLoaded && state.preferences.lastResetDate == com.example.data.DuaRepository.currentDateKey()) {
            viewModel.log.record(state.duas)
        }
    }
    androidx.activity.compose.BackHandler(
        enabled = state.selectedTab != AppTab.TODAY && activeReaderDua == null && !state.isSettingsOpen
    ) { viewModel.selectTab(AppTab.TODAY) }

    Box(modifier = Modifier.fillMaxSize()) {
        when {
            state.isSettingsOpen -> {
                SettingsScreen(
                    preferences = state.preferences,
                    totalCachedDuas = state.duas.size,
                    completedToday = state.totalCompleted,
                    templateSlotCount = state.templateSlotCount,
                    onBack = viewModel::closeSettings,
                    onThemeModeChange = viewModel::setThemeMode,
                    onOffset = viewModel::offset,
                    onMorningReminderChange = viewModel::updateMorningReminder,
                    onEveningReminderChange = viewModel::updateEveningReminder,
                    onTestNotification = viewModel::sendTestNotification,
                    onArabicScaleChange = viewModel::setArabicScale,
                    onShowTransliterationChange = viewModel::setShowTransliteration,
                    onShowTranslationChange = viewModel::setShowTranslation,
                    onHapticsChange = viewModel::setHapticsEnabled,
                    onResetAllCounts = viewModel::resetAllCounts,
                    onRestoreCollection = viewModel::restoreAuthenticCollection,
                    snackbarHostState = snackbarHostState
                )
            }

            activeReaderDua != null -> {
                val queue = viewModel.log.queue.filter { id -> state.duas.any { it.id == id } }
                val index = queue.indexOf(activeReaderDua.id)
                androidx.compose.runtime.key(activeReaderDua.id) {
                DuaReaderScreen(
                    learned = activeReaderDua.id in viewModel.log.learned,
                    toggleLearned = { viewModel.log.toggleLearned(activeReaderDua.id) },
                    index = index, total = queue.size,
                    move = { step ->
                        val id = queue.getOrNull(index + step)
                        if (id != null) viewModel.begin(id, queue)
                        else if (step > 0) viewModel.finishReading()
                    },
                    dua = activeReaderDua,
                    preferences = state.preferences,
                    onBack = viewModel::closeReader,
                    onIncrement = { viewModel.incrementDuaCount(activeReaderDua) },
                    onReset = { viewModel.resetDuaCount(activeReaderDua) },
                    onToggleFavorite = { viewModel.toggleFavorite(activeReaderDua) },
                    onEdit = { viewModel.openEditDua(activeReaderDua) },
                    onDelete = { viewModel.deleteDua(activeReaderDua) }
                )
                }
            }

            else -> {
                BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
                    val useRail = maxWidth >= 700.dp

                    Row(modifier = Modifier.fillMaxSize()) {
                        if (useRail) {
                            NavigationRail(
                                containerColor = MaterialTheme.colorScheme.surface,
                                modifier = Modifier.fillMaxHeight()
                            ) {
                                Spacer(modifier = Modifier.height(16.dp))
                                listOf(AppTab.TODAY, AppTab.ALL_DUAS, AppTab.SAVED).forEach { tab ->
                                    val selected = state.selectedTab == tab || (tab == AppTab.ALL_DUAS && state.selectedTab in listOf(AppTab.MORNING, AppTab.EVENING))
                                    NavigationRailItem(
                                        selected = selected,
                                        onClick = { viewModel.selectTab(tab) },
                                        icon = { TabIcon(tab = tab, selected = selected) },
                                        label = { Text(tabLabel(tab)) },
                                        modifier = Modifier.testTag("rail_${tab.name.lowercase()}")
                                    )
                                }
                            }
                        }

                        Scaffold(
                            modifier = Modifier.weight(1f),
                            contentWindowInsets = WindowInsets.safeDrawing,
                            containerColor = MaterialTheme.colorScheme.background,
                            snackbarHost = { SnackbarHost(snackbarHostState) },
                            topBar = {
                                TopAppBar(
                                    colors = TopAppBarDefaults.topAppBarColors(
                                        containerColor = MaterialTheme.colorScheme.background
                                    ),
                                    title = {
                                        Text(
                                            text = "Dua & Adhkaar",
                                            style = MaterialTheme.typography.headlineMedium,
                                            color = MaterialTheme.colorScheme.onBackground
                                        )
                                    },
                                    actions = {
                                        IconButton(
                                            onClick = {
                                                val defaultCat = when (state.selectedTab) {
                                                    AppTab.MORNING -> DuaCategory.MORNING
                                                    AppTab.EVENING -> DuaCategory.EVENING
                                                    else -> DuaCategory.GENERAL
                                                }
                                                viewModel.openAddDua(defaultCat)
                                            },
                                            modifier = Modifier.testTag("top_add_dua_btn")
                                        ) {
                                            Icon(
                                                imageVector = Icons.Rounded.Add,
                                                contentDescription = stringResource(R.string.cd_add_dua),
                                                tint = MaterialTheme.colorScheme.onBackground,
                                                modifier = Modifier.size(24.dp)
                                            )
                                        }
                                        IconButton(
                                            onClick = viewModel::openSettings,
                                            modifier = Modifier.testTag("top_settings_btn")
                                        ) {
                                            Icon(
                                                imageVector = Icons.Outlined.Settings,
                                                contentDescription = stringResource(R.string.cd_settings),
                                                tint = MaterialTheme.colorScheme.onBackground,
                                                modifier = Modifier.size(23.dp)
                                            )
                                        }
                                    }
                                )
                            },
                            bottomBar = {
                                if (!useRail) {
                                    androidx.compose.foundation.layout.Column {
                                        HorizontalDivider(
                                            color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f),
                                            thickness = 0.8.dp
                                        )
                                        NavigationBar(
                                            containerColor = MaterialTheme.colorScheme.surface,
                                            tonalElevation = 0.dp
                                        ) {
                                            listOf(AppTab.TODAY, AppTab.ALL_DUAS, AppTab.SAVED).forEach { tab ->
                                                val selected = state.selectedTab == tab || (tab == AppTab.ALL_DUAS && state.selectedTab in listOf(AppTab.MORNING, AppTab.EVENING))
                                                NavigationBarItem(
                                                    selected = selected,
                                                    onClick = { viewModel.selectTab(tab) },
                                                    icon = { TabIcon(tab = tab, selected = selected) },
                                                    label = {
                                                        Text(
                                                            text = tabLabel(tab),
                                                            style = MaterialTheme.typography.labelMedium
                                                        )
                                                    },
                                                    colors = NavigationBarItemDefaults.colors(
                                                        selectedIconColor = MaterialTheme.colorScheme.primary,
                                                        selectedTextColor = MaterialTheme.colorScheme.primary,
                                                        indicatorColor = Color.Transparent,
                                                        unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                                                        unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                                                    ),
                                                    modifier = Modifier.testTag("tab_${tab.name.lowercase()}")
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        ) { innerPadding ->
                            Crossfade(
                                targetState = state.selectedTab,
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(innerPadding),
                                label = "tab_crossfade"
                            ) { currentTab ->
                                when (currentTab) {
                                    AppTab.TODAY, AppTab.SAVED -> com.example.ui.screens.TodayScreen(
                                        state, viewModel, currentTab == AppTab.SAVED
                                    )
                                    AppTab.MORNING -> RemembranceTabContent(
                                        isMorning = true,
                                        duas = state.morningDuas,
                                        preferences = state.preferences,
                                        hasTemplateSlots = false,
                                        onReminderClick = viewModel::openSettings,
                                        onCardClick = { viewModel.openReader(it.id) },
                                        onIncrement = viewModel::incrementDuaCount,
                                        onReset = viewModel::resetDuaCount,
                                        onResetAllInCategory = { viewModel.resetCategoryCounts(DuaCategory.MORNING) },
                                        onToggleFavorite = viewModel::toggleFavorite,
                                        onAddDua = { viewModel.openAddDua(DuaCategory.MORNING) }
                                    )

                                    AppTab.EVENING -> RemembranceTabContent(
                                        isMorning = false,
                                        duas = state.eveningDuas,
                                        preferences = state.preferences,
                                        hasTemplateSlots = false,
                                        onReminderClick = viewModel::openSettings,
                                        onCardClick = { viewModel.openReader(it.id) },
                                        onIncrement = viewModel::incrementDuaCount,
                                        onReset = viewModel::resetDuaCount,
                                        onResetAllInCategory = { viewModel.resetCategoryCounts(DuaCategory.EVENING) },
                                        onToggleFavorite = viewModel::toggleFavorite,
                                        onAddDua = { viewModel.openAddDua(DuaCategory.EVENING) }
                                    )

                                    AppTab.ALL_DUAS -> AllDuasTabContent(
                                        filteredDuas = state.filteredAllDuas,
                                        morningDuas = state.morningDuas,
                                        eveningDuas = state.eveningDuas,
                                        searchQuery = state.searchQuery,
                                        selectedFilter = state.selectedFilter,
                                        preferences = state.preferences,
                                        onSearchChange = viewModel::updateSearchQuery,
                                        onFilterSelect = viewModel::selectFilter,
                                        onOpenMorning = { viewModel.selectTab(AppTab.MORNING) },
                                        onOpenEvening = { viewModel.selectTab(AppTab.EVENING) },
                                        onCardClick = { viewModel.openReader(it.id) },
                                        onIncrement = viewModel::incrementDuaCount,
                                        onReset = viewModel::resetDuaCount,
                                        onToggleFavorite = viewModel::toggleFavorite,
                                        onAddDua = { viewModel.openAddDua(DuaCategory.GENERAL) }
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        if (state.isAddEditSheetOpen) {
            AddEditDuaDialog(
                existing = state.editingDua,
                defaultCategory = state.defaultNewCategory,
                onDismiss = viewModel::closeAddEditSheet,
                onSave = { title, category, subTag, arabicText, transliteration, translation, virtueOrSource, targetCount ->
                    viewModel.saveDua(
                        existing = state.editingDua,
                        title = title,
                        category = category,
                        subTag = subTag,
                        arabicText = arabicText,
                        transliteration = transliteration,
                        translation = translation,
                        virtueOrSource = virtueOrSource,
                        targetCount = targetCount
                    )
                }
            )
        }
    }
}

@Composable
private fun TabIcon(tab: AppTab, selected: Boolean) {
    val icon = when (tab) {
        AppTab.TODAY -> Icons.Outlined.Home
        AppTab.SAVED -> Icons.Outlined.FavoriteBorder
        AppTab.MORNING -> if (selected) Icons.Rounded.WbSunny else Icons.Outlined.WbSunny
        AppTab.EVENING -> if (selected) Icons.Rounded.Bedtime else Icons.Outlined.Bedtime
        AppTab.ALL_DUAS -> if (selected) Icons.Rounded.AutoStories else Icons.Outlined.AutoStories
    }
    Icon(
        imageVector = icon,
        contentDescription = tabLabel(tab),
        modifier = Modifier.size(22.dp)
    )
}

@Composable
private fun tabLabel(tab: AppTab): String = when (tab) {
    AppTab.MORNING -> stringResource(R.string.tab_morning)
    AppTab.EVENING -> stringResource(R.string.tab_evening)
    AppTab.ALL_DUAS -> "Library"
    AppTab.SAVED -> "Saved"
    AppTab.TODAY -> "Today"
}
