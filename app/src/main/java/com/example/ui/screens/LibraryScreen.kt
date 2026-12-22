package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.material3.LinearProgressIndicator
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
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
    val subtitle: String,
    val count: Int,
    val completed: Int,
    val containerColor: Color,
    val badgeBg: Color,
    val accentColor: Color,
    val iconRes: Int? = null,
    val iconVector: ImageVector? = null,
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
                        onSelectCollection = onSelectCollection,
                        onAddDua = { onAddDua(DuaCategory.GENERAL) }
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
    onSelectCollection: (LibraryCollection) -> Unit,
    onAddDua: () -> Unit
) {
    val colors = MaterialTheme.colorScheme
    val ext = AdhkaarTheme.extendedColors

    val rabbanaDuas = remember(allDuas) { allDuas.filter { LibraryCollection.RABBANAS.matches(it) } }
    val rabbanaCompleted = remember(rabbanaDuas) { rabbanaDuas.count { it.isCompleted } }

    val cardSpecs = remember(allDuas, morningDuas, eveningDuas, colors, ext) {
        fun spec(
            collection: LibraryCollection,
            icon: ImageVector,
            container: Color,
            badgeBg: Color,
            accent: Color
        ): CollectionCardSpec {
            val matched = allDuas.filter { collection.matches(it) }
            return CollectionCardSpec(
                key = collection.name.lowercase(),
                title = collection.title,
                subtitle = collection.subtitle,
                count = matched.size,
                completed = matched.count { it.isCompleted },
                containerColor = container,
                badgeBg = badgeBg,
                accentColor = accent,
                iconVector = icon,
                onClick = { onSelectCollection(collection) }
            )
        }

        listOf(
            CollectionCardSpec(
                key = "morning",
                title = "Morning",
                subtitle = "Dawn remembrances",
                count = morningDuas.size,
                completed = morningDuas.count { it.isCompleted },
                containerColor = ext.morningContainer,
                badgeBg = colors.surface.copy(alpha = 0.85f),
                accentColor = ext.morningAccent,
                iconRes = R.drawable.img_morning_icon,
                onClick = onOpenMorning
            ),
            CollectionCardSpec(
                key = "evening",
                title = "Evening",
                subtitle = "Dusk remembrances",
                count = eveningDuas.size,
                completed = eveningDuas.count { it.isCompleted },
                containerColor = ext.eveningContainer,
                badgeBg = colors.surface.copy(alpha = 0.85f),
                accentColor = ext.eveningAccent,
                iconRes = R.drawable.img_evening_icon,
                onClick = onOpenEvening
            ),
            spec(
                LibraryCollection.NIGHT_SLEEP,
                Icons.Outlined.NightlightRound,
                colors.tertiaryContainer.copy(alpha = if (ext.isDark) 0.55f else 0.72f),
                colors.surface.copy(alpha = if (ext.isDark) 0.45f else 0.82f),
                colors.tertiary
            ),
            spec(
                LibraryCollection.DAILY,
                Icons.Outlined.WbTwilight,
                colors.primaryContainer.copy(alpha = if (ext.isDark) 0.48f else 0.65f),
                colors.surface.copy(alpha = if (ext.isDark) 0.45f else 0.82f),
                colors.primary
            ),
            spec(
                LibraryCollection.HOME,
                Icons.Outlined.Home,
                colors.secondaryContainer.copy(alpha = if (ext.isDark) 0.48f else 0.68f),
                colors.surface.copy(alpha = if (ext.isDark) 0.45f else 0.82f),
                colors.secondary
            ),
            spec(
                LibraryCollection.PROTECTION,
                Icons.Outlined.Shield,
                colors.surface,
                colors.primaryContainer.copy(alpha = 0.75f),
                colors.primary
            ),
            spec(
                LibraryCollection.CLOTHING,
                Icons.Outlined.Checkroom,
                colors.surface,
                ext.morningContainer,
                ext.morningAccent
            ),
            spec(
                LibraryCollection.PRAISE,
                Icons.Outlined.AutoAwesome,
                colors.surface,
                ext.eveningContainer,
                ext.eveningAccent
            ),
            spec(
                LibraryCollection.FAVORITES,
                Icons.Outlined.FavoriteBorder,
                colors.surface,
                colors.secondaryContainer,
                colors.secondary
            ),
            spec(
                LibraryCollection.ALL,
                Icons.AutoMirrored.Outlined.MenuBook,
                colors.surfaceContainerLow,
                colors.surface,
                colors.primary
            )
        )
    }

    val rows = remember(cardSpecs) { cardSpecs.chunked(2) }

    LazyColumn(
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 28.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        modifier = Modifier
            .fillMaxSize()
            .testTag("library_hub_grid")
    ) {
        item(key = "hub_header") {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 2.dp, vertical = 2.dp),
                verticalAlignment = Alignment.Bottom,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(
                        text = "Collections",
                        style = MaterialTheme.typography.titleLarge,
                        color = colors.onBackground
                    )
                    Text(
                        text = "${allDuas.size} authentic duas cached offline",
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.onSurfaceVariant
                    )
                }
                OutlinedButton(
                    onClick = onAddDua,
                    shape = CircleShape,
                    border = BorderStroke(1.dp, colors.outlineVariant),
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 0.dp),
                    modifier = Modifier
                        .heightIn(min = 48.dp)
                        .testTag("library_add_dua_btn")
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Add,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(Modifier.width(4.dp))
                    Text("Add Dua", style = MaterialTheme.typography.labelMedium)
                }
            }
        }

        item(key = "featured_rabbana") {
            FeaturedRabbanaCard(
                count = rabbanaDuas.size,
                completedCount = rabbanaCompleted,
                onClick = { onSelectCollection(LibraryCollection.RABBANAS) }
            )
        }

        itemsIndexed(rows, key = { idx, _ -> "row_$idx" }) { _, pair ->
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                CollectionGridCard(
                    spec = pair[0],
                    modifier = Modifier.weight(1f)
                )
                if (pair.size > 1) {
                    CollectionGridCard(
                        spec = pair[1],
                        modifier = Modifier.weight(1f)
                    )
                } else {
                    Spacer(modifier = Modifier.weight(1f))
                }
            }
        }
    }
}

@Composable
private fun FeaturedRabbanaCard(
    count: Int,
    completedCount: Int,
    onClick: () -> Unit
) {
    val colors = MaterialTheme.colorScheme
    val ext = AdhkaarTheme.extendedColors
    val progress by animateFloatAsState(
        targetValue = completedCount.toFloat() / count.coerceAtLeast(1),
        animationSpec = spring(stiffness = Spring.StiffnessLow),
        label = "rabbana_progress"
    )
    val bgStart = colors.secondaryContainer
    val bgEnd = if (ext.isDark) colors.surfaceContainerHigh else colors.surface
    val ink = colors.onSecondaryContainer

    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(20.dp),
        color = bgStart,
        border = BorderStroke(1.dp, colors.secondary.copy(alpha = 0.22f)),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("collection_card_rabbanas")
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    Brush.horizontalGradient(
                        0f to bgStart,
                        0.7f to bgStart.copy(alpha = 0.9f),
                        1f to bgEnd
                    )
                )
        ) {
            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                Text(
                    text = "رَبَّنَا",
                    fontFamily = AmiriFontFamily,
                    fontSize = 68.sp,
                    color = colors.secondary.copy(alpha = if (ext.isDark) 0.22f else 0.16f),
                    maxLines = 1,
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(end = 18.dp, bottom = 6.dp)
                )
            }
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 18.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Surface(
                    shape = CircleShape,
                    color = colors.surface.copy(alpha = if (ext.isDark) 0.35f else 0.72f)
                ) {
                    Text(
                        text = "QUR'ANIC SUPPLICATIONS",
                        style = MaterialTheme.typography.labelSmall.copy(
                            letterSpacing = 0.9.sp,
                            fontWeight = FontWeight.SemiBold
                        ),
                        color = colors.secondary,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                    )
                }
                Text(
                    text = "40 Rabbana Duas",
                    style = MaterialTheme.typography.headlineSmall,
                    color = ink
                )
                Text(
                    text = "Timeless prayers from the Qur'an beginning with Our Lord",
                    style = MaterialTheme.typography.bodySmall,
                    color = ink.copy(alpha = 0.8f),
                    modifier = Modifier.fillMaxWidth(0.74f)
                )
                Spacer(Modifier.height(4.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        LinearProgressIndicator(
                            progress = { progress },
                            modifier = Modifier
                                .width(84.dp)
                                .height(4.dp)
                                .clip(CircleShape),
                            color = colors.secondary,
                            trackColor = ink.copy(alpha = 0.16f),
                            strokeCap = StrokeCap.Round
                        )
                        Text(
                            text = if (completedCount > 0) "$completedCount of $count read" else "$count duas",
                            style = MaterialTheme.typography.labelMedium,
                            color = ink
                        )
                    }
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(
                            text = "Open",
                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.SemiBold),
                            color = colors.secondary
                        )
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                            contentDescription = null,
                            tint = colors.secondary,
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun CollectionGridCard(
    spec: CollectionCardSpec,
    modifier: Modifier = Modifier
) {
    val colors = MaterialTheme.colorScheme
    Surface(
        onClick = spec.onClick,
        shape = RoundedCornerShape(18.dp),
        color = spec.containerColor,
        border = BorderStroke(1.dp, colors.outlineVariant.copy(alpha = 0.7f)),
        modifier = modifier
            .heightIn(min = 132.dp)
            .testTag("collection_card_${spec.key}")
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top
            ) {
                if (spec.iconRes != null) {
                    Image(
                        painter = painterResource(spec.iconRes),
                        contentDescription = spec.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(44.dp)
                            .clip(RoundedCornerShape(13.dp))
                    )
                } else {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(RoundedCornerShape(13.dp))
                            .background(spec.badgeBg),
                        contentAlignment = Alignment.Center
                    ) {
                        spec.iconVector?.let { icon ->
                            Icon(
                                imageVector = icon,
                                contentDescription = null,
                                tint = spec.accentColor,
                                modifier = Modifier.size(22.dp)
                            )
                        }
                    }
                }
                Text(
                    text = "${spec.count}",
                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.SemiBold),
                    color = spec.accentColor
                )
            }
            Spacer(Modifier.height(14.dp))
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    text = spec.title,
                    style = MaterialTheme.typography.titleMedium,
                    color = colors.onSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = if (spec.completed > 0) "${spec.completed} of ${spec.count} read" else spec.subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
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
