package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.Assignment
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DirectionsCar
import androidx.compose.material.icons.rounded.ErrorOutline
import androidx.compose.material.icons.rounded.GpsFixed
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material.icons.rounded.Route
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Update
import androidx.compose.material.icons.rounded.Verified
import androidx.compose.material.icons.rounded.WhereToVote
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.data.local.RideEntity
import com.example.data.local.UserEntity
import com.example.data.model.VehiclesCatalog
import com.example.ui.components.AuthGate
import com.example.ui.components.RouteLine
import com.example.ui.components.TarhalAtlasMap
import com.example.ui.components.TarhalPrimaryButton
import com.example.ui.components.TarhalScreenHeader
import com.example.ui.components.VehicleVisual
import com.example.ui.components.VehicleVisualSize
import com.example.ui.theme.TarhalTrackBg
import com.example.ui.viewmodel.TarhalViewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.text.DateFormat
import java.util.Date
import java.util.Locale

private fun rideStatusLabel(status: String): String = when (status) {
    RideEntity.STATUS_REQUESTED -> "بانتظار سائق"
    RideEntity.STATUS_ACCEPTED -> "قبل السائق الرحلة"
    RideEntity.STATUS_IN_PROGRESS -> "الرحلة جارية"
    RideEntity.STATUS_COMPLETED -> "اكتملت الرحلة"
    RideEntity.STATUS_CANCELLED -> "أُلغيت الرحلة"
    else -> "حالة الرحلة"
}

@Composable
fun TripRequestScreen(
    currentUser: UserEntity?,
    vehicleId: String,
    onBack: () -> Unit,
    onGoHome: () -> Unit,
    onOpenAuth: () -> Unit,
    onContinueToConfirm: (vehicleId: String, origin: String, destination: String) -> Unit,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        Box(modifier = Modifier.fillMaxSize().widthIn(max = 600.dp)) {
            AuthGate(
                currentUser = currentUser,
                title = "طلب رحلة",
                onBack = onBack,
                onOpenAuth = onOpenAuth
            ) {
                if (!VehiclesCatalog.isValidId(vehicleId)) {
                    Column(modifier = Modifier.fillMaxSize()) {
                        TarhalScreenHeader(title = "اختيار المركبة", eyebrow = "ترحال", onBack = onGoHome)
                        Column(
                            modifier = Modifier.fillMaxSize().padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Icon(Icons.Rounded.ErrorOutline, null, tint = MaterialTheme.colorScheme.error, modifier = Modifier.size(32.dp))
                            Spacer(modifier = Modifier.height(12.dp))
                            Text("اختر فئة مركبة صالحة قبل إدخال بيانات الرحلة.", textAlign = TextAlign.Center)
                            Spacer(modifier = Modifier.height(16.dp))
                            TarhalPrimaryButton("العودة لاختيار المركبة", onClick = onGoHome, icon = Icons.Rounded.Home)
                        }
                    }
                    return@AuthGate
                }

                val vehicle = VehiclesCatalog.getById(vehicleId)
                var origin by rememberSaveable { mutableStateOf("") }
                var destination by rememberSaveable { mutableStateOf("") }
                var errorText by rememberSaveable { mutableStateOf("") }

                fun proceed() {
                    val o = origin.trim()
                    val d = destination.trim()
                    when {
                        o.isEmpty() || d.isEmpty() -> errorText = "أدخل نقطة الانطلاق والوجهة للمتابعة."
                        o.length > 255 || d.length > 255 -> errorText = "يجب ألا تتجاوز نقطة الانطلاق أو الوجهة ٢٥٥ حرفًا."
                        else -> {
                            errorText = ""
                            onContinueToConfirm(vehicle.id.id, o, d)
                        }
                    }
                }

                Column(modifier = Modifier.fillMaxSize()) {
                    TarhalScreenHeader(
                        title = "تفاصيل الرحلة",
                        eyebrow = "الخطوة ٢ من ٣",
                        onBack = onBack
                    )

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState())
                            .padding(horizontal = 22.dp, vertical = 8.dp),
                        verticalArrangement = Arrangement.spacedBy(18.dp)
                    ) {
                        // Progress Bar
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("بيانات الرحلة", style = MaterialTheme.typography.titleMedium)
                                Text("أين تبدأ وأين تنتهي؟", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(6.dp)
                                    .clip(RoundedCornerShape(6.dp))
                                    .background(TarhalTrackBg)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth(0.64f)
                                        .fillMaxHeight()
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(MaterialTheme.colorScheme.primary)
                                )
                            }
                        }

                        // Selected Vehicle Pill
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = MaterialTheme.colorScheme.primaryContainer,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                VehicleVisual(vehicle = vehicle, size = VehicleVisualSize.THUMBNAIL)
                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text(vehicle.title, style = MaterialTheme.typography.titleSmall)
                                    Text("حتى ${vehicle.seats} ركاب", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                Icon(Icons.Rounded.Verified, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                            }
                        }

                        // Route Form Card
                        Surface(
                            shape = RoundedCornerShape(22.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier.padding(17.dp),
                                verticalArrangement = Arrangement.spacedBy(14.dp)
                            ) {
                                Text("مسار رحلتك", style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Black))

                                OutlinedTextField(
                                    value = origin,
                                    onValueChange = { if (it.length <= 255) { origin = it; errorText = "" } },
                                    label = { Text("نقطة الانطلاق") },
                                    placeholder = { Text("مثال: وسط المدينة") },
                                    leadingIcon = { Icon(Icons.Rounded.LocationOn, null, tint = MaterialTheme.colorScheme.primary) },
                                    singleLine = true,
                                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                                    shape = RoundedCornerShape(15.dp),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .testTag("trip_origin_input")
                                )

                                OutlinedTextField(
                                    value = destination,
                                    onValueChange = { if (it.length <= 255) { destination = it; errorText = "" } },
                                    label = { Text("الوجهة") },
                                    placeholder = { Text("إلى أين تريد الذهاب؟") },
                                    leadingIcon = { Icon(Icons.Rounded.WhereToVote, null, tint = MaterialTheme.colorScheme.secondary) },
                                    singleLine = true,
                                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                                    keyboardActions = KeyboardActions(onDone = { proceed() }),
                                    shape = RoundedCornerShape(15.dp),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .testTag("trip_destination_input")
                                )

                                if (errorText.isNotEmpty()) {
                                    Text(
                                        text = errorText,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.error
                                    )
                                }
                            }
                        }

                        // Hint Card
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = MaterialTheme.colorScheme.secondaryContainer,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(13.dp),
                                horizontalArrangement = Arrangement.spacedBy(9.dp),
                                verticalAlignment = Alignment.Top
                            ) {
                                Icon(Icons.Rounded.Info, null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(19.dp))
                                Text(
                                    text = "بعد إرسال الطلب سيظهر للسائقين المعتمدين فقط، ويشارك السائق موقعه بعد بدء الرحلة.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSecondaryContainer
                                )
                            }
                        }
                    }

                    HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(MaterialTheme.colorScheme.background)
                            .navigationBarsPadding()
                            .padding(horizontal = 22.dp, vertical = 12.dp)
                    ) {
                        TarhalPrimaryButton(
                            title = "مراجعة طلب الرحلة",
                            onClick = { proceed() },
                            icon = Icons.AutoMirrored.Rounded.ArrowBack,
                            modifier = Modifier.testTag("review_trip_button")
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun TripConfirmScreen(
    currentUser: UserEntity?,
    vehicleId: String,
    origin: String,
    destination: String,
    viewModel: TarhalViewModel,
    onBack: () -> Unit,
    onOpenAuth: () -> Unit,
    onRideCreated: (Long) -> Unit,
    modifier: Modifier = Modifier
) {
    val scope = rememberCoroutineScope()
    var pending by remember { mutableStateOf(false) }
    var errorText by remember { mutableStateOf("") }

    val trimmedOrigin = origin.trim()
    val trimmedDestination = destination.trim()
    val valid = VehiclesCatalog.isValidId(vehicleId) &&
        trimmedOrigin.isNotEmpty() && trimmedOrigin.length <= 255 &&
        trimmedDestination.isNotEmpty() && trimmedDestination.length <= 255
    val vehicle = VehiclesCatalog.getById(vehicleId)

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        Box(modifier = Modifier.fillMaxSize().widthIn(max = 600.dp)) {
            AuthGate(
                currentUser = currentUser,
                title = "مراجعة الرحلة",
                onBack = onBack,
                onOpenAuth = onOpenAuth
            ) {
                Column(modifier = Modifier.fillMaxSize()) {
                    TarhalScreenHeader(
                        title = "مراجعة الرحلة",
                        eyebrow = "الخطوة ٣ من ٣",
                        onBack = onBack
                    )

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState())
                            .padding(horizontal = 22.dp, vertical = 12.dp),
                        verticalArrangement = Arrangement.spacedBy(18.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Surface(
                            shape = RoundedCornerShape(20.dp),
                            color = MaterialTheme.colorScheme.primaryContainer
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Assignment,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.padding(16.dp).size(28.dp)
                            )
                        }
                        Text(
                            text = "أرسل طلبك للسائقين",
                            style = MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.Black),
                            textAlign = TextAlign.Center
                        )
                        Text(
                            text = "راجع تفاصيل الرحلة؛ سيظهر طلبك للسائقين المعتمدين من فئة المركبة المختارة.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = TextAlign.Center
                        )

                        // Summary Card
                        Surface(
                            shape = RoundedCornerShape(23.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier.padding(17.dp),
                                verticalArrangement = Arrangement.spacedBy(14.dp)
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(11.dp)
                                ) {
                                    VehicleVisual(vehicle = vehicle, size = VehicleVisualSize.THUMBNAIL)
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(vehicle.title, style = MaterialTheme.typography.titleMedium)
                                        Text("حتى ${vehicle.seats} ركاب", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                }
                                HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                    Column {
                                        Text("الانطلاق", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        Text(trimmedOrigin.ifEmpty { "—" }, style = MaterialTheme.typography.titleSmall)
                                    }
                                    RouteLine()
                                    Column {
                                        Text("الوجهة", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        Text(trimmedDestination.ifEmpty { "—" }, style = MaterialTheme.typography.titleSmall)
                                    }
                                }
                            }
                        }

                        // Disclaimer
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = MaterialTheme.colorScheme.secondaryContainer,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(15.dp),
                                horizontalArrangement = Arrangement.spacedBy(11.dp)
                            ) {
                                Icon(Icons.Rounded.Info, null, tint = MaterialTheme.colorScheme.primary)
                                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text("إشعار الرحلة", style = MaterialTheme.typography.titleSmall)
                                    Text(
                                        text = "لا يوجد دفع أو تسعير في هذه النسخة. يُشارك موقع السائق معك فقط بعد قبوله الرحلة وبدئها.",
                                        style = MaterialTheme.typography.bodySmall
                                    )
                                }
                            }
                        }

                        if (errorText.isNotEmpty() || !valid) {
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = MaterialTheme.colorScheme.errorContainer,
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier.padding(12.dp),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(Icons.Rounded.ErrorOutline, null, tint = MaterialTheme.colorScheme.error)
                                    Text(
                                        text = errorText.ifEmpty { "بيانات الطلب غير مكتملة؛ أعد اختيار مركبة صالحة وأدخل الانطلاق والوجهة." },
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.error
                                    )
                                }
                            }
                        }
                    }

                    HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(MaterialTheme.colorScheme.background)
                            .navigationBarsPadding()
                            .padding(horizontal = 22.dp, vertical = 12.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        TarhalPrimaryButton(
                            title = if (pending) "جارٍ إرسال طلب الرحلة…" else "إرسال طلب الرحلة",
                            onClick = {
                                if (!valid || pending) return@TarhalPrimaryButton
                                pending = true
                                errorText = ""
                                scope.launch {
                                    val result = viewModel.createRide(vehicleId, trimmedOrigin, trimmedDestination)
                                    pending = false
                                    result.onSuccess { rideId ->
                                        onRideCreated(rideId)
                                    }.onFailure { err ->
                                        errorText = err.localizedMessage ?: "تعذر إرسال طلب الرحلة."
                                    }
                                }
                            },
                            icon = Icons.AutoMirrored.Rounded.Send,
                            enabled = valid && !pending,
                            modifier = Modifier.testTag("submit_ride_button")
                        )
                        Text(
                            text = "لن يبدأ تتبع الموقع قبل قبول السائق وبدء الرحلة.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = TextAlign.Center
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun TripsScreen(
    currentUser: UserEntity?,
    viewModel: TarhalViewModel,
    onBack: () -> Unit,
    onOpenAuth: () -> Unit,
    onOpenLiveRide: (Long) -> Unit,
    modifier: Modifier = Modifier
) {
    val rides by viewModel.myRides.collectAsStateWithLifecycle()

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        Box(modifier = Modifier.fillMaxSize().widthIn(max = 600.dp)) {
            AuthGate(
                currentUser = currentUser,
                title = "رحلاتي",
                onBack = onBack,
                onOpenAuth = onOpenAuth
            ) {
                Column(modifier = Modifier.fillMaxSize()) {
                    TarhalScreenHeader(title = "رحلاتي", eyebrow = "ترحال", onBack = onBack)
                    if (rides.isEmpty()) {
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Route,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(42.dp)
                            )
                            Spacer(modifier = Modifier.height(12.dp))
                            Text("لا توجد رحلات بعد", style = MaterialTheme.typography.titleLarge)
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                "ستظهر طلباتك وحالاتها هنا.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    } else {
                        LazyColumn(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(horizontal = 20.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            items(rides, key = { it.id }) { ride ->
                                val vehicle = VehiclesCatalog.getById(ride.vehicleId)
                                Surface(
                                    shape = RoundedCornerShape(21.dp),
                                    color = MaterialTheme.colorScheme.surface,
                                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable { onOpenLiveRide(ride.id) }
                                        .testTag("ride_card_${ride.id}")
                                ) {
                                    Column(
                                        modifier = Modifier.padding(16.dp),
                                        verticalArrangement = Arrangement.spacedBy(10.dp)
                                    ) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Text(
                                                text = rideStatusLabel(ride.status),
                                                style = MaterialTheme.typography.labelLarge,
                                                color = MaterialTheme.colorScheme.primary
                                            )
                                            Icon(
                                                imageVector = Icons.Rounded.DirectionsCar,
                                                contentDescription = null,
                                                tint = MaterialTheme.colorScheme.primary
                                            )
                                        }
                                        Text(
                                            text = vehicle.title,
                                            style = MaterialTheme.typography.titleMedium
                                        )
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                                        ) {
                                            Text(
                                                text = ride.origin,
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                                modifier = Modifier.weight(1f)
                                            )
                                            Icon(
                                                imageVector = Icons.Rounded.Route,
                                                contentDescription = null,
                                                tint = MaterialTheme.colorScheme.secondary,
                                                modifier = Modifier.size(18.dp)
                                            )
                                            Text(
                                                text = ride.destination,
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                                modifier = Modifier.weight(1f),
                                                textAlign = TextAlign.End
                                            )
                                        }
                                        Text(
                                            text = if (ride.status == RideEntity.STATUS_IN_PROGRESS) {
                                                "عرض موقع السيارة"
                                            } else {
                                                "عرض تفاصيل الرحلة"
                                            },
                                            style = MaterialTheme.typography.labelMedium,
                                            color = MaterialTheme.colorScheme.primary
                                        )
                                    }
                                }
                            }
                            item { Spacer(modifier = Modifier.height(16.dp)) }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun PassengerLiveScreen(
    currentUser: UserEntity?,
    rideId: Long,
    viewModel: TarhalViewModel,
    onBack: () -> Unit,
    onOpenAuth: () -> Unit,
    modifier: Modifier = Modifier
) {
    val liveFlow = remember(rideId) { viewModel.observeLiveRide(rideId) }
    val liveState by liveFlow.collectAsStateWithLifecycle(initialValue = null)
    val scope = rememberCoroutineScope()
    var cancelPending by remember { mutableStateOf(false) }
    var cancelError by remember { mutableStateOf("") }
    var nowMs by remember { mutableLongStateOf(System.currentTimeMillis()) }

    LaunchedEffect(Unit) {
        while (true) {
            nowMs = System.currentTimeMillis()
            delay(1_000L)
        }
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        Box(modifier = Modifier.fillMaxSize().widthIn(max = 600.dp)) {
            AuthGate(
                currentUser = currentUser,
                title = "متابعة الرحلة",
                onBack = onBack,
                onOpenAuth = onOpenAuth
            ) {
                val state = liveState
                if (state == null) {
                    Column(modifier = Modifier.fillMaxSize()) {
                        TarhalScreenHeader(title = "رحلتك", eyebrow = "تحديث تلقائي", onBack = onBack)
                        Column(
                            modifier = Modifier.fillMaxSize().padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Text("لم نعثر على الرحلة.", style = MaterialTheme.typography.titleMedium)
                            Spacer(modifier = Modifier.height(16.dp))
                            TarhalPrimaryButton("العودة", onClick = onBack)
                        }
                    }
                    return@AuthGate
                }

                val ride = state.ride
                val location = state.location
                val vehicle = VehiclesCatalog.getById(ride.vehicleId)
                val ageSeconds = location?.updatedAt?.let { ((nowMs - it) / 1_000L).toInt() }
                val clockSkew = ageSeconds != null && ageSeconds < -10
                val stale = ageSeconds != null && ageSeconds > 20
                val locationWarning = clockSkew || stale

                Column(modifier = Modifier.fillMaxSize()) {
                    TarhalScreenHeader(title = "رحلتك", eyebrow = "تحديث تلقائي", onBack = onBack)

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState())
                            .padding(horizontal = 20.dp, vertical = 8.dp),
                        verticalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        // Status Card
                        Surface(
                            shape = RoundedCornerShape(19.dp),
                            color = MaterialTheme.colorScheme.primaryContainer,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(15.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Icon(
                                    imageVector = if (ride.status == RideEntity.STATUS_IN_PROGRESS) Icons.Rounded.GpsFixed else Icons.Rounded.Schedule,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(26.dp)
                                )
                                Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                    Text(
                                        text = when (ride.status) {
                                            RideEntity.STATUS_REQUESTED -> "بانتظار سائق"
                                            RideEntity.STATUS_ACCEPTED -> "قبل السائق رحلتك"
                                            RideEntity.STATUS_IN_PROGRESS -> "رحلتك جارية"
                                            RideEntity.STATUS_COMPLETED -> "اكتملت الرحلة"
                                            RideEntity.STATUS_CANCELLED -> "أُلغيت الرحلة"
                                            else -> "حالة الرحلة"
                                        },
                                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Black),
                                        color = MaterialTheme.colorScheme.onPrimaryContainer
                                    )
                                    Text(vehicle.title, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    if (ride.driverId != null) {
                                        Text(
                                            text = "السائق: ${state.driverName ?: "سائق ترحال"}",
                                            style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold)
                                        )
                                    }
                                }
                            }
                        }

                        // Live Map or Placeholder
                        if (ride.status == RideEntity.STATUS_IN_PROGRESS && location != null) {
                            TarhalAtlasMap(
                                location = location,
                                origin = ride.origin,
                                destination = ride.destination
                            )
                        } else {
                            Surface(
                                shape = RoundedCornerShape(24.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(230.dp)
                            ) {
                                Column(
                                    modifier = Modifier.fillMaxSize().padding(24.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Route,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.size(36.dp)
                                    )
                                    Spacer(modifier = Modifier.height(10.dp))
                                    Text(
                                        text = when (ride.status) {
                                            RideEntity.STATUS_COMPLETED, RideEntity.STATUS_CANCELLED ->
                                                "انتهت مشاركة الموقع لهذه الرحلة"
                                            RideEntity.STATUS_IN_PROGRESS ->
                                                "بانتظار أول موقع من السائق"
                                            else ->
                                                "تظهر الخريطة عند بدء الرحلة"
                                        },
                                        style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Black),
                                        textAlign = TextAlign.Center
                                    )
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Text(
                                        text = "لا يُشارك موقع السيارة قبل بدء السائق للرحلة.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        textAlign = TextAlign.Center
                                    )
                                }
                            }
                        }

                        // Location Freshness Badge
                        if (location != null) {
                            val formattedTime = DateFormat.getTimeInstance(DateFormat.MEDIUM, Locale.forLanguageTag("ar"))
                                .format(Date(location.updatedAt))
                            Surface(
                                shape = RoundedCornerShape(20.dp),
                                color = if (locationWarning) MaterialTheme.colorScheme.errorContainer else MaterialTheme.colorScheme.primaryContainer
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(7.dp)
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Update,
                                        contentDescription = null,
                                        tint = if (locationWarning) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.size(18.dp)
                                    )
                                    Text(
                                        text = when {
                                            clockSkew -> "توقيت جهاز السائق غير متزامن؛ حداثة الموقع غير مؤكدة"
                                            stale -> "آخر تحديث منذ $ageSeconds ثانية"
                                            else -> "آخر تحديث · $formattedTime"
                                        },
                                        style = MaterialTheme.typography.labelSmall,
                                        color = if (locationWarning) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onPrimaryContainer
                                    )
                                }
                            }
                        }

                        // Route Summary Card
                        Surface(
                            shape = RoundedCornerShape(19.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier.padding(15.dp),
                                verticalArrangement = Arrangement.spacedBy(7.dp)
                            ) {
                                Text("الانطلاق", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text(ride.origin, style = MaterialTheme.typography.titleSmall)
                                HorizontalDivider(modifier = Modifier.padding(vertical = 4.dp), color = MaterialTheme.colorScheme.outline)
                                Text("الوجهة", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text(ride.destination, style = MaterialTheme.typography.titleSmall)
                            }
                        }

                        if (cancelError.isNotEmpty()) {
                            Text(cancelError, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                        }

                        if (ride.status == RideEntity.STATUS_REQUESTED || ride.status == RideEntity.STATUS_ACCEPTED) {
                            TarhalPrimaryButton(
                                title = if (cancelPending) "جارٍ إلغاء الرحلة…" else "إلغاء الرحلة",
                                onClick = {
                                    cancelPending = true
                                    cancelError = ""
                                    scope.launch {
                                        val res = viewModel.cancelRide(ride.id)
                                        cancelPending = false
                                        res.onFailure { cancelError = it.localizedMessage ?: "تعذر إلغاء الرحلة." }
                                    }
                                },
                                icon = Icons.Rounded.Close,
                                enabled = !cancelPending,
                                isDestructive = true,
                                modifier = Modifier.testTag("cancel_ride_button")
                            )
                        }

                        Text(
                            text = "يُشارك السائق موقعه لهذه الرحلة فقط، ويتوقف التتبع عند انتهائها.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = TextAlign.Center,
                            modifier = Modifier
                                .fillMaxWidth()
                                .navigationBarsPadding()
                                .padding(bottom = 16.dp)
                        )
                    }
                }
            }
        }
    }
}
