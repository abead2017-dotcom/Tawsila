package com.example.ui.components

import android.content.Intent
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.DirectionsCar
import androidx.compose.material.icons.rounded.Map
import androidx.compose.material.icons.rounded.MyLocation
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.net.toUri
import com.example.data.local.RideLocationEntity
import java.util.Locale

@Composable
fun TarhalAtlasMap(
    location: RideLocationEntity,
    origin: String,
    destination: String,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val primary = MaterialTheme.colorScheme.primary
    val secondary = MaterialTheme.colorScheme.secondary
    val mapBg = MaterialTheme.colorScheme.surfaceVariant
    val gridColor = MaterialTheme.colorScheme.outline.copy(alpha = 0.5f)
    val contourColor = primary.copy(alpha = 0.14f)

    val transition = rememberInfiniteTransition(label = "gps_pulse")
    val pulseRadius by transition.animateFloat(
        initialValue = 22f,
        targetValue = 54f,
        animationSpec = infiniteRepeatable(
            animation = tween(1400, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "pulse_radius"
    )
    val pulseAlpha by transition.animateFloat(
        initialValue = 0.42f,
        targetValue = 0f,
        animationSpec = infiniteRepeatable(
            animation = tween(1400, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "pulse_alpha"
    )

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(280.dp)
                .clip(RoundedCornerShape(24.dp))
                .background(mapBg)
        ) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val w = size.width
                val h = size.height

                // Atlas grid lines
                val stepX = w / 6f
                val stepY = h / 5f
                for (i in 1..5) {
                    drawLine(
                        color = gridColor,
                        start = Offset(stepX * i, 0f),
                        end = Offset(stepX * i, h),
                        strokeWidth = 1.5f
                    )
                }
                for (j in 1..4) {
                    drawLine(
                        color = gridColor,
                        start = Offset(0f, stepY * j),
                        end = Offset(w, stepY * j),
                        strokeWidth = 1.5f
                    )
                }

                // Subtle topographic curves
                val contourPath = Path().apply {
                    moveTo(0f, h * 0.72f)
                    cubicTo(w * 0.25f, h * 0.55f, w * 0.55f, h * 0.85f, w, h * 0.42f)
                }
                drawPath(
                    path = contourPath,
                    color = contourColor,
                    style = Stroke(width = 3f)
                )

                // Route curve connecting origin and destination
                val startPt = Offset(w * 0.2f, h * 0.72f)
                val endPt = Offset(w * 0.8f, h * 0.28f)
                val routePath = Path().apply {
                    moveTo(startPt.x, startPt.y)
                    cubicTo(w * 0.35f, h * 0.32f, w * 0.65f, h * 0.62f, endPt.x, endPt.y)
                }
                drawPath(
                    path = routePath,
                    color = primary.copy(alpha = 0.65f),
                    style = Stroke(
                        width = 6f,
                        cap = StrokeCap.Round,
                        pathEffect = PathEffect.dashPathEffect(floatArrayOf(16f, 12f))
                    )
                )

                // Origin and destination dots
                drawCircle(color = primary, radius = 12f, center = startPt)
                drawCircle(color = secondary, radius = 12f, center = endPt)

                // Live vehicle coordinate offset within central viewport
                val dx = (((location.longitude * 1000.0) % 1.0) - 0.5).toFloat() * (w * 0.16f)
                val dy = (((location.latitude * 1000.0) % 1.0) - 0.5).toFloat() * (h * 0.16f)
                val vehicleCenter = Offset(w * 0.5f + dx, h * 0.5f + dy)

                drawCircle(
                    color = primary.copy(alpha = pulseAlpha),
                    radius = pulseRadius,
                    center = vehicleCenter
                )
                drawCircle(
                    color = primary,
                    radius = 22f,
                    center = vehicleCenter
                )
            }

            // Live Vehicle Badge
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface.copy(alpha = 0.94f),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .padding(14.dp)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(28.dp)
                            .clip(CircleShape)
                            .background(MaterialTheme.colorScheme.primaryContainer),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.DirectionsCar,
                            contentDescription = "موقع المركبة",
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(17.dp)
                        )
                    }
                    Column {
                        Text(
                            text = "مركبة ترحال",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = String.format(
                                Locale.US,
                                "%.5f, %.5f",
                                location.latitude,
                                location.longitude
                            ),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }

            // Accuracy / Speed pill
            val metaParts = buildList {
                location.accuracy?.let { add("دقة ${it.toInt()} م") }
                location.speed?.takeIf { it > 0.5 }?.let { add("${(it * 3.6).toInt()} كم/س") }
            }
            if (metaParts.isNotEmpty()) {
                Surface(
                    shape = RoundedCornerShape(99.dp),
                    color = MaterialTheme.colorScheme.primaryContainer,
                    modifier = Modifier
                        .align(Alignment.BottomEnd)
                        .padding(14.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.MyLocation,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(14.dp)
                        )
                        Text(
                            text = metaParts.joinToString(" · "),
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onPrimaryContainer
                        )
                    }
                }
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "$origin ← $destination",
                style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.weight(1f)
            )
            OutlinedButton(
                onClick = {
                    val uri = "geo:${location.latitude},${location.longitude}?q=${location.latitude},${location.longitude}(مركبة ترحال)".toUri()
                    val intent = Intent(Intent.ACTION_VIEW, uri)
                    if (intent.resolveActivity(context.packageManager) != null) {
                        context.startActivity(intent)
                    }
                },
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.testTag("open_external_maps_button")
            ) {
                Icon(
                    imageVector = Icons.Rounded.Map,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp)
                )
                Text(
                    text = " فتح في الخرائط",
                    style = MaterialTheme.typography.labelMedium
                )
            }
        }
    }
}
