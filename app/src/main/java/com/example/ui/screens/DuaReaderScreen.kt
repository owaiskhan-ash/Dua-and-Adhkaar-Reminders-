package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.util.lerp
import com.example.R
import com.example.data.DuaCategory
import com.example.data.DuaEntity
import com.example.data.UserPreferences
import com.example.ui.components.CategoryAccentColors
import com.example.ui.components.CounterRingButton
import com.example.ui.theme.AdhkaarTheme
import com.example.ui.theme.AmiriFontFamily
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.launch
import kotlin.math.absoluteValue

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DuaReaderScreen(
    duasQueue: List<DuaEntity>,
    activeDuaId: Long,
    learnedIds: List<Long>,
    toggleLearned: (Long) -> Unit,
    onPageChanged: (Long) -> Unit,
    onFinish: () -> Unit,
    preferences: UserPreferences,
    onBack: () -> Unit,
    onIncrement: (DuaEntity) -> Unit,
    onReset: (DuaEntity) -> Unit,
    onToggleFavorite: (DuaEntity) -> Unit,
    onEdit: (DuaEntity) -> Unit,
    onDelete: (DuaEntity) -> Unit
) {
    if (duasQueue.isEmpty()) return

    val initialIndex = remember(activeDuaId, duasQueue.size) {
        duasQueue.indexOfFirst { it.id == activeDuaId }.coerceAtLeast(0)
    }
    val pagerState = rememberPagerState(
        initialPage = initialIndex,
        pageCount = { duasQueue.size }
    )
    val scope = rememberCoroutineScope()

    // Sync pager when activeDuaId changes externally (e.g., auto-advance after completion)
    LaunchedEffect(activeDuaId, duasQueue) {
        val target = duasQueue.indexOfFirst { it.id == activeDuaId }
        if (target >= 0 && target != pagerState.currentPage && target != pagerState.targetPage) {
            pagerState.animateScrollToPage(
                page = target,
                animationSpec = spring(stiffness = Spring.StiffnessMediumLow)
            )
        }
    }

    // Notify ViewModel / ReadingLog when user swipes to a different page
    LaunchedEffect(pagerState, duasQueue) {
        snapshotFlow { pagerState.settledPage }
            .distinctUntilChanged()
            .collect { page ->
                val item = duasQueue.getOrNull(page)
                if (item != null && item.id != activeDuaId) {
                    onPageChanged(item.id)
                }
            }
    }

    val currentDua = duasQueue.getOrElse(pagerState.currentPage) { duasQueue.first() }
    val currentIndex = pagerState.currentPage
    val total = duasQueue.size

    KeepReaderAwake()
    var mode by rememberSaveable { mutableStateOf(ReadingMode.Read) }
    if (mode != ReadingMode.Read) {
        ReadingPractice(
            dua = currentDua,
            prefs = preferences,
            mode = mode,
            learned = currentDua.id in learnedIds,
            onToggle = { toggleLearned(currentDua.id) }
        ) { mode = ReadingMode.Read }
        return
    }

    BackHandler(onBack = onBack)

    var showDeleteConfirm by remember { mutableStateOf(false) }
    val (accent, badgeBg, badgeFg) = CategoryAccentColors(currentDua.category)
    val ext = AdhkaarTheme.extendedColors
    val haptics = LocalHapticFeedback.current

    Scaffold(
        contentWindowInsets = WindowInsets.safeDrawing,
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background
                ),
                navigationIcon = {
                    IconButton(
                        onClick = onBack,
                        modifier = Modifier.testTag("reader_back_btn")
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = stringResource(R.string.cd_back)
                        )
                    }
                },
                title = {
                    AnimatedContent(
                        targetState = Triple(currentDua.category.displayName, currentDua.subTag, badgeBg to badgeFg),
                        transitionSpec = { fadeIn() togetherWith fadeOut() },
                        label = "reader_badge"
                    ) { (catName, tag, pillColors) ->
                        Surface(
                            shape = RoundedCornerShape(50),
                            color = pillColors.first
                        ) {
                            Text(
                                text = "$catName · $tag",
                                style = MaterialTheme.typography.labelMedium,
                                color = pillColors.second,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp)
                            )
                        }
                    }
                },
                actions = {
                    IconButton(
                        onClick = { onToggleFavorite(currentDua) },
                        modifier = Modifier.testTag("reader_favorite_btn")
                    ) {
                        Icon(
                            imageVector = if (currentDua.isFavorite) Icons.Rounded.Favorite else Icons.Outlined.FavoriteBorder,
                            contentDescription = stringResource(R.string.cd_favorite),
                            tint = if (currentDua.isFavorite) accent else MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    IconButton(
                        onClick = { onEdit(currentDua) },
                        modifier = Modifier.testTag("reader_edit_btn")
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.Edit,
                            contentDescription = "Edit Dua"
                        )
                    }
                    IconButton(
                        onClick = { showDeleteConfirm = true },
                        modifier = Modifier.testTag("reader_delete_btn")
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.DeleteOutline,
                            contentDescription = "Delete Dua"
                        )
                    }
                }
            )
        },
        bottomBar = {
            Surface(
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                tonalElevation = 1.dp,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceEvenly,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        TextButton(
                            enabled = currentIndex > 0,
                            onClick = {
                                scope.launch {
                                    pagerState.animateScrollToPage(
                                        (currentIndex - 1).coerceAtLeast(0),
                                        animationSpec = spring(stiffness = Spring.StiffnessMediumLow)
                                    )
                                }
                            },
                            modifier = Modifier.testTag("reader_prev_btn")
                        ) { Text("Previous") }
                        Text(
                            text = "${currentIndex + 1} / $total",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        TextButton(
                            onClick = {
                                if (currentIndex + 1 < total) {
                                    scope.launch {
                                        pagerState.animateScrollToPage(
                                            currentIndex + 1,
                                            animationSpec = spring(stiffness = Spring.StiffnessMediumLow)
                                        )
                                    }
                                } else {
                                    onFinish()
                                }
                            },
                            modifier = Modifier.testTag("reader_next_btn")
                        ) { Text(if (currentIndex + 1 == total) "Finish" else "Next") }
                    }

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .navigationBarsPadding()
                            .padding(horizontal = 24.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                text = if (currentDua.isCompleted) "Completed" else "Tap to count",
                                style = MaterialTheme.typography.titleSmall,
                                color = if (currentDua.isCompleted) accent else MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = "Target: ${currentDua.targetCount}× · Swipe to browse",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            IconButton(
                                onClick = { onReset(currentDua) },
                                enabled = currentDua.currentCount > 0,
                                modifier = Modifier.testTag("reader_reset_btn")
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Refresh,
                                    contentDescription = stringResource(R.string.cd_reset_count)
                                )
                            }

                            CounterRingButton(
                                current = currentDua.currentCount,
                                target = currentDua.targetCount,
                                accent = accent,
                                completedBg = badgeBg,
                                completedFg = badgeFg,
                                size = 82.dp,
                                onClick = {
                                    if (preferences.hapticsEnabled) {
                                        haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                    }
                                    onIncrement(currentDua)
                                },
                                testTag = "reader_counter_btn"
                            )
                        }
                    }
                }
            }
        }
    ) { innerPadding ->
        HorizontalPager(
            state = pagerState,
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .testTag("reader_pager")
        ) { page ->
            val dua = duasQueue[page]
            val (pageAccent, _, _) = CategoryAccentColors(dua.category)
            val pageOffset = ((pagerState.currentPage - page) + pagerState.currentPageOffsetFraction)
                .absoluteValue
                .coerceIn(0f, 1f)

            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .graphicsLayer {
                        val scale = lerp(0.96f, 1f, 1f - pageOffset)
                        scaleX = scale
                        scaleY = scale
                        alpha = lerp(0.72f, 1f, 1f - pageOffset)
                    },
                contentAlignment = Alignment.TopCenter
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .widthIn(max = 640.dp)
                        .verticalScroll(rememberScrollState())
                        .padding(horizontal = 24.dp, vertical = 14.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceEvenly
                    ) {
                        TextButton(onClick = { mode = ReadingMode.Focus }) { Text("Focus") }
                        TextButton(onClick = { mode = ReadingMode.Memorize }) { Text("Memorize") }
                    }

                    if (dua.category == DuaCategory.MORNING || dua.category == DuaCategory.EVENING) {
                        val iconRes = if (dua.category == DuaCategory.MORNING) {
                            R.drawable.img_morning_icon
                        } else {
                            R.drawable.img_evening_icon
                        }
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
                        ) {
                            Image(
                                painter = painterResource(id = iconRes),
                                contentDescription = null,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.size(56.dp)
                            )
                        }
                        Spacer(modifier = Modifier.height(16.dp))
                    }

                    Text(
                        text = dua.title,
                        style = MaterialTheme.typography.headlineMedium,
                        color = MaterialTheme.colorScheme.onBackground,
                        textAlign = TextAlign.Center
                    )

                    Spacer(modifier = Modifier.height(24.dp))

                    if (dua.arabicText.isNotBlank()) {
                        Surface(
                            shape = RoundedCornerShape(24.dp),
                            color = ext.subtleSurface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                                Text(
                                    text = dua.arabicText,
                                    fontFamily = AmiriFontFamily,
                                    fontSize = (30f * preferences.arabicScale).sp,
                                    lineHeight = (54f * preferences.arabicScale).sp,
                                    textAlign = TextAlign.Center,
                                    color = MaterialTheme.colorScheme.onSurface,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(horizontal = 22.dp, vertical = 28.dp)
                                )
                            }
                        }
                    }

                    if (preferences.showTransliteration && dua.transliteration.isNotBlank()) {
                        Spacer(modifier = Modifier.height(22.dp))
                        Text(
                            text = dua.transliteration,
                            style = MaterialTheme.typography.bodyLarge.copy(fontStyle = FontStyle.Italic),
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = TextAlign.Center
                        )
                    }

                    if (preferences.showTranslation && dua.translation.isNotBlank()) {
                        Spacer(modifier = Modifier.height(16.dp))
                        HorizontalDivider(
                            modifier = Modifier.fillMaxWidth(0.32f),
                            color = MaterialTheme.colorScheme.outlineVariant
                        )
                        Spacer(modifier = Modifier.height(16.dp))
                        Text(
                            text = dua.translation,
                            style = MaterialTheme.typography.bodyLarge,
                            color = MaterialTheme.colorScheme.onBackground,
                            textAlign = TextAlign.Center
                        )
                    }

                    Spacer(modifier = Modifier.height(28.dp))
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(horizontal = 18.dp, vertical = 14.dp),
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text(
                                text = "Source & authenticity",
                                style = MaterialTheme.typography.labelMedium,
                                color = pageAccent
                            )
                            Text(
                                text = dua.virtueOrSource.ifBlank { "No reference provided" } +
                                    if (Regex("ḥasan|ṣaḥīḥ|weak|ḍaʿīf", RegexOption.IGNORE_CASE).containsMatchIn(dua.virtueOrSource)) {
                                        "\nGrading quoted from the saved reference."
                                    } else {
                                        "\nNo grading recorded."
                                    },
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(28.dp))
                }
            }
        }
    }

    if (showDeleteConfirm) {
        AlertDialog(
            onDismissRequest = { showDeleteConfirm = false },
            title = { Text("Remove from cache?", style = MaterialTheme.typography.headlineSmall) },
            text = {
                Text(
                    "\"${currentDua.title}\" will be removed from your local library.",
                    style = MaterialTheme.typography.bodyMedium
                )
            },
            dismissButton = {
                TextButton(onClick = { showDeleteConfirm = false }) {
                    Text("Cancel")
                }
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        showDeleteConfirm = false
                        onDelete(currentDua)
                    },
                    colors = ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error),
                    modifier = Modifier.testTag("confirm_delete_dua_btn")
                ) {
                    Text("Remove")
                }
            }
        )
    }
}
