package com.example.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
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
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoStories
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.NotificationsActive
import androidx.compose.material.icons.outlined.RadioButtonUnchecked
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
        DuaCategory.RABBANA -> Triple(
            MaterialTheme.colorScheme.secondary,
            MaterialTheme.colorScheme.secondaryContainer,
            MaterialTheme.colorScheme.onSecondaryContainer
        )
    }
}

@Composable
fun RemembranceHeroBanner(
    isMorning: Boolean,
    title: String,
    completedCount: Int,
    totalCount: Int,
    reminderEnabled: Boolean,
    reminderHour: Int,
    reminderMinute: Int,
    onReminderClick: () -> Unit,
    action: (@Composable () -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val ext = AdhkaarTheme.extendedColors
    val background = if (isMorning) ext.morningContainer else ext.eveningContainer
    val ink = if (isMorning) ext.morningOnContainer else ext.eveningOnContainer
    val accent = if (isMorning) ext.morningAccent else ext.eveningAccent
    val progress by animateFloatAsState(
        targetValue = completedCount.toFloat() / totalCount.coerceAtLeast(1),
        animationSpec = spring(stiffness = Spring.StiffnessLow),
        label = "banner_progress"
    )
    Box(modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(background)) {
        Image(
            painter = painterResource(if (isMorning) R.drawable.img_morning_banner else R.drawable.img_evening_banner),
            contentDescription = null,
            alignment = Alignment.CenterEnd,
            contentScale = ContentScale.FillHeight,
            alpha = if (ext.isDark) 0.55f else 1f,
            modifier = Modifier.matchParentSize()
        )
        Box(Modifier.matchParentSize().background(Brush.horizontalGradient(
            0.4f to background, 0.73f to background.copy(alpha = 0f)
        )))
        Column(Modifier.fillMaxWidth().padding(start = 18.dp, top = 4.dp, bottom = 18.dp)) {
            Row(
                modifier = Modifier
                    .testTag(if (isMorning) "morning_reminder_chip" else "evening_reminder_chip")
                    .clickable(onClick = onReminderClick)
                    .heightIn(min = 48.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Icon(
                    if (reminderEnabled) Icons.Outlined.NotificationsActive else Icons.Rounded.Schedule,
                    contentDescription = null, tint = ink, modifier = Modifier.size(16.dp)
                )
                Text(
                    if (reminderEnabled) formatReminderTime(reminderHour, reminderMinute) else "Reminder off",
                    style = MaterialTheme.typography.labelMedium, color = ink
                )
            }
            Text(title, style = MaterialTheme.typography.headlineMedium, color = ink,
                modifier = Modifier.fillMaxWidth(0.72f))
            Row(
                modifier = Modifier.padding(top = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                LinearProgressIndicator(
                    progress = { progress },
                    modifier = Modifier.fillMaxWidth(0.28f).height(4.dp).clip(CircleShape),
                    color = accent,
                    trackColor = ink.copy(alpha = 0.16f),
                    strokeCap = StrokeCap.Round
                )
                Text("$completedCount of $totalCount read", style = MaterialTheme.typography.labelMedium, color = ink)
            }
            if (action != null) {
                Spacer(Modifier.height(14.dp))
                action()
            }
        }
    }
}

// Only shorten known titles when the surrounding section already names the occasion.
private fun DuaEntity.listTitle(): String {
    val prefix = when (subTag) {
        "Waking Up" -> "Upon Waking Up ("
        "Leaving Home" -> "When Leaving the House ("
        else -> return title
    }
    return if (title.startsWith(prefix) && title.endsWith(")")) {
        title.removePrefix(prefix).removeSuffix(")").ifBlank { title }
    } else title
}

@Composable
fun DuaCard(
    dua: DuaEntity,
    number: Int,
    grouped: Boolean,
    arabicScale: Float,
    hapticsEnabled: Boolean,
    onCardClick: () -> Unit,
    onIncrement: () -> Unit,
    onReset: () -> Unit,
    onToggleFavorite: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = MaterialTheme.colorScheme
    val haptics = LocalHapticFeedback.current
    val complete = dua.isCompleted
    val source = dua.virtueOrSource.substringBefore(" — ").substringBefore(", ")
        .ifBlank { dua.subTag.ifBlank { dua.category.displayName } }

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .animateContentSize(spring(stiffness = Spring.StiffnessMediumLow))
            .testTag("dua_card_${dua.id}"),
        shape = RoundedCornerShape(15.dp),
        color = if (complete) colors.primaryContainer.copy(alpha = 0.35f) else colors.surface,
        border = BorderStroke(1.dp, if (complete) colors.primaryContainer else colors.outlineVariant),
        onClick = onCardClick
    ) {
        Column(Modifier.padding(start = 16.dp, end = 4.dp, top = 3.dp, bottom = 2.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    number.toString().padStart(2, '0'),
                    style = MaterialTheme.typography.titleLarge.copy(fontSize = 15.sp),
                    color = if (complete) colors.primary else colors.secondary
                )
                Text(
                    if (grouped) dua.listTitle() else dua.title,
                    style = MaterialTheme.typography.titleMedium,
                    color = colors.onSurface,
                    modifier = Modifier.weight(1f).padding(start = 10.dp, top = 8.dp, bottom = 8.dp)
                )
                IconButton(onClick = onToggleFavorite, modifier = Modifier.testTag("favorite_btn_${dua.id}")) {
                    Icon(
                        if (dua.isFavorite) Icons.Rounded.Favorite else Icons.Outlined.FavoriteBorder,
                        contentDescription = stringResource(R.string.cd_favorite),
                        tint = if (dua.isFavorite) colors.primary else colors.onSurfaceVariant.copy(alpha = 0.78f),
                        modifier = Modifier.size(19.dp)
                    )
                }
            }
            if (dua.arabicText.isNotBlank()) {
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                    Text(
                        dua.arabicText,
                        fontFamily = AmiriFontFamily,
                        fontSize = (22f * arabicScale).sp,
                        lineHeight = (38f * arabicScale).sp,
                        textAlign = TextAlign.Right,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                        color = colors.onPrimaryContainer,
                        modifier = Modifier.fillMaxWidth().padding(start = 12.dp, bottom = 2.dp)
                    )
                }
            }
            Row(
                modifier = Modifier.fillMaxWidth().padding(end = 12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(Icons.Outlined.AutoStories, contentDescription = null,
                    tint = colors.onSurfaceVariant, modifier = Modifier.size(15.dp))
                Text(
                    if (dua.isTemplateSlot) "Preview" else source,
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f).padding(horizontal = 7.dp)
                )
                if (dua.currentCount > 0 && !complete) {
                    IconButton(onClick = onReset, modifier = Modifier.testTag("reset_btn_${dua.id}")) {
                        Icon(Icons.Rounded.Refresh, stringResource(R.string.cd_reset_count),
                            tint = colors.primary, modifier = Modifier.size(18.dp))
                    }
                }
                Row(
                    modifier = Modifier
                        .testTag(if (complete) "reset_btn_${dua.id}" else "counter_btn_${dua.id}")
                        .clickable(
                            onClickLabel = if (complete) stringResource(R.string.cd_reset_count) else "Count recitation"
                        ) {
                            if (hapticsEnabled) haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                            if (complete) onReset() else onIncrement()
                        }
                        .heightIn(min = 48.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        if (complete) Icons.Rounded.Check else Icons.Outlined.RadioButtonUnchecked,
                        contentDescription = null, tint = colors.primary, modifier = Modifier.size(18.dp)
                    )
                    Text(
                        when {
                            complete -> "Read"
                            dua.targetCount <= 1 -> "Mark read"
                            else -> "${dua.currentCount} / ${dua.targetCount}"
                        },
                        style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.SemiBold),
                        color = colors.primary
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
