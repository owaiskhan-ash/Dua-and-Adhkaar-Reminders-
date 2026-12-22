package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.animation.Crossfade
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.material.icons.outlined.WbSunny
import androidx.compose.material.icons.outlined.Bedtime
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.automirrored.outlined.MenuBook
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.AutoStories
import androidx.compose.material.icons.outlined.Checkroom
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.NightlightRound
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material.icons.outlined.WbTwilight
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.DuaCategory
import com.example.data.DuaEntity
import com.example.data.UserPreferences
import com.example.ui.LibraryCollection
import com.example.ui.components.DuaCard
import com.example.ui.theme.AdhkaarTheme
import com.example.ui.theme.AmiriFontFamily

private data class CollectionCardSpec(
    val key: String,
    val title: String,
    val count: Int,
    val completed: Int,
    val accent: Color,
    val icon: ImageVector,
    val onClick: () -> Unit
)

@Composable
fun LibraryScreen(
    allDuas: List<DuaEntity>,
    morningDuas: List<DuaEntity>,
    eveningDuas: List<DuaEntity>,
    filteredDuas: List<DuaEntity>,
    searchQuery: String,
    activeCollection: LibraryCollection?,
    preferences: UserPreferences,
    onSearchChange: (String) -> Unit,
    onOpenMorning: () -> Unit,
    onOpenEvening: () -> Unit,
    onSelectCollection: (LibraryCollection) -> Unit,
    onCloseCollection: () -> Unit,
    onCardClick: (DuaEntity) -> Unit,
    onStartReadingCollection: (List<DuaEntity>) -> Unit,
    onIncrement: (DuaEntity) -> Unit,
    onReset: (DuaEntity) -> Unit,
    onToggleFavorite: (DuaEntity) -> Unit,
    onAddDua: (DuaCategory) -> Unit,
    modifier: Modifier = Modifier
) {
    BackHandler(enabled = activeCollection != null || searchQuery.isNotBlank()) {
        if (searchQuery.isNotBlank()) onSearchChange("") else onCloseCollection()
    }

    val viewMode = when {
        searchQuery.isNotBlank() -> LibraryViewMode.SEARCH
        activeCollection != null -> LibraryViewMode.COLLECTION
        else -> LibraryViewMode.HUB
    }

    Box(
        modifier = modifier.fillMaxSize(),
        contentAlignment = Alignment.TopCenter
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .widthIn(max = 680.dp)
        ) {
            LibrarySearchBar(
                query = searchQuery,
                onQueryChange = onSearchChange,
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp)
            )

            Crossfade(
                targetState = viewMode,
                label = "library_view_crossfade",
                modifier = Modifier.weight(1f)
            ) { mode ->
                when (mode) {
                    LibraryViewMode.HUB -> LibraryHubGrid(
                        allDuas = allDuas,
                        morningDuas = morningDuas,
                        eveningDuas = eveningDuas,
                        onOpenMorning = onOpenMorning,
                        onOpenEvening = onOpenEvening,
                        onSelectCollection = onSelectCollection
                    )

                    LibraryViewMode.COLLECTION -> {
                        val collection = activeCollection ?: LibraryCollection.ALL
                        LibraryCollectionDetailView(
                            collection = collection,
                            duas = filteredDuas,
                            preferences = preferences,
                            onBack = onCloseCollection,
                            onStartReading = { onStartReadingCollection(filteredDuas) },
                            onCardClick = onCardClick,
                            onIncrement = onIncrement,
                            onReset = onReset,
                            onToggleFavorite = onToggleFavorite,
                            onAddDua = { onAddDua(collection.defaultCategory) }
                        )
                    }

                    LibraryViewMode.SEARCH -> LibrarySearchResultsView(
                        query = searchQuery,
                        results = filteredDuas,
                        preferences = preferences,
                        onCardClick = onCardClick,
                        onIncrement = onIncrement,
                        onReset = onReset,
                        onToggleFavorite = onToggleFavorite,
                        onClearSearch = { onSearchChange("") }
                    )
                }
            }
        }
    }
}

private enum class LibraryViewMode { HUB, COLLECTION, SEARCH }

@Composable
private fun LibrarySearchBar(
    query: String,
    onQueryChange: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = MaterialTheme.colorScheme
    OutlinedTextField(
        value = query,
        onValueChange = onQueryChange,
        placeholder = {
            Text(
                text = "Search duas, meanings, or ayahs…",
                style = MaterialTheme.typography.bodyMedium,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        },
        leadingIcon = {
            Icon(
                imageVector = Icons.Outlined.Search,
                contentDescription = "Search library",
                tint = colors.onSurfaceVariant,
                modifier = Modifier.size(20.dp)
            )
        },
        trailingIcon = {
            if (query.isNotEmpty()) {
                IconButton(
                    onClick = { onQueryChange("") },
                    modifier = Modifier.testTag("library_clear_search_btn")
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = "Clear search",
                        tint = colors.onSurfaceVariant,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        },
        singleLine = true,
        shape = RoundedCornerShape(16.dp),
        colors = OutlinedTextFieldDefaults.colors(
            focusedContainerColor = colors.surface,
            unfocusedContainerColor = colors.surfaceContainerLow,
            focusedBorderColor = colors.primary.copy(alpha = 0.6f),
            unfocusedBorderColor = colors.outlineVariant
        ),
        modifier = modifier
            .fillMaxWidth()
            .testTag("library_search_input")
    )
}

@Composable
private fun LibraryHubGrid(
    allDuas: List<DuaEntity>,
    morningDuas: List<DuaEntity>,
    eveningDuas: List<DuaEntity>,
    onOpenMorning: () -> Unit,
    onOpenEvening: () -> Unit,
    onSelectCollection: (LibraryCollection) -> Unit
) {
    val colors = MaterialTheme.colorScheme
    val dark = AdhkaarTheme.extendedColors.isDark
    val lavender = if (dark) Color(0xFFCAB8EF) else Color(0xFF716098)
    val rose = if (dark) Color(0xFFF4A3AD) else Color(0xFFB25360)
    val rabbana = allDuas.filter { LibraryCollection.RABBANAS.matches(it) }

    fun tile(collection: LibraryCollection, icon: ImageVector, accent: Color): CollectionCardSpec {
        val entries = allDuas.filter { collection.matches(it) }
        return CollectionCardSpec(collection.name.lowercase(), collection.title, entries.size,
            entries.count { it.isCompleted }, accent, icon) { onSelectCollection(collection) }
    }

    // Bento hub: Morning & Clothing & All Duas span full width, Evening is a tall
    // tile beside a Night & Sleep / Daily stack, the rest are regular pairs.
    val morningSpec = CollectionCardSpec("morning", "Morning", morningDuas.size,
        morningDuas.count { it.isCompleted }, colors.secondary, Icons.Outlined.WbSunny, onOpenMorning)
    val eveningSpec = CollectionCardSpec("evening", "Evening", eveningDuas.size,
        eveningDuas.count { it.isCompleted }, colors.tertiary, Icons.Outlined.Bedtime, onOpenEvening)
    val nightSleepSpec = tile(LibraryCollection.NIGHT_SLEEP, Icons.Outlined.NightlightRound, lavender)
    val dailySpec = tile(LibraryCollection.DAILY, Icons.Outlined.WbTwilight, colors.primary)
    val homeSpec = tile(LibraryCollection.HOME, Icons.Outlined.Home, colors.secondary)
    val protectionSpec = tile(LibraryCollection.PROTECTION, Icons.Outlined.Shield, colors.tertiary)
    val clothingSpec = tile(LibraryCollection.CLOTHING, Icons.Outlined.Checkroom, lavender)
    val praiseSpec = tile(LibraryCollection.PRAISE, Icons.Outlined.AutoAwesome, colors.secondary)
    val favoritesSpec = tile(LibraryCollection.FAVORITES, Icons.Outlined.FavoriteBorder, rose)
    val allSpec = tile(LibraryCollection.ALL, Icons.AutoMirrored.Outlined.MenuBook, colors.primary)

    LazyColumn(
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 28.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier.fillMaxSize().testTag("library_hub_grid")
    ) {
        item(key = "featured_rabbana") {
            FeaturedRabbanaCard(rabbana.size, rabbana.count { it.isCompleted }) {
                onSelectCollection(LibraryCollection.RABBANAS)
            }
        }
        item(key = "hub_header") {
            Row(Modifier.fillMaxWidth().padding(top = 10.dp, bottom = 4.dp),
                verticalAlignment = Alignment.CenterVertically) {
                Text("Collections", Modifier.weight(1f), style = MaterialTheme.typography.headlineSmall)
                Text("${allDuas.size} duas offline", style = MaterialTheme.typography.bodySmall,
                    color = colors.onSurfaceVariant)
            }
        }
        item(key = "bento_morning_wide") {
            CollectionGridCard(morningSpec, Modifier.fillMaxWidth(), wide = true)
        }
        item(key = "bento_evening_tall") {
            Row(Modifier.fillMaxWidth().height(androidx.compose.foundation.layout.IntrinsicSize.Min),
                horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                CollectionGridCard(eveningSpec, Modifier.weight(1f).fillMaxHeight(), tall = true)
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    CollectionGridCard(nightSleepSpec, Modifier.fillMaxWidth())
                    CollectionGridCard(dailySpec, Modifier.fillMaxWidth())
                }
            }
        }
        item(key = "bento_home_protection") {
            Row(Modifier.fillMaxWidth().height(androidx.compose.foundation.layout.IntrinsicSize.Min),
                horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                CollectionGridCard(homeSpec, Modifier.weight(1f).fillMaxHeight())
                CollectionGridCard(protectionSpec, Modifier.weight(1f).fillMaxHeight())
            }
        }
        item(key = "bento_clothing_wide") {
            CollectionGridCard(clothingSpec, Modifier.fillMaxWidth(), wide = true)
        }
        item(key = "bento_praise_favorites") {
            Row(Modifier.fillMaxWidth().height(androidx.compose.foundation.layout.IntrinsicSize.Min),
                horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                CollectionGridCard(praiseSpec, Modifier.weight(1f).fillMaxHeight())
                CollectionGridCard(favoritesSpec, Modifier.weight(1f).fillMaxHeight())
            }
        }
        item(key = "bento_all_wide") {
            CollectionGridCard(allSpec, Modifier.fillMaxWidth(), wide = true)
        }
    }
}

@Composable
private fun FeaturedRabbanaCard(count: Int, completedCount: Int, onClick: () -> Unit) {
    val gold = Color(0xFFEFCE8B)
    Surface(
        onClick = onClick,
        color = Color(0xFF174F42),
        contentColor = Color(0xFFFFF9E9),
        shape = RoundedCornerShape(19.dp),
        modifier = Modifier.fillMaxWidth().testTag("collection_card_rabbanas")
    ) {
        Box(contentAlignment = Alignment.CenterEnd) {
            Box(Modifier.width(108.dp), contentAlignment = Alignment.Center) {
                Canvas(Modifier.matchParentSize()) {
                    val r = 83.dp.toPx() / 100f
                    val petal = Path().apply {
                        moveTo(center.x, center.y - 42*r)
                        lineTo(center.x + 18*r, center.y - 64*r)
                        lineTo(center.x, center.y - 96*r)
                        lineTo(center.x - 18*r, center.y - 64*r)
                        close()
                    }
                    repeat(16) { i ->
                        rotate(i * 22.5f) { drawPath(petal, gold.copy(alpha = .55f), style = Stroke(.7.dp.toPx())) }
                    }
                }
                Text("رَبَّنَا", fontFamily = AmiriFontFamily, fontSize = 34.sp, lineHeight = 52.sp, color = gold)
            }
            Column(Modifier.fillMaxWidth().padding(start = 18.dp, end = 102.dp, top = 20.dp, bottom = 20.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("FROM THE QUR’AN", color = gold, style = MaterialTheme.typography.labelSmall,
                    letterSpacing = 1.4.sp)
                Text("$count Rabbana Duas", style = MaterialTheme.typography.headlineSmall)
                Row(Modifier.padding(top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(if (completedCount > 0) "$completedCount of $count read" else "Explore collection",
                        style = MaterialTheme.typography.labelMedium)
                    Spacer(Modifier.width(8.dp))
                    Icon(Icons.AutoMirrored.Rounded.ArrowForward, null, Modifier.size(17.dp))
                }
            }
        }
    }
}

@Composable
private fun CollectionGridCard(
    spec: CollectionCardSpec,
    modifier: Modifier = Modifier,
    tall: Boolean = false,
    wide: Boolean = false
) {
    val colors = MaterialTheme.colorScheme
    val minHeight = when {
        tall -> 178.dp // matches two regular tiles + spacing (84 + 10 + 84)
        wide -> 92.dp
        else -> 84.dp
    }
    val iconBoxSize = if (tall || wide) 48.dp else 36.dp
    val iconSize = if (tall || wide) 24.dp else 20.dp
    val subtitle = when {
        spec.completed > 0 -> "${spec.completed} of ${spec.count} read"
        spec.count == 1 -> "1 dua"
        else -> "${spec.count} duas"
    }
    Surface(
        onClick = spec.onClick,
        shape = RoundedCornerShape(16.dp),
        color = colors.surface,
        border = BorderStroke(1.dp, colors.outlineVariant),
        modifier = modifier.heightIn(min = minHeight).testTag("collection_card_${spec.key}")
    ) {
        if (tall) {
            Column(Modifier.padding(14.dp)) {
                Box(Modifier.size(iconBoxSize).background(spec.accent.copy(alpha = .11f), RoundedCornerShape(12.dp)),
                    contentAlignment = Alignment.Center) {
                    Icon(spec.icon, null, tint = spec.accent, modifier = Modifier.size(iconSize))
                }
                Spacer(Modifier.height(16.dp))
                Text(spec.title, style = MaterialTheme.typography.titleMedium)
                Text(subtitle, style = MaterialTheme.typography.bodySmall,
                    color = colors.onSurfaceVariant, modifier = Modifier.padding(top = 3.dp))
            }
        } else {
            Row(Modifier.padding(horizontal = if (wide) 16.dp else 10.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(if (wide) 12.dp else 9.dp)) {
                Box(Modifier.size(iconBoxSize).background(spec.accent.copy(alpha = .11f), RoundedCornerShape(12.dp)),
                    contentAlignment = Alignment.Center) {
                    Icon(spec.icon, null, tint = spec.accent, modifier = Modifier.size(iconSize))
                }
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text(spec.title,
                        style = if (wide) MaterialTheme.typography.titleMedium else MaterialTheme.typography.titleSmall)
                    Text(subtitle, style = MaterialTheme.typography.bodySmall, color = colors.onSurfaceVariant)
                }
                if (wide) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowForward, null,
                        tint = colors.onSurfaceVariant, modifier = Modifier.size(18.dp))
                }
            }
        }
    }
}

@Composable
private fun LibraryCollectionDetailView(
    collection: LibraryCollection,
    duas: List<DuaEntity>,
    preferences: UserPreferences,
    onBack: () -> Unit,
    onStartReading: () -> Unit,
    onCardClick: (DuaEntity) -> Unit,
    onIncrement: (DuaEntity) -> Unit,
    onReset: (DuaEntity) -> Unit,
    onToggleFavorite: (DuaEntity) -> Unit,
    onAddDua: () -> Unit
) {
    val colors = MaterialTheme.colorScheme
    val completed = remember(duas) { duas.count { it.isCompleted } }

    LazyColumn(
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 2.dp, bottom = 28.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier
            .fillMaxSize()
            .testTag("collection_detail_list")
    ) {
        item(key = "collection_header") {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 4.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .clickable(onClick = onBack)
                        .heightIn(min = 48.dp)
                        .padding(end = 10.dp)
                        .testTag("collection_back_btn")
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                        contentDescription = "Back to library",
                        tint = colors.primary,
                        modifier = Modifier.size(20.dp)
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = "Collections",
                        style = MaterialTheme.typography.labelLarge,
                        color = colors.primary
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f).padding(end = 12.dp)) {
                        Text(
                            text = collection.title,
                            style = MaterialTheme.typography.headlineSmall,
                            color = colors.onBackground
                        )
                        Text(
                            text = if (duas.isEmpty()) "0 duas" else "$completed of ${duas.size} read today",
                            style = MaterialTheme.typography.bodySmall,
                            color = colors.onSurfaceVariant
                        )
                    }
                    if (duas.isNotEmpty()) {
                        Button(
                            onClick = onStartReading,
                            shape = CircleShape,
                            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = colors.primary,
                                contentColor = colors.onPrimary
                            ),
                            modifier = Modifier
                                .heightIn(min = 48.dp)
                                .testTag("collection_read_all_btn")
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.PlayArrow,
                                contentDescription = null,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(Modifier.width(4.dp))
                            Text("Read", style = MaterialTheme.typography.labelLarge)
                        }
                    }
                }
            }
        }

        if (duas.isEmpty()) {
            item(key = "collection_empty") {
                LibraryEmptyState(
                    icon = if (collection == LibraryCollection.FAVORITES) {
                        Icons.Outlined.FavoriteBorder
                    } else {
                        Icons.Outlined.AutoStories
                    },
                    title = if (collection == LibraryCollection.FAVORITES) {
                        "No favorites saved yet"
                    } else {
                        "No duas in this collection"
                    },
                    subtitle = if (collection == LibraryCollection.FAVORITES) {
                        "Tap the heart icon on any dua to keep it close here."
                    } else {
                        "Add your own remembrance to store it offline on this device."
                    },
                    actionLabel = if (collection == LibraryCollection.FAVORITES) null else "Add Dua",
                    onAction = onAddDua
                )
            }
        } else {
            itemsIndexed(duas, key = { _, dua -> dua.id }) { index, dua ->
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
        }
    }
}

@Composable
private fun LibrarySearchResultsView(
    query: String,
    results: List<DuaEntity>,
    preferences: UserPreferences,
    onCardClick: (DuaEntity) -> Unit,
    onIncrement: (DuaEntity) -> Unit,
    onReset: (DuaEntity) -> Unit,
    onToggleFavorite: (DuaEntity) -> Unit,
    onClearSearch: () -> Unit
) {
    val colors = MaterialTheme.colorScheme
    LazyColumn(
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 28.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier
            .fillMaxSize()
            .testTag("library_search_results")
    ) {
        item(key = "search_count") {
            Text(
                text = "${results.size} result${if (results.size == 1) "" else "s"} for \"${query.trim()}\"",
                style = MaterialTheme.typography.labelMedium,
                color = colors.onSurfaceVariant,
                modifier = Modifier.padding(horizontal = 4.dp, vertical = 2.dp)
            )
        }
        if (results.isEmpty()) {
            item(key = "search_empty") {
                LibraryEmptyState(
                    icon = Icons.Outlined.Search,
                    title = "No matching duas",
                    subtitle = "Try searching by title, theme, Arabic phrase, or Surah reference.",
                    actionLabel = "Clear search",
                    onAction = onClearSearch
                )
            }
        } else {
            itemsIndexed(results, key = { _, dua -> dua.id }) { index, dua ->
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
        }
    }
}

@Composable
private fun LibraryEmptyState(
    icon: ImageVector,
    title: String,
    subtitle: String,
    actionLabel: String?,
    onAction: () -> Unit
) {
    val colors = MaterialTheme.colorScheme
    Surface(
        shape = RoundedCornerShape(20.dp),
        color = colors.surfaceContainerLow,
        border = BorderStroke(1.dp, colors.outlineVariant),
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 12.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 24.dp, vertical = 32.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(52.dp)
                    .clip(CircleShape)
                    .background(colors.primaryContainer.copy(alpha = 0.7f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = colors.primary,
                    modifier = Modifier.size(24.dp)
                )
            }
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium,
                color = colors.onSurface,
                textAlign = TextAlign.Center
            )
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = colors.onSurfaceVariant,
                textAlign = TextAlign.Center
            )
            if (actionLabel != null) {
                Spacer(Modifier.height(4.dp))
                OutlinedButton(
                    onClick = onAction,
                    shape = CircleShape,
                    modifier = Modifier.heightIn(min = 48.dp)
                ) {
                    Text(actionLabel)
                }
            }
        }
    }
}
