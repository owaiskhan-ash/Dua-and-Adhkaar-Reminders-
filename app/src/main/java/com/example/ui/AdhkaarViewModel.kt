package com.example.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.DuaAdhkaarApp
import com.example.data.DuaCategory
import com.example.data.DuaEntity
import com.example.data.DuaRepository
import com.example.data.PreferencesRepository
import com.example.data.ThemeMode
import com.example.data.UserPreferences
import com.example.notifications.ReminderScheduler
import com.example.notifications.ReminderType
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

enum class AppTab(val label: String) {
    TODAY("Today"),
    SAVED("Saved"),
    MORNING("Morning"),
    EVENING("Evening"),
    ALL_DUAS("All Duas")
}

enum class AllDuasFilter(val label: String) {
    ALL("All"),
    MORNING("Morning"),
    EVENING("Evening"),
    GENERAL("General"),
    FAVORITES("Favorites")
}

data class AdhkaarUiState(
    val duas: List<DuaEntity> = emptyList(),
    val morningDuas: List<DuaEntity> = emptyList(),
    val eveningDuas: List<DuaEntity> = emptyList(),
    val filteredAllDuas: List<DuaEntity> = emptyList(),
    val preferences: UserPreferences = UserPreferences(),
    val selectedTab: AppTab = AppTab.TODAY,
    val searchQuery: String = "",
    val selectedFilter: AllDuasFilter = AllDuasFilter.ALL,
    val isSettingsOpen: Boolean = false,
    val activeReaderDuaId: Long? = null,
    val isAddEditSheetOpen: Boolean = false,
    val editingDua: DuaEntity? = null,
    val defaultNewCategory: DuaCategory = DuaCategory.MORNING,
    val isLoaded: Boolean = false
) {
    val activeReaderDua: DuaEntity?
        get() = activeReaderDuaId?.let { id -> duas.firstOrNull { it.id == id } }

    val morningCompleted: Int
        get() = morningDuas.count { it.isCompleted }

    val eveningCompleted: Int
        get() = eveningDuas.count { it.isCompleted }

    val totalCompleted: Int
        get() = duas.count { it.isCompleted }

    val hasTemplateSlots: Boolean
        get() = duas.any { it.isTemplateSlot }

    val templateSlotCount: Int
        get() = duas.count { it.isTemplateSlot }
}

private data class NavState(
    val selectedTab: AppTab = AppTab.TODAY,
    val searchQuery: String = "",
    val selectedFilter: AllDuasFilter = AllDuasFilter.ALL,
    val isSettingsOpen: Boolean = false,
    val activeReaderDuaId: Long? = null,
    val isAddEditSheetOpen: Boolean = false,
    val editingDua: DuaEntity? = null,
    val defaultNewCategory: DuaCategory = DuaCategory.MORNING
)

class AdhkaarViewModel(application: Application) : AndroidViewModel(application) {
    private val app = application as DuaAdhkaarApp
    private val duaRepository: DuaRepository = app.duaRepository
    private val preferencesRepository: PreferencesRepository = app.preferencesRepository

    val log = ReadingLog(application)
    private val _navState = MutableStateFlow(NavState())
    private val _isLoaded = MutableStateFlow(false)

    private val _toastMessage = MutableStateFlow<String?>(null)
    val toastMessage: StateFlow<String?> = _toastMessage.asStateFlow()

    val uiState: StateFlow<AdhkaarUiState> = combine(
        duaRepository.allDuas,
        preferencesRepository.preferences,
        _navState,
        _isLoaded
    ) { duas, prefs, nav, loaded ->
        val morning = duas.filter { it.category == DuaCategory.MORNING }
        val evening = duas.filter { it.category == DuaCategory.EVENING }

        val query = nav.searchQuery.trim().lowercase()
        val filtered = duas.filter { dua ->
            val matchesFilter = when (nav.selectedFilter) {
                AllDuasFilter.ALL -> true
                AllDuasFilter.MORNING -> dua.category == DuaCategory.MORNING
                AllDuasFilter.EVENING -> dua.category == DuaCategory.EVENING
                AllDuasFilter.GENERAL -> dua.category == DuaCategory.GENERAL
                AllDuasFilter.FAVORITES -> dua.isFavorite
            }
            val matchesQuery = query.isEmpty() ||
                dua.title.lowercase().contains(query) ||
                dua.subTag.lowercase().contains(query) ||
                dua.translation.lowercase().contains(query) ||
                dua.transliteration.lowercase().contains(query) ||
                dua.arabicText.contains(nav.searchQuery.trim())
            matchesFilter && matchesQuery
        }

        AdhkaarUiState(
            duas = duas,
            morningDuas = morning,
            eveningDuas = evening,
            filteredAllDuas = filtered,
            preferences = prefs,
            selectedTab = nav.selectedTab,
            searchQuery = nav.searchQuery,
            selectedFilter = nav.selectedFilter,
            isSettingsOpen = nav.isSettingsOpen,
            activeReaderDuaId = nav.activeReaderDuaId,
            isAddEditSheetOpen = nav.isAddEditSheetOpen,
            editingDua = nav.editingDua,
            defaultNewCategory = nav.defaultNewCategory,
            isLoaded = loaded
        )
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000),
        initialValue = AdhkaarUiState()
    )

    init {
        viewModelScope.launch {
            while (true) {
                kotlinx.coroutines.delay(30000)
                if (preferencesRepository.getSnapshot().lastResetDate != DuaRepository.currentDateKey()) {
                    duaRepository.ensureSeededAndDailyReset()
                }
            }
        }
        viewModelScope.launch {
            duaRepository.ensureSeededAndDailyReset()
            val prefs = preferencesRepository.getSnapshot()
            ReminderScheduler.syncReminders(app, prefs)
            _isLoaded.value = true
        }
    }

    fun clearToast() {
        _toastMessage.value = null
    }

    fun selectTab(tab: AppTab) {
        _navState.value = _navState.value.copy(
            selectedTab = tab,
            isSettingsOpen = false,
            activeReaderDuaId = null
        )
    }

    fun openTabFromNotification(tabKey: String?) {
        val target = when (tabKey) {
            "MORNING" -> AppTab.MORNING
            "EVENING" -> AppTab.EVENING
            "ALL_DUAS" -> AppTab.ALL_DUAS
            else -> return
        }
        selectTab(target)
    }

    fun updateSearchQuery(query: String) {
        _navState.value = _navState.value.copy(searchQuery = query)
    }

    fun selectFilter(filter: AllDuasFilter) {
        _navState.value = _navState.value.copy(selectedFilter = filter)
    }

    fun openSettings() {
        _navState.value = _navState.value.copy(isSettingsOpen = true, activeReaderDuaId = null)
    }

    fun closeSettings() {
        _navState.value = _navState.value.copy(isSettingsOpen = false)
    }

    fun openReader(duaId: Long) {
        val state = uiState.value
        val rows = when (state.selectedTab) {
            AppTab.MORNING -> state.morningDuas
            AppTab.EVENING -> state.eveningDuas
            else -> state.filteredAllDuas
        }
        begin(duaId, rows.map { it.id })
    }

    fun begin(duaId: Long, sequence: List<Long>) {
        log.visit(duaId, sequence)
        _navState.value = _navState.value.copy(activeReaderDuaId = duaId)
    }

    fun finishReading() {
        val remaining = log.queue.firstOrNull { id ->
            id != _navState.value.activeReaderDuaId && uiState.value.duas.any { it.id == id && !it.isCompleted }
        }
        if (remaining != null) log.visit(remaining, log.queue)
        closeReader()
    }

    fun closeReader() {
        _navState.value = _navState.value.copy(activeReaderDuaId = null)
    }

    fun openAddDua(defaultCategory: DuaCategory) {
        _navState.value = _navState.value.copy(
            isAddEditSheetOpen = true,
            editingDua = null,
            defaultNewCategory = defaultCategory
        )
    }

    fun openEditDua(dua: DuaEntity) {
        _navState.value = _navState.value.copy(
            isAddEditSheetOpen = true,
            editingDua = dua,
            defaultNewCategory = dua.category
        )
    }

    fun closeAddEditSheet() {
        _navState.value = _navState.value.copy(isAddEditSheetOpen = false, editingDua = null)
    }

    fun incrementDuaCount(dua: DuaEntity) {
        viewModelScope.launch {
            duaRepository.incrementCount(dua)
            if (_navState.value.activeReaderDuaId == dua.id && dua.currentCount + 1 >= dua.targetCount) {
                val queue = log.queue.filter { id -> uiState.value.duas.any { it.id == id } }
                val next = queue.getOrNull(queue.indexOf(dua.id) + 1)
                if (next != null) begin(next, queue) else finishReading()
            }
        }
    }

    fun resetDuaCount(dua: DuaEntity) {
        viewModelScope.launch {
            duaRepository.resetCount(dua)
        }
    }

    fun toggleFavorite(dua: DuaEntity) {
        viewModelScope.launch {
            duaRepository.toggleFavorite(dua)
        }
    }

    fun resetCategoryCounts(category: DuaCategory) {
        viewModelScope.launch {
            duaRepository.resetCategoryCounts(category)
            _toastMessage.value = "${category.displayName} counts reset"
        }
    }

    fun resetAllCounts() {
        viewModelScope.launch {
            duaRepository.resetAllCounts()
            _toastMessage.value = "All today's counts reset"
        }
    }

    fun saveDua(
        existing: DuaEntity?,
        title: String,
        category: DuaCategory,
        subTag: String,
        arabicText: String,
        transliteration: String,
        translation: String,
        virtueOrSource: String,
        targetCount: Int
    ) {
        viewModelScope.launch {
            val cleanTitle = title.trim().ifEmpty { "Untitled Dua" }
            val cleanSubTag = subTag.trim().ifEmpty { category.displayName }
            val entity = if (existing == null) {
                DuaEntity(
                    title = cleanTitle,
                    category = category,
                    subTag = cleanSubTag,
                    arabicText = arabicText.trim(),
                    transliteration = transliteration.trim(),
                    translation = translation.trim(),
                    virtueOrSource = virtueOrSource.trim(),
                    targetCount = targetCount.coerceIn(1, 1000),
                    sortOrder = 100,
                    isTemplateSlot = false
                )
            } else {
                existing.copy(
                    title = cleanTitle,
                    category = category,
                    subTag = cleanSubTag,
                    arabicText = arabicText.trim(),
                    transliteration = transliteration.trim(),
                    translation = translation.trim(),
                    virtueOrSource = virtueOrSource.trim(),
                    targetCount = targetCount.coerceIn(1, 1000),
                    currentCount = existing.currentCount.coerceAtMost(targetCount.coerceIn(1, 1000)),
                    isTemplateSlot = false
                )
            }
            duaRepository.saveDua(entity)
            closeAddEditSheet()
            _toastMessage.value = if (existing == null) "Saved to local cache" else "Dua updated"
        }
    }

    fun deleteDua(dua: DuaEntity) {
        viewModelScope.launch {
            if (_navState.value.activeReaderDuaId == dua.id) {
                closeReader()
            }
            duaRepository.deleteDua(dua)
            _toastMessage.value = "Removed from cache"
        }
    }

    fun clearTemplateSlots() {
        viewModelScope.launch {
            duaRepository.clearTemplateSlots()
            _toastMessage.value = "Preview slots cleared"
        }
    }

    fun restoreAuthenticCollection() {
        viewModelScope.launch {
            duaRepository.restoreAuthenticCollection()
            _toastMessage.value = "Authentic collection restored"
        }
    }

    fun setThemeMode(mode: ThemeMode) {
        viewModelScope.launch {
            preferencesRepository.setThemeMode(mode)
        }
    }

    fun setArabicScale(scale: Float) {
        viewModelScope.launch {
            preferencesRepository.setArabicScale(scale)
        }
    }

    fun setShowTransliteration(show: Boolean) {
        viewModelScope.launch {
            preferencesRepository.setShowTransliteration(show)
        }
    }

    fun setShowTranslation(show: Boolean) {
        viewModelScope.launch {
            preferencesRepository.setShowTranslation(show)
        }
    }

    fun setHapticsEnabled(enabled: Boolean) {
        viewModelScope.launch {
            preferencesRepository.setHapticsEnabled(enabled)
        }
    }

    fun offset(morning: Boolean, minutes: Int) {
        viewModelScope.launch {
            preferencesRepository.offset(morning, minutes)
            ReminderScheduler.syncReminders(app, preferencesRepository.getSnapshot())
        }
    }

    fun updateMorningReminder(enabled: Boolean, hour: Int, minute: Int) {
        viewModelScope.launch {
            preferencesRepository.setMorningReminder(enabled, hour, minute)
            if (enabled) {
                ReminderScheduler.syncReminders(app, preferencesRepository.getSnapshot())
            } else {
                ReminderScheduler.cancel(app, ReminderType.MORNING)
            }
        }
    }

    fun updateEveningReminder(enabled: Boolean, hour: Int, minute: Int) {
        viewModelScope.launch {
            preferencesRepository.setEveningReminder(enabled, hour, minute)
            if (enabled) {
                ReminderScheduler.syncReminders(app, preferencesRepository.getSnapshot())
            } else {
                ReminderScheduler.cancel(app, ReminderType.EVENING)
            }
        }
    }

    fun sendTestNotification(type: ReminderType) {
        if (!ReminderScheduler.hasNotificationPermission(app)) {
            _toastMessage.value = "Please allow notifications first"
            return
        }
        ReminderScheduler.showNotification(app, type)
        val label = if (type == ReminderType.MORNING) "Morning" else "Evening"
        _toastMessage.value = "$label reminder preview sent"
    }
}
