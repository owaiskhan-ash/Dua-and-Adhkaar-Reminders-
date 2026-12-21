package com.example.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.NotificationsActive
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.DuaCategory
import com.example.data.DuaEntity
import com.example.ui.theme.AdhkaarTheme
import com.example.ui.theme.AmiriFontFamily
import java.util.Locale

fun formatReminderTime(hour: Int, minute: Int): String {
    val amPm = if (hour < 12) "AM" else "PM"
    val displayHour = when {
        hour == 0 -> 12
        hour > 12 -> hour - 12
        else -> hour
    }
    return String.format(Locale.US, "%d:%02d %s", displayHour, minute, amPm)
}

@Composable
fun CategoryAccentColors(category: DuaCategory): Triple<Color, Color, Color> {
    val ext = AdhkaarTheme.extendedColors
    return when (category) {
        DuaCategory.MORNING -> Triple(ext.morningAccent, ext.morningContainer, ext.morningOnContainer)
        DuaCategory.EVENING -> Triple(ext.eveningAccent, ext.eveningContainer, ext.eveningOnContainer)
        DuaCategory.GENERAL -> Triple(
            MaterialTheme.colorScheme.primary,
            MaterialTheme.colorScheme.primaryContainer,
            MaterialTheme.colorScheme.onPrimaryContainer
        )
    }
}

@Composable
fun RemembranceHeroBanner(
    isMorning: Boolean,
    title: String,
    subtitle: String,
    completedCount: Int,
    totalCount: Int,
    reminderEnabled: Boolean,
    reminderHour: Int,
    reminderMinute: Int,
    onReminderClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val ext = AdhkaarTheme.extendedColors
    val accent = if (isMorning) ext.morningAccent else ext.eveningAccent
    val border = if (isMorning) ext.morningBorder else ext.eveningBorder
    val bannerRes = if (isMorning) R.drawable.img_morning_banner else R.drawable.img_evening_banner
    val emblemRes = if (isMorning) R.drawable.img_morning_icon else R.drawable.img_evening_icon
    val bannerCd = stringResource(if (isMorning) R.string.cd_morning_banner else R.string.cd_evening_banner)
    val emblemCd = stringResource(if (isMorning) R.string.cd_morning_emblem else R.string.cd_evening_emblem)

    val progress = if (totalCount > 0) completedCount.toFloat() / totalCount.toFloat() else 0f
    val animatedProgress by animateFloatAsState(
        targetValue = progress,
        animationSpec = spring(stiffness = Spring.StiffnessLow),
        label = "banner_progress"
    )

    val scrimStart = when {
        ext.isDark && isMorning -> Color(0xEC241E16)
        ext.isDark && !isMorning -> Color(0xED171F2E)
        isMorning -> Color(0xF5FCF8F1)
        else -> Color(0xF0EDF2F8)
    }
    val scrimMid = when {
        ext.isDark && isMorning -> Color(0xC9241E16)
        ext.isDark && !isMorning -> Color(0xC2171F2E)
        isMorning -> Color(0xCCFCF8F1)
        else -> Color(0xC4EDF2F8)
    }
    val scrimEnd = when {
        ext.isDark -> Color(0x66121715)
        isMorning -> Color(0x14FCF8F1)
        else -> Color(0x28283B58)
    }

    val titleColor = if (ext.isDark) {
        MaterialTheme.colorScheme.onSurface
    } else if (isMorning) {
        ext.morningOnContainer
    } else {
        ext.eveningOnContainer
    }

    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(26.dp),
        border = BorderStroke(1.dp, border),
        tonalElevation = 1.dp,
        shadowElevation = 0.dp
    ) {
        Box(modifier = Modifier.fillMaxWidth().height(196.dp)) {
            Image(
                painter = painterResource(id = bannerRes),
                contentDescription = bannerCd,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.horizontalGradient(
                            0.0f to scrimStart,
                            0.55f to scrimMid,
                            1.0f to scrimEnd
                        )
                    )
            )
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 20.dp, vertical = 18.dp),
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.dp, border.copy(alpha = 0.8f)),
                        shadowElevation = 0.dp
                    ) {
                        Image(
                            painter = painterResource(id = emblemRes),
                            contentDescription = emblemCd,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.size(44.dp)
                        )
                    }

                    Surface(
                        onClick = onReminderClick,
                        shape = RoundedCornerShape(50),
                        color = MaterialTheme.colorScheme.surface.copy(alpha = if (ext.isDark) 0.72f else 0.86f),
                        border = BorderStroke(1.dp, border.copy(alpha = 0.75f)),
                        modifier = Modifier.testTag(
                            if (isMorning) "morning_reminder_chip" else "evening_reminder_chip"
                        )
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Icon(
                                imageVector = if (reminderEnabled) {
                                    Icons.Outlined.NotificationsActive
                                } else {
                                    Icons.Rounded.Schedule
                                },
                                contentDescription = null,
                                tint = accent,
                                modifier = Modifier.size(15.dp)
                            )
                            Text(
                                text = if (reminderEnabled) {
                                    formatReminderTime(reminderHour, reminderMinute)
                                } else {
                                    "Reminder off"
                                },
                                style = MaterialTheme.typography.labelMedium,
                                color = titleColor
                            )
                        }
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        text = title,
                        style = MaterialTheme.typography.headlineMedium,
                        color = titleColor
                    )
                    Text(
                        text = subtitle,
                        style = MaterialTheme.typography.bodyMedium,
                        color = titleColor.copy(alpha = 0.78f),
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.fillMaxWidth(0.76f)
                    )
                }

                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(0.76f),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = if (totalCount == 0) {
                                "No duas cached yet"
                            } else {
                                "$completedCount of $totalCount completed"
                            },
                            style = MaterialTheme.typography.labelMedium,
                            color = titleColor.copy(alpha = 0.85f)
                        )
                        if (totalCount > 0) {
                            Text(
                                text = "${(progress * 100).toInt()}%",
                                style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.SemiBold),
                                color = accent
                            )
                        }
                    }
                    LinearProgressIndicator(
                        progress = { animatedProgress },
                        modifier = Modifier
                            .fillMaxWidth(0.76f)
                            .height(6.dp)
                            .clip(RoundedCornerShape(50)),
                        color = accent,
                        trackColor = titleColor.copy(alpha = 0.14f),
                        strokeCap = StrokeCap.Round
                    )
                }
            }
        }
    }
}

@Composable
fun DuaCard(
    dua: DuaEntity,
    arabicScale: Float,
    showTransliteration: Boolean,
    showTranslation: Boolean,
    hapticsEnabled: Boolean,
    onCardClick: () -> Unit,
    onIncrement: () -> Unit,
    onReset: () -> Unit,
    onToggleFavorite: () -> Unit,
    modifier: Modifier = Modifier
) {
    val (accent, badgeBg, badgeFg) = CategoryAccentColors(dua.category)
    val ext = AdhkaarTheme.extendedColors
    val haptics = LocalHapticFeedback.current

    val cardBorder = if (dua.isCompleted) {
        accent.copy(alpha = 0.55f)
    } else {
        ext.cardBorder
    }

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .testTag("dua_card_${dua.id}"),
        shape = RoundedCornerShape(22.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, cardBorder),
        tonalElevation = if (ext.isDark) 1.dp else 0.dp,
        shadowElevation = if (ext.isDark) 0.dp else 1.dp,
        onClick = onCardClick
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 18.dp, end = 12.dp, top = 12.dp, bottom = 14.dp)
        ) {
            // Top tag + favorite row
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = badgeBg
                    ) {
                        Text(
                            text = dua.subTag,
                            style = MaterialTheme.typography.labelSmall,
                            color = badgeFg,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    if (dua.isTemplateSlot) {
                        Surface(
                            shape = RoundedCornerShape(50),
                            color = MaterialTheme.colorScheme.surfaceVariant
                        ) {
                            Text(
                                text = "Preview",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp)
                            )
                        }
                    }
                }

                IconButton(
                    onClick = onToggleFavorite,
                    modifier = Modifier.testTag("favorite_btn_${dua.id}")
                ) {
                    Icon(
                        imageVector = if (dua.isFavorite) {
                            Icons.Rounded.Favorite
                        } else {
                            Icons.Outlined.FavoriteBorder
                        },
                        contentDescription = stringResource(R.string.cd_favorite),
                        tint = if (dua.isFavorite) accent else MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.7f),
                        modifier = Modifier.size(21.dp)
                    )
                }
            }

            // Title
            Text(
                text = dua.title,
                style = MaterialTheme.typography.titleLarge,
                color = MaterialTheme.colorScheme.onSurface,
                modifier = Modifier.padding(end = 6.dp)
            )

            // Arabic text block
            if (dua.arabicText.isNotBlank()) {
                Spacer(modifier = Modifier.height(12.dp))
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = ext.subtleSurface,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(end = 6.dp)
                ) {
                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                        Text(
                            text = dua.arabicText,
                            fontFamily = AmiriFontFamily,
                            fontSize = (23f * arabicScale).sp,
                            lineHeight = (40f * arabicScale).sp,
                            textAlign = TextAlign.Center,
                            color = MaterialTheme.colorScheme.onSurface,
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 14.dp, vertical = 14.dp)
                        )
                    }
                }
            }

            // Transliteration
            if (showTransliteration && dua.transliteration.isNotBlank()) {
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = dua.transliteration,
                    style = MaterialTheme.typography.bodyMedium.copy(fontStyle = FontStyle.Italic),
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 4,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.padding(end = 6.dp)
                )
            }

            // Translation
            if (showTranslation && dua.translation.isNotBlank()) {
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = dua.translation,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.85f),
                    maxLines = 5,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.padding(end = 6.dp)
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Footer: Source + Tasbih Counter Ring
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = dua.virtueOrSource.ifBlank { dua.category.displayName },
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.85f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f).padding(end = 8.dp)
                )

                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (dua.currentCount > 0) {
                        IconButton(
                            onClick = onReset,
                            modifier = Modifier.testTag("reset_btn_${dua.id}")
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Refresh,
                                contentDescription = stringResource(R.string.cd_reset_count),
                                tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.7f),
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }

                    CounterRingButton(
                        current = dua.currentCount,
                        target = dua.targetCount,
                        accent = accent,
                        completedBg = badgeBg,
                        completedFg = badgeFg,
                        size = 50.dp,
                        onClick = {
                            if (hapticsEnabled) {
                                haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                            }
                            onIncrement()
                        },
                        testTag = "counter_btn_${dua.id}"
                    )
                }
            }
        }
    }
}

@Composable
fun CounterRingButton(
    current: Int,
    target: Int,
    accent: Color,
    completedBg: Color,
    completedFg: Color,
    size: Dp,
    onClick: () -> Unit,
    testTag: String,
    modifier: Modifier = Modifier
) {
    val safeTarget = target.coerceAtLeast(1)
    val isDone = current >= safeTarget
    val progress = (current.toFloat() / safeTarget.toFloat()).coerceIn(0f, 1f)

    val animatedProgress by animateFloatAsState(
        targetValue = progress,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessMediumLow
        ),
        label = "ring_progress"
    )
    val scale by animateFloatAsState(
        targetValue = if (isDone) 1.04f else 1f,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessMedium
        ),
        label = "ring_scale"
    )
    val centerColor by animateColorAsState(
        targetValue = if (isDone) completedBg else MaterialTheme.colorScheme.surface,
        label = "ring_center"
    )
    val trackColor = MaterialTheme.colorScheme.outlineVariant

    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .scale(scale)
            .size(size)
            .clip(CircleShape)
            .background(centerColor)
            .clickable(onClick = onClick)
            .testTag(testTag)
    ) {
        Canvas(modifier = Modifier.fillMaxSize().padding(3.dp)) {
            val stroke = Stroke(width = if (size > 64.dp) 6.dp.toPx() else 3.5.dp.toPx(), cap = StrokeCap.Round)
            drawArc(
                color = trackColor,
                startAngle = -90f,
                sweepAngle = 360f,
                useCenter = false,
                style = stroke
            )
            if (animatedProgress > 0f) {
                drawArc(
                    color = accent,
                    startAngle = -90f,
                    sweepAngle = 360f * animatedProgress,
                    useCenter = false,
                    style = stroke
                )
            }
        }
        if (isDone) {
            Icon(
                imageVector = Icons.Rounded.Check,
                contentDescription = "Completed",
                tint = completedFg,
                modifier = Modifier.size(if (size > 64.dp) 30.dp else 20.dp)
            )
        } else {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = "$current",
                    style = if (size > 64.dp) {
                        MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.SemiBold)
                    } else {
                        MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.SemiBold)
                    },
                    color = MaterialTheme.colorScheme.onSurface
                )
                if (size > 64.dp) {
                    Text(
                        text = "of $safeTarget",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}

@Composable
fun PreviewReadyNoticeCard(
    onAddDua: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.55f),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.18f))
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column(modifier = Modifier.weight(1f).padding(end = 10.dp)) {
                Text(
                    text = "Ready for your Duas",
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onPrimaryContainer
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "Showing calm preview slots cached on device. Tap + anytime to add your own.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.8f)
                )
            }
            Surface(
                onClick = onAddDua,
                shape = RoundedCornerShape(50),
                color = MaterialTheme.colorScheme.primary,
                modifier = Modifier.testTag("notice_add_dua_btn")
            ) {
                Text(
                    text = "Add",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onPrimary,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp)
                )
            }
        }
    }
}
