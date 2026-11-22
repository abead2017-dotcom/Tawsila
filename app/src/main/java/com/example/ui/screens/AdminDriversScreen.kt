package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.HowToReg
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.data.local.DriverApplicationEntity
import com.example.data.local.UserEntity
import com.example.data.model.VehiclesCatalog
import com.example.ui.components.AuthGate
import com.example.ui.components.TarhalScreenHeader
import com.example.ui.viewmodel.TarhalViewModel
import kotlinx.coroutines.launch

@Composable
fun AdminDriversScreen(
    currentUser: UserEntity?,
    viewModel: TarhalViewModel,
    onBack: () -> Unit,
    onOpenAuth: () -> Unit,
    modifier: Modifier = Modifier
) {
    val applications by viewModel.allDriverApplications.collectAsStateWithLifecycle()
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf(false) }
    var errorText by remember { mutableStateOf("") }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        Box(modifier = Modifier.fillMaxSize().widthIn(max = 600.dp)) {
            AuthGate(
                currentUser = currentUser,
                title = "اعتماد السائقين",
                requireAdmin = true,
                onBack = onBack,
                onOpenAuth = onOpenAuth,
                onAdminSignIn = {
                    scope.launch { viewModel.signInLocalAdmin() }
                }
            ) {
                Column(modifier = Modifier.fillMaxSize()) {
                    TarhalScreenHeader(title = "اعتماد السائقين", eyebrow = "إدارة ترحال", onBack = onBack)

                    if (applications.isEmpty()) {
                        Column(
                            modifier = Modifier.fillMaxSize().padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Text(
                                text = "لا توجد طلبات اعتماد.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    } else {
                        LazyColumn(
                            modifier = Modifier.fillMaxSize().padding(horizontal = 20.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            items(applications, key = { it.application.id }) { item ->
                                val app = item.application
                                val vehicle = VehiclesCatalog.getById(app.vehicleId)
                                Surface(
                                    shape = RoundedCornerShape(21.dp),
                                    color = MaterialTheme.colorScheme.surface,
                                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Column(
                                        modifier = Modifier.padding(16.dp),
                                        verticalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Text(
                                                text = when (app.status) {
                                                    DriverApplicationEntity.STATUS_PENDING -> "بانتظار المراجعة"
                                                    DriverApplicationEntity.STATUS_APPROVED -> "معتمد"
                                                    else -> "مرفوض"
                                                },
                                                style = MaterialTheme.typography.labelMedium,
                                                color = MaterialTheme.colorScheme.primary
                                            )
                                            Icon(Icons.Rounded.HowToReg, null, tint = MaterialTheme.colorScheme.primary)
                                        }
                                        Text(
                                            text = item.userName ?: "مستخدم ترحال",
                                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Black)
                                        )
                                        if (!item.userEmail.isNullOrBlank()) {
                                            Text(
                                                text = item.userEmail,
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                        Text(
                                            text = "فئة المركبة: ${vehicle.name}",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                        if (app.status == DriverApplicationEntity.STATUS_PENDING) {
                                            Row(
                                                modifier = Modifier.fillMaxWidth().padding(top = 6.dp),
                                                horizontalArrangement = Arrangement.spacedBy(9.dp)
                                            ) {
                                                Button(
                                                    onClick = {
                                                        busy = true
                                                        errorText = ""
                                                        scope.launch {
                                                            val res = viewModel.reviewDriverApplication(app.id, DriverApplicationEntity.STATUS_APPROVED)
                                                            busy = false
                                                            res.onFailure { errorText = it.localizedMessage ?: "تعذر اعتماد الطلب." }
                                                        }
                                                    },
                                                    enabled = !busy,
                                                    shape = RoundedCornerShape(13.dp),
                                                    modifier = Modifier
                                                        .weight(1f)
                                                        .heightIn(min = 48.dp)
                                                        .testTag("approve_driver_${app.id}")
                                                ) {
                                                    Text("اعتماد السائق", style = MaterialTheme.typography.labelMedium)
                                                }
                                                Button(
                                                    onClick = {
                                                        busy = true
                                                        errorText = ""
                                                        scope.launch {
                                                            val res = viewModel.reviewDriverApplication(app.id, DriverApplicationEntity.STATUS_REJECTED)
                                                            busy = false
                                                            res.onFailure { errorText = it.localizedMessage ?: "تعذر رفض الطلب." }
                                                        }
                                                    },
                                                    enabled = !busy,
                                                    shape = RoundedCornerShape(13.dp),
                                                    colors = ButtonDefaults.buttonColors(
                                                        containerColor = MaterialTheme.colorScheme.errorContainer,
                                                        contentColor = MaterialTheme.colorScheme.error
                                                    ),
                                                    modifier = Modifier
                                                        .weight(1f)
                                                        .heightIn(min = 48.dp)
                                                        .testTag("reject_driver_${app.id}")
                                                ) {
                                                    Text("رفض", style = MaterialTheme.typography.labelMedium)
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                            if (errorText.isNotEmpty()) {
                                item {
                                    Text(errorText, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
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
