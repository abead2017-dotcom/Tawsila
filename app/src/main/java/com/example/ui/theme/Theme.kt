package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp

private val LightColors = lightColorScheme(
    primary = TarhalPetrol,
    onPrimary = TarhalWhite,
    primaryContainer = TarhalPaleGreen,
    onPrimaryContainer = TarhalPetrolDark,
    secondary = TarhalAmber,
    onSecondary = TarhalInk,
    secondaryContainer = TarhalPaleAmber,
    onSecondaryContainer = TarhalInk,
    background = TarhalCream,
    onBackground = TarhalInk,
    surface = TarhalCard,
    onSurface = TarhalInk,
    surfaceVariant = TarhalSoftTint,
    onSurfaceVariant = TarhalMuted,
    outline = TarhalLine,
    error = TarhalError,
    onError = TarhalWhite,
    errorContainer = TarhalErrorSurface,
    onErrorContainer = TarhalError
)

private val DarkColors = darkColorScheme(
    primary = TarhalPetrolLight,
    onPrimary = TarhalDarkBg,
    primaryContainer = TarhalPetrolDark,
    onPrimaryContainer = TarhalDarkInk,
    secondary = TarhalAmber,
    onSecondary = TarhalDarkBg,
    secondaryContainer = TarhalDarkCard,
    onSecondaryContainer = TarhalAmber,
    background = TarhalDarkBg,
    onBackground = TarhalDarkInk,
    surface = TarhalDarkSurface,
    onSurface = TarhalDarkInk,
    surfaceVariant = TarhalDarkCard,
    onSurfaceVariant = TarhalDarkMuted,
    outline = TarhalDarkLine,
    error = TarhalError,
    onError = TarhalWhite,
    errorContainer = TarhalErrorSurface,
    onErrorContainer = TarhalError
)

val TarhalShapes = Shapes(
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(18.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

@Composable
fun TarhalTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColors else LightColors
    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = TarhalTypography,
            shapes = TarhalShapes,
            content = content
        )
    }
}
