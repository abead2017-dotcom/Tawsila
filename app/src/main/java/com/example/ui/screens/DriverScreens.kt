package com.example.ui.screens

import android.Manifest
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.FormatListBulleted
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.DirectionsCar
import androidx.compose.material.icons.rounded.FactCheck
import androidx.compose.material.icons.rounded.GpsFixed
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material.icons.rounded.Map
import androidx.compose.material.icons.rounded.MyLocation
import androidx.compose.material.icons.rounded.Navigation
import androidx.compose.material.icons.rounded.Route
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.WhereToVote
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.data.local.DriverApplicationEntity
import com.example.data.local.RideEntity
import com.example.data.local.UserEntity
import com.example.data.model.VehiclesCatalog
import com.example.location.DriverLocationTracker
import com.example.ui.components.AuthGate
import com.example.ui.components.TarhalAtlasMap
import com.example.ui.components.TarhalPrimaryButton
import com.example.ui.components.TarhalScreenHeader
import com.example.ui.viewmodel.TarhalViewModel
import kotlinx.coroutines.launch
import java.text.DateFormat
import java.util.Date
import java.util.Locale

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun DriverApplyScreen(
    currentUser: UserEntity?,
    viewModel: TarhalViewModel,
    onBack: () -> Unit,
    onOpenAuth: () -> Unit,
    onOpenDriverRequests: () -> Unit,
    modifier: Modifier = Modifier
) {
    val application by viewModel.driverApplication.collectAsStateWithLifecycle()
    var selectedVehicleId by rememberSaveable { mutableStateOf(VehiclesCatalog.all.first().id.id) }
    var pending by remember { mutableStateOf(false) }
    var errorText by remember { mutableStateOf("") }
    val scope = rememberCoroutineScope()

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        Box(modifier = Modifier.fillMaxSize().widthIn(max = 600.dp)) {
            AuthGate(
                currentUser = currentUser,
                title = "وضع السائق",
                onBack = onBack,
                onOpenAuth = onOpenAuth
            ) {
                val app = application
                val approved = app?.status == DriverApplicationEntity.STATUS_APPROVED
                val isPending = app?.status == DriverApplicationEntity.STATUS_PENDING
                val rejected = app?.status == DriverApplicationEntity.STATUS_REJECTED

                Column(modifier = Modifier.fillMaxSize()) {
                    TarhalScreenHeader(title = "وضع السائق", eyebrow = "ترحال", onBack = onBack)

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState())
                            .padding(horizontal = 22.dp, vertical = 12.dp),
                        verticalArrangement = Arrangement.spacedBy(18.dp)
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Surface(
                                shape = RoundedCornerShape(20.dp),
                                color = MaterialTheme.colorScheme.primaryContainer
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.DirectionsCar,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.padding(16.dp).size(32.dp)
                                )
                            }
                            Text(
                                text = when {
                                    approved -> "حسابك سائق معتمد"
                                    isPending -> "طلبك قيد المراجعة"
                                    rejected -> "لم يُعتمد طلبك"
                                    else -> "قدّم طلب الانضمام كسائق"
                                },
                                style = MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.Black),
                                textAlign = TextAlign.Center
                            )
                            Text(
                                text = "يوافق مشرف ترحال على السائقين. اختر فئة المركبة التي ستستقبل طلبات رحلاتها.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                textAlign = TextAlign.Center
                            )
                        }

                        when {
                            approved -> {
                                TarhalPrimaryButton(
                                    title = "عرض الرحلات المتاحة",
                                    onClick = onOpenDriverRequests,
                                    icon = Icons.AutoMirrored.Rounded.FormatListBulleted,
                                    modifier = Modifier.testTag("driver_view_requests_button")
                                )
                            }
                            isPending -> {
                                Surface(
                                    shape = RoundedCornerShape(18.dp),
                                    color = MaterialTheme.colorScheme.secondaryContainer,
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text(
                                        text = "سيظهر وضع السائق هنا بعد مراجعة المشرف.",
                                        style = MaterialTheme.typography.titleSmall,
                                        textAlign = TextAlign.Center,
                                        modifier = Modifier.padding(17.dp)
                                    )
                                }
                            }
                            else -> {
                                Text("فئة المركبة", style = MaterialTheme.typography.titleSmall)
                                FlowRow(
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    VehiclesCatalog.all.forEach { vehicle ->
                                        val selected = vehicle.id.id == selectedVehicleId
                                        FilterChip(
                                            selected = selected,
                                            onClick = { selectedVehicleId = vehicle.id.id },
                                            label = { Text(vehicle.name) },
                                            shape = RoundedCornerShape(14.dp),
                                            colors = FilterChipDefaults.filterChipColors(
                                                selectedContainerColor = MaterialTheme.colorScheme.primary,
                                                selectedLabelColor = MaterialTheme.colorScheme.onPrimary
                                            ),
                                            modifier = Modifier
                                                .heightIn(min = 48.dp)
                                                .testTag("driver_vehicle_chip_${vehicle.id.id}")
                                        )
                                    }
                                }

                                if (errorText.isNotEmpty()) {
                                    Text(errorText, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                                }

                                TarhalPrimaryButton(
                                    title = if (pending) "جارٍ إرسال الطلب…" else "إرسال طلب الاعتماد",
                                    onClick = {
                                        pending = true
                                        errorText = ""
                                        scope.launch {
                                            val res = viewModel.submitDriverApplication(selectedVehicleId)
                                            pending = false
                                            res.onFailure { errorText = it.localizedMessage ?: "تعذر إرسال الطلب." }
                                        }
                                    },
                                    icon = Icons.AutoMirrored.Rounded.Send,
                                    enabled = !pending,
                                    modifier = Modifier.testTag("driver_submit_apply_button")
                                )

                                Text(
                                    text = "لا تظهر طلبات الركاب لك قبل اعتماد المشرف.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun DriverRequestsScreen(
    currentUser: UserEntity?,
    viewModel: TarhalViewModel,
    onBack: () -> Unit,
    onOpenAuth: () -> Unit,
    onOpenApply: () -> Unit,
    onOpenActiveRide: (Long) -> Unit,
    modifier: Modifier = Modifier
) {
    val application by viewModel.driverApplication.collectAsStateWithLifecycle()
    val currentRide by viewModel.currentDriverRide.collectAsStateWithLifecycle()
    val availableRides by viewModel.availableDriverRides.collectAsStateWithLifecycle()
    val scope = rememberCoroutineScope()
    var acceptPendingId by remember { mutableStateOf<Long?>(null) }
    var acceptError by remember { mutableStateOf("") }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        Box(modifier = Modifier.fillMaxSize().widthIn(max = 600.dp)) {
            AuthGate(
                currentUser = currentUser,
                title = "رحلات السائق",
                onBack = onBack,
                onOpenAuth = onOpenAuth
            ) {
                val app = application
                if (app?.status != DriverApplicationEntity.STATUS_APPROVED) {
                    Column(modifier = Modifier.fillMaxSize()) {
                        TarhalScreenHeader(title = "رحلات متاحة", eyebrow = "وضع السائق", onBack = onBack)
                        Column(
                            modifier = Modifier.fillMaxSize().padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Text("اعتماد السائق مطلوب", style = MaterialTheme.typography.headlineSmall)
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                "قدّم طلب اعتماد أو انتظر موافقة المشرف.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                textAlign = TextAlign.Center
                            )
                            Spacer(modifier = Modifier.height(16.dp))
                            TarhalPrimaryButton("حالة طلب السائق", onClick = onOpenApply, icon = Icons.Rounded.FactCheck)
                        }
                    }
                    return@AuthGate
                }

                val active = currentRide
                if (active != null) {
                    Column(modifier = Modifier.fillMaxSize()) {
                        TarhalScreenHeader(title = "رحلات متاحة", eyebrow = "وضع السائق", onBack = onBack)
                        Column(
                            modifier = Modifier.fillMaxSize().padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Icon(Icons.Rounded.Schedule, null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(40.dp))
                            Spacer(modifier = Modifier.height(12.dp))
                            Text("لديك رحلة نشطة", style = MaterialTheme.typography.headlineSmall)
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                "أكمل الرحلة الحالية قبل قبول طلب آخر.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                textAlign = TextAlign.Center
                            )
                            Spacer(modifier = Modifier.height(16.dp))
                            TarhalPrimaryButton(
                                title = "فتح الرحلة",
                                onClick = { onOpenActiveRide(active.id) },
                                icon = Icons.Rounded.Map,
                                modifier = Modifier.testTag("driver_open_active_ride_button")
                            )
                        }
                    }
                    return@AuthGate
                }

                Column(modifier = Modifier.fillMaxSize()) {
                    TarhalScreenHeader(title = "رحلات متاحة", eyebrow = "وضع السائق", onBack = onBack)
                    if (availableRides.isEmpty()) {
                        Column(
                            modifier = Modifier.fillMaxSize().padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Icon(Icons.Rounded.Search, null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(40.dp))
                            Spacer(modifier = Modifier.height(12.dp))
                            Text("لا توجد طلبات مطابقة الآن", style = MaterialTheme.typography.titleLarge)
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                "سنحدّث القائمة تلقائيًا عند وصول طلب جديد.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                textAlign = TextAlign.Center
                            )
                        }
                    } else {
                        LazyColumn(
                            modifier = Modifier.fillMaxSize().padding(horizontal = 20.dp),
                            verticalArrangement = Arrangement.spacedBy(13.dp)
                        ) {
                            items(availableRides, key = { it.id }) { ride ->
                                val vehicle = VehiclesCatalog.getById(ride.vehicleId)
                                val isAccepting = acceptPendingId == ride.id
                                Surface(
                                    shape = RoundedCornerShape(22.dp),
                                    color = MaterialTheme.colorScheme.surface,
                                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Column(
                                        modifier = Modifier.padding(16.dp),
                                        verticalArrangement = Arrangement.spacedBy(11.dp)
                                    ) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Text(vehicle.title, style = MaterialTheme.typography.titleMedium)
                                            Icon(Icons.Rounded.DirectionsCar, null, tint = MaterialTheme.colorScheme.primary)
                                        }
                                        Row(horizontalArrangement = Arrangement.spacedBy(7.dp), verticalAlignment = Alignment.CenterVertically) {
                                            Icon(Icons.Rounded.LocationOn, null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(18.dp))
                                            Text(ride.origin, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                        Row(horizontalArrangement = Arrangement.spacedBy(7.dp), verticalAlignment = Alignment.CenterVertically) {
                                            Icon(Icons.Rounded.WhereToVote, null, tint = MaterialTheme.colorScheme.secondary, modifier = Modifier.size(18.dp))
                                            Text(ride.destination, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                        if (acceptError.isNotEmpty()) {
                                            Text(acceptError, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                                        }
                                        TarhalPrimaryButton(
                                            title = if (isAccepting) "جارٍ قبول الرحلة…" else "قبول الرحلة",
                                            onClick = {
                                                acceptPendingId = ride.id
                                                acceptError = ""
                                                scope.launch {
                                                    val res = viewModel.acceptRide(ride.id)
                                                    acceptPendingId = null
                                                    res.onSuccess { onOpenActiveRide(ride.id) }
                                                        .onFailure { acceptError = it.localizedMessage ?: "تعذر قبول الرحلة." }
                                                }
                                            },
                                            icon = Icons.Rounded.Check,
                                            enabled = acceptPendingId == null,
                                            modifier = Modifier.testTag("accept_ride_button_${ride.id}")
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
fun DriverActiveRideScreen(
    currentUser: UserEntity?,
    rideId: Long,
    viewModel: TarhalViewModel,
    onBack: () -> Unit,
    onOpenAuth: () -> Unit,
    onRideCompleted: () -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val liveFlow = remember(rideId) { viewModel.observeLiveRide(rideId) }
    val liveState by liveFlow.collectAsStateWithLifecycle(initialValue = null)
    var actionPending by remember { mutableStateOf(false) }
    var locationError by remember { mutableStateOf("") }
    var pendingAction by remember { mutableStateOf<String?>(null) }

    fun executeStartOrResume(mode: String) {
        actionPending = true
        locationError = ""
        scope.launch {
            val res = if (mode == "start") {
                viewModel.startRideAndTracking(context, rideId)
            } else {
                viewModel.resumeTracking(context, rideId)
            }
            actionPending = false
            res.onFailure { locationError = it.localizedMessage ?: "تعذر تشغيل مشاركة الموقع." }
        }
    }

    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions()
    ) { grants ->
        val fine = grants[Manifest.permission.ACCESS_FINE_LOCATION] == true
        val coarse = grants[Manifest.permission.ACCESS_COARSE_LOCATION] == true
        val mode = pendingAction
        pendingAction = null
        if (fine || coarse) {
            if (mode != null) executeStartOrResume(mode)
        } else {
            locationError = "نحتاج إذن الموقع لبدء الرحلة ومشاركة مسار السيارة مع الراكب."
        }
    }

    fun requestPermissionsAndRun(mode: String) {
        if (DriverLocationTracker.hasLocationPermission(context)) {
            executeStartOrResume(mode)
        } else {
            pendingAction = mode
            val perms = buildList {
                add(Manifest.permission.ACCESS_FINE_LOCATION)
                add(Manifest.permission.ACCESS_COARSE_LOCATION)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    add(Manifest.permission.POST_NOTIFICATIONS)
                }
            }
            permissionLauncher.launch(perms.toTypedArray())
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
                title = "رحلة السائق",
                onBack = onBack,
                onOpenAuth = onOpenAuth
            ) {
                val state = liveState
                if (state == null) {
                    Column(modifier = Modifier.fillMaxSize()) {
                        TarhalScreenHeader(title = "الرحلة النشطة", eyebrow = "وضع السائق", onBack = onBack)
                        Column(
                            modifier = Modifier.fillMaxSize().padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Text("لم نعثر على الرحلة.", style = MaterialTheme.typography.titleMedium)
                        }
                    }
                    return@AuthGate
                }

                val ride = state.ride
                val location = state.location

                Column(modifier = Modifier.fillMaxSize()) {
                    TarhalScreenHeader(title = "الرحلة النشطة", eyebrow = "وضع السائق", onBack = onBack)
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState())
                            .padding(horizontal = 20.dp, vertical = 8.dp),
                        verticalArrangement = Arrangement.spacedBy(13.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(17.dp),
                            color = MaterialTheme.colorScheme.primaryContainer,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(14.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(9.dp)
                            ) {
                                Icon(
                                    imageVector = if (ride.status == RideEntity.STATUS_IN_PROGRESS) Icons.Rounded.GpsFixed else Icons.Rounded.Schedule,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary
                                )
                                Text(
                                    text = when (ride.status) {
                                        RideEntity.STATUS_ACCEPTED -> "مقبولة · لم تبدأ بعد"
                                        RideEntity.STATUS_IN_PROGRESS -> "الرحلة جارية"
                                        RideEntity.STATUS_COMPLETED -> "اكتملت الرحلة"
                                        else -> "حالة الرحلة: ${ride.status}"
                                    },
                                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Black),
                                    color = MaterialTheme.colorScheme.onPrimaryContainer
                                )
                            }
                        }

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
                                    .height(210.dp)
                            ) {
                                Column(
                                    modifier = Modifier.fillMaxSize().padding(24.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.Center
                                ) {
                                    Icon(Icons.Rounded.Route, null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(32.dp))
                                    Spacer(modifier = Modifier.height(10.dp))
                                    Text(
                                        text = if (ride.status == RideEntity.STATUS_ACCEPTED) {
                                            "ابدأ الرحلة بعد استقبال الراكب"
                                        } else {
                                            "لا توجد نقطة موقع حديثة بعد"
                                        },
                                        style = MaterialTheme.typography.bodyMedium,
                                        textAlign = TextAlign.Center
                                    )
                                }
                            }
                        }

                        if (location != null) {
                            val formatted = DateFormat.getTimeInstance(DateFormat.MEDIUM, Locale.forLanguageTag("ar"))
                                .format(Date(location.updatedAt))
                            Text(
                                text = "آخر موقع أُرسل عند $formatted",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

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
                                Spacer(modifier = Modifier.height(4.dp))
                                Text("الوجهة", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text(ride.destination, style = MaterialTheme.typography.titleSmall)
                            }
                        }

                        if (locationError.isNotEmpty()) {
                            Text(
                                text = locationError,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.error,
                                textAlign = TextAlign.Center,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }

                        if (ride.status == RideEntity.STATUS_ACCEPTED) {
                            TarhalPrimaryButton(
                                title = if (actionPending) "جارٍ بدء الرحلة ومشاركة الموقع…" else "بدء الرحلة ومشاركة الموقع",
                                onClick = { requestPermissionsAndRun("start") },
                                icon = Icons.Rounded.Navigation,
                                enabled = !actionPending,
                                modifier = Modifier.testTag("start_ride_button")
                            )
                        }

                        if (ride.status == RideEntity.STATUS_IN_PROGRESS) {
                            TarhalPrimaryButton(
                                title = if (actionPending) "جارٍ استئناف المشاركة…" else "استئناف مشاركة الموقع",
                                onClick = { requestPermissionsAndRun("resume") },
                                icon = Icons.Rounded.MyLocation,
                                enabled = !actionPending,
                                modifier = Modifier.testTag("resume_location_button")
                            )
                            TarhalPrimaryButton(
                                title = if (actionPending) "جارٍ إنهاء الرحلة…" else "إنهاء الرحلة",
                                onClick = {
                                    actionPending = true
                                    locationError = ""
                                    scope.launch {
                                        val res = viewModel.completeRide(context, rideId)
                                        actionPending = false
                                        res.onSuccess { onRideCompleted() }
                                            .onFailure { locationError = it.localizedMessage ?: "تعذر إنهاء الرحلة." }
                                    }
                                },
                                icon = Icons.Rounded.Check,
                                enabled = !actionPending,
                                modifier = Modifier.testTag("complete_ride_button")
                            )
                        }

                        Text(
                            text = "يظهر موقعك للراكب صاحب هذه الرحلة فقط. يتوقف التتبع عند الإكمال أو تسجيل الخروج.",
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
