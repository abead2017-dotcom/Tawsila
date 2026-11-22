package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Login
import androidx.compose.material.icons.automirrored.rounded.Logout
import androidx.compose.material.icons.rounded.AccountCircle
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.EditNote
import androidx.compose.material.icons.rounded.Email
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.Map
import androidx.compose.material.icons.rounded.Route
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material3.Checkbox
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.example.data.local.UserEntity
import com.example.ui.components.AuthGate
import com.example.ui.components.TarhalPrimaryButton
import com.example.ui.components.TarhalScreenHeader
import com.example.ui.theme.TarhalPetrolDark
import com.example.ui.viewmodel.TarhalViewModel
import kotlinx.coroutines.launch

private enum class AuthMode { LOGIN, REGISTER, VERIFY, FORGOT, RESET }

@Composable
fun AuthScreen(
    viewModel: TarhalViewModel,
    onBack: () -> Unit,
    onOpenPrivacy: () -> Unit,
    onAuthenticated: () -> Unit,
    modifier: Modifier = Modifier
) {
    val scope = rememberCoroutineScope()
    var mode by rememberSaveable { mutableStateOf(AuthMode.LOGIN) }
    var email by rememberSaveable { mutableStateOf("") }
    var name by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }
    var code by rememberSaveable { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var notice by remember { mutableStateOf("") }
    var error by remember { mutableStateOf("") }

    val normalizedEmail = email.trim().lowercase()

    fun submit() {
        error = ""
        notice = ""
        busy = true
        scope.launch {
            when (mode) {
                AuthMode.REGISTER -> {
                    viewModel.register(normalizedEmail, password, name)
                        .onSuccess { otp ->
                            mode = AuthMode.VERIFY
                            notice = "رمز التحقق المحلي لحسابك: $otp — أدخل الرمز المكوّن من 8 أرقام لإكمال التسجيل."
                        }
                        .onFailure { error = it.localizedMessage ?: "تعذر إنشاء الحساب." }
                }
                AuthMode.VERIFY -> {
                    viewModel.verifyEmail(normalizedEmail, code)
                        .onSuccess { onAuthenticated() }
                        .onFailure { error = it.localizedMessage ?: "تعذر التحقق من الرمز." }
                }
                AuthMode.LOGIN -> {
                    viewModel.login(normalizedEmail, password)
                        .onSuccess { onAuthenticated() }
                        .onFailure { error = it.localizedMessage ?: "تعذر تسجيل الدخول." }
                }
                AuthMode.FORGOT -> {
                    viewModel.requestPasswordReset(normalizedEmail)
                        .onSuccess { otp ->
                            mode = AuthMode.RESET
                            notice = "رمز الاستعادة المحلي: $otp — أدخله مع كلمة المرور الجديدة."
                        }
                        .onFailure { error = it.localizedMessage ?: "تعذر إرسال رمز الاستعادة." }
                }
                AuthMode.RESET -> {
                    viewModel.resetPassword(normalizedEmail, code, password)
                        .onSuccess {
                            mode = AuthMode.LOGIN
                            password = ""
                            code = ""
                            notice = "تم تحديث كلمة المرور. يمكنك تسجيل الدخول الآن."
                        }
                        .onFailure { error = it.localizedMessage ?: "تعذر تحديث كلمة المرور." }
                }
            }
            busy = false
        }
    }

    val title = when (mode) {
        AuthMode.REGISTER -> "إنشاء حساب"
        AuthMode.VERIFY -> "تحقق من بريدك"
        AuthMode.FORGOT, AuthMode.RESET -> "استعادة الحساب"
        AuthMode.LOGIN -> "تسجيل الدخول"
    }

    val submitTitle = when (mode) {
        AuthMode.REGISTER -> "إرسال رمز التحقق"
        AuthMode.VERIFY -> "تحقق وأكمل التسجيل"
        AuthMode.LOGIN -> "تسجيل الدخول"
        AuthMode.FORGOT -> "إرسال رمز الاستعادة"
        AuthMode.RESET -> "حفظ كلمة المرور الجديدة"
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .widthIn(max = 600.dp)
        ) {
            TarhalScreenHeader(title = title, eyebrow = "ترحال", onBack = onBack)

            Column(
                modifier = Modifier
                    .weight(1f)
                    .verticalScroll(rememberScrollState())
                    .navigationBarsPadding()
                    .padding(horizontal = 22.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(15.dp)
            ) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.headlineMedium.copy(fontWeight = FontWeight.Black)
                )
                Text(
                    text = when (mode) {
                        AuthMode.REGISTER -> "أنشئ حسابًا لمتابعة رحلاتك وتقديم طلب اعتماد سائق."
                        AuthMode.VERIFY -> "أدخل الرمز المكوّن من 8 أرقام الذي ظهر أعلاه للتحقق من حسابك."
                        AuthMode.FORGOT, AuthMode.RESET -> "استعد الوصول إلى حسابك بأمان."
                        AuthMode.LOGIN -> "استخدم بريدك الإلكتروني وكلمة المرور لمتابعة رحلتك."
                    },
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                if (mode == AuthMode.REGISTER) {
                    OutlinedTextField(
                        value = name,
                        onValueChange = { name = it },
                        label = { Text("الاسم (اختياري)") },
                        placeholder = { Text("الاسم الذي يظهر في الرحلة") },
                        singleLine = true,
                        shape = RoundedCornerShape(15.dp),
                        modifier = Modifier.fillMaxWidth().testTag("auth_name_input")
                    )
                }

                if (mode != AuthMode.VERIFY && mode != AuthMode.RESET) {
                    OutlinedTextField(
                        value = email,
                        onValueChange = { email = it },
                        label = { Text("البريد الإلكتروني") },
                        placeholder = { Text("name@example.com") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                        shape = RoundedCornerShape(15.dp),
                        modifier = Modifier.fillMaxWidth().testTag("auth_email_input")
                    )
                } else {
                    Text(
                        text = "البريد الإلكتروني: ${normalizedEmail.ifEmpty { "—" }}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                if (mode == AuthMode.VERIFY || mode == AuthMode.RESET) {
                    OutlinedTextField(
                        value = code,
                        onValueChange = { code = it.filter(Char::isDigit).take(8) },
                        label = { Text("رمز التحقق (8 أرقام)") },
                        placeholder = { Text("00000000") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        shape = RoundedCornerShape(15.dp),
                        modifier = Modifier.fillMaxWidth().testTag("auth_code_input")
                    )
                }

                if (mode == AuthMode.LOGIN || mode == AuthMode.REGISTER || mode == AuthMode.RESET) {
                    OutlinedTextField(
                        value = password,
                        onValueChange = { if (it.length <= 128) password = it },
                        label = { Text(if (mode == AuthMode.RESET) "كلمة المرور الجديدة" else "كلمة المرور") },
                        placeholder = { Text("10 أحرف على الأقل") },
                        singleLine = true,
                        visualTransformation = PasswordVisualTransformation(),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                        shape = RoundedCornerShape(15.dp),
                        modifier = Modifier.fillMaxWidth().testTag("auth_password_input")
                    )
                }

                if (notice.isNotEmpty()) {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.primaryContainer,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = notice,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                            modifier = Modifier.padding(12.dp)
                        )
                    }
                }

                if (error.isNotEmpty()) {
                    Text(
                        text = error,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.error
                    )
                }

                TarhalPrimaryButton(
                    title = if (busy) "جارٍ التنفيذ…" else submitTitle,
                    onClick = { submit() },
                    icon = if (mode == AuthMode.LOGIN) Icons.AutoMirrored.Rounded.Login else Icons.Rounded.Email,
                    enabled = !busy,
                    modifier = Modifier.testTag("auth_submit_button")
                )

                if (mode == AuthMode.VERIFY || mode == AuthMode.RESET) {
                    TextButton(
                        onClick = {
                            error = ""
                            notice = ""
                            busy = true
                            scope.launch {
                                val res = if (mode == AuthMode.VERIFY) {
                                    viewModel.resendVerification(normalizedEmail)
                                } else {
                                    viewModel.requestPasswordReset(normalizedEmail)
                                }
                                busy = false
                                res.onSuccess { otp -> notice = "رمز التحقق الجديد: $otp" }
                                    .onFailure { error = it.localizedMessage ?: "تعذر إعادة إرسال الرمز." }
                            }
                        },
                        enabled = !busy,
                        modifier = Modifier.align(Alignment.CenterHorizontally)
                    ) {
                        Text("إعادة إرسال الرمز")
                    }
                }

                if (mode == AuthMode.LOGIN) {
                    TextButton(
                        onClick = { mode = AuthMode.FORGOT; error = ""; notice = "" },
                        modifier = Modifier.align(Alignment.CenterHorizontally)
                    ) {
                        Text("نسيت كلمة المرور؟")
                    }
                    TextButton(
                        onClick = { mode = AuthMode.REGISTER; error = ""; notice = "" },
                        modifier = Modifier.align(Alignment.CenterHorizontally).testTag("auth_switch_register_button")
                    ) {
                        Text("ليس لديك حساب؟ أنشئ حسابًا")
                    }
                } else {
                    TextButton(
                        onClick = { mode = AuthMode.LOGIN; error = ""; notice = "" },
                        modifier = Modifier.align(Alignment.CenterHorizontally)
                    ) {
                        Text(if (mode == AuthMode.REGISTER) "لديك حساب؟ سجّل الدخول" else "العودة إلى تسجيل الدخول")
                    }
                }

                TextButton(
                    onClick = onOpenPrivacy,
                    modifier = Modifier.align(Alignment.CenterHorizontally)
                ) {
                    Text("مسودة سياسة الخصوصية")
                }
            }
        }
    }
}

@Composable
fun AccountScreen(
    currentUser: UserEntity?,
    viewModel: TarhalViewModel,
    onBack: () -> Unit,
    onOpenAuth: () -> Unit,
    onOpenDeleteAccount: () -> Unit,
    onOpenPrivacy: () -> Unit,
    onLoggedOut: () -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        Box(modifier = Modifier.fillMaxSize().widthIn(max = 600.dp)) {
            AuthGate(
                currentUser = currentUser,
                title = "حسابي",
                onBack = onBack,
                onOpenAuth = onOpenAuth
            ) { user ->
                Column(modifier = Modifier.fillMaxSize()) {
                    TarhalScreenHeader(title = "حسابي", eyebrow = "ترحال", onBack = onBack)

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState())
                            .navigationBarsPadding()
                            .padding(horizontal = 22.dp, vertical = 12.dp),
                        verticalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(20.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier.padding(18.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text(
                                    text = user.name ?: "حساب ترحال",
                                    style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Black)
                                )
                                Text(
                                    text = user.email,
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.primary
                                )
                                Text(
                                    text = "تُستخدم بيانات الحساب لإدارة طلبات الرحلات وطلب اعتماد السائق.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(top = 4.dp)
                                )
                            }
                        }

                        TarhalPrimaryButton(
                            title = "حذف الحساب والبيانات",
                            onClick = onOpenDeleteAccount,
                            icon = Icons.Rounded.DeleteOutline,
                            isDestructive = true,
                            modifier = Modifier.testTag("account_delete_button")
                        )

                        TarhalPrimaryButton(
                            title = "مسودة سياسة الخصوصية",
                            onClick = onOpenPrivacy,
                            icon = Icons.Rounded.Description,
                            modifier = Modifier.testTag("account_privacy_button")
                        )

                        TarhalPrimaryButton(
                            title = "تسجيل الخروج",
                            onClick = {
                                viewModel.logout(context)
                                onLoggedOut()
                            },
                            icon = Icons.AutoMirrored.Rounded.Logout,
                            modifier = Modifier.testTag("account_logout_button")
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun DeleteAccountScreen(
    currentUser: UserEntity?,
    viewModel: TarhalViewModel,
    onBack: () -> Unit,
    onOpenAuth: () -> Unit,
    onDeleted: () -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var password by rememberSaveable { mutableStateOf("") }
    var code by rememberSaveable { mutableStateOf("") }
    var stepCode by rememberSaveable { mutableStateOf(false) }
    var confirmed by rememberSaveable { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var notice by remember { mutableStateOf("") }
    var error by remember { mutableStateOf("") }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        Box(modifier = Modifier.fillMaxSize().widthIn(max = 600.dp)) {
            AuthGate(
                currentUser = currentUser,
                title = "حذف الحساب",
                onBack = onBack,
                onOpenAuth = onOpenAuth
            ) { user ->
                Column(modifier = Modifier.fillMaxSize()) {
                    TarhalScreenHeader(title = "حذف الحساب", eyebrow = "ترحال", onBack = onBack)

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState())
                            .navigationBarsPadding()
                            .padding(horizontal = 22.dp, vertical = 10.dp),
                        verticalArrangement = Arrangement.spacedBy(15.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = MaterialTheme.colorScheme.secondaryContainer,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier.padding(15.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Text("هذا الإجراء نهائي", style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Black))
                                Text(
                                    "سيُحذف حسابك ورحلاتك بصفتك راكبًا وطلب اعتماد السائق ونقاط الموقع. لا يمكن حذف الحساب أثناء رحلة مقبولة أو جارية؛ أنهِ الرحلة أولًا.",
                                    style = MaterialTheme.typography.bodySmall
                                )
                            }
                        }

                        Text(user.email, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)

                        OutlinedTextField(
                            value = password,
                            onValueChange = { password = it },
                            label = { Text("كلمة المرور الحالية") },
                            enabled = !stepCode,
                            singleLine = true,
                            visualTransformation = PasswordVisualTransformation(),
                            shape = RoundedCornerShape(15.dp),
                            modifier = Modifier.fillMaxWidth().testTag("delete_password_input")
                        )

                        if (!stepCode) {
                            TarhalPrimaryButton(
                                title = if (busy) "جارٍ الإرسال…" else "إرسال رمز التأكيد",
                                onClick = {
                                    busy = true
                                    error = ""
                                    notice = ""
                                    scope.launch {
                                        val res = viewModel.requestDeleteAccountCode(password)
                                        busy = false
                                        res.onSuccess { otp ->
                                            stepCode = true
                                            notice = "رمز تأكيد الحذف المحلي: $otp"
                                        }.onFailure {
                                            error = it.localizedMessage ?: "تعذر إرسال رمز الحذف."
                                        }
                                    }
                                },
                                icon = Icons.Rounded.Email,
                                enabled = !busy && password.isNotEmpty(),
                                modifier = Modifier.testTag("delete_request_code_button")
                            )
                        } else {
                            OutlinedTextField(
                                value = code,
                                onValueChange = { code = it.filter(Char::isDigit).take(8) },
                                label = { Text("رمز الحذف (8 أرقام)") },
                                singleLine = true,
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                shape = RoundedCornerShape(15.dp),
                                modifier = Modifier.fillMaxWidth().testTag("delete_code_input")
                            )

                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { confirmed = !confirmed }
                                    .padding(vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Checkbox(
                                    checked = confirmed,
                                    onCheckedChange = { confirmed = it },
                                    modifier = Modifier.testTag("delete_confirm_checkbox")
                                )
                                Text(
                                    text = "أؤكد أنني أطلب حذف حسابي وبياناتي نهائيًا.",
                                    style = MaterialTheme.typography.bodySmall
                                )
                            }

                            TarhalPrimaryButton(
                                title = if (busy) "جارٍ الحذف…" else "تأكيد حذف الحساب نهائيًا",
                                onClick = {
                                    busy = true
                                    error = ""
                                    scope.launch {
                                        val res = viewModel.deleteAccount(context, password, code, confirmed)
                                        busy = false
                                        res.onSuccess { onDeleted() }
                                            .onFailure { error = it.localizedMessage ?: "تعذر حذف الحساب." }
                                    }
                                },
                                icon = Icons.Rounded.DeleteOutline,
                                enabled = !busy && confirmed && code.length == 8,
                                isDestructive = true,
                                modifier = Modifier.testTag("confirm_delete_account_button")
                            )
                        }

                        if (notice.isNotEmpty()) {
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = MaterialTheme.colorScheme.primaryContainer,
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(notice, style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(12.dp))
                            }
                        }
                        if (error.isNotEmpty()) {
                            Text(error, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                        }
                    }
                }
            }
        }
    }
}

private data class PolicySection(
    val title: String,
    val body: String,
    val icon: ImageVector
)

private val privacySections = listOf(
    PolicySection(
        title = "البيانات التي قد نعالجها",
        body = "قد يتطلب إنشاء الحساب والتحقق منه عنوان بريدك الإلكتروني ومعلومات الحساب اللازمة لتشغيل ترحال والتواصل معك بشأنه.",
        icon = Icons.Rounded.AccountCircle
    ),
    PolicySection(
        title = "كلمات المرور وأمان الحساب",
        body = "تُحفظ كلمات المرور بصيغ مجزأة لا كنصوص مقروءة. لا تُدرج كلمة مرورك في هذه السياسة أو رسائل التحقق.",
        icon = Icons.Rounded.Lock
    ),
    PolicySection(
        title = "الرحلات وموقع السائق",
        body = "تُعالج تفاصيل الرحلة مثل نقاط الانطلاق والوصول وحالة الرحلة لتنسيق الخدمة. عند تفعيل الموقع أثناء رحلة السائق، يُشارك موقعه الحالي للراكب فقط دون حفظ سجل مسار.",
        icon = Icons.Rounded.Route
    ),
    PolicySection(
        title = "البريد الإلكتروني والتحقق",
        body = "يُستخدم التحقق بالرمز لإثبات الوصول إلى البريد وإدارة الحساب واستعادته وحذفه بأمان.",
        icon = Icons.Rounded.Email
    ),
    PolicySection(
        title = "الخرائط ومقدمو الخدمات",
        body = "عند فتح الاتجاهات عبر تطبيقات الخرائط الخارجية، تُرسل إحداثيات الموقع اللازمة إلى مزود الخرائط المختار وفق سياساته.",
        icon = Icons.Rounded.Map
    ),
    PolicySection(
        title = "الاحتفاظ بالبيانات وحذف الحساب",
        body = "يمكنك حذف الحساب والبيانات المرتبطة به مباشرة من شاشة الحساب داخل التطبيق في أي وقت طالما لا توجد رحلة نشطة.",
        icon = Icons.Rounded.DeleteOutline
    )
)

@Composable
fun PrivacyPolicyScreen(
    onBack: () -> Unit,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .widthIn(max = 600.dp)
        ) {
            TarhalScreenHeader(title = "الخصوصية", eyebrow = "ترحال", onBack = onBack)

            Column(
                modifier = Modifier
                    .weight(1f)
                    .verticalScroll(rememberScrollState())
                    .navigationBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 6.dp),
                verticalArrangement = Arrangement.spacedBy(13.dp)
            ) {
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = MaterialTheme.colorScheme.secondaryContainer,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Icon(Icons.Rounded.EditNote, null, tint = MaterialTheme.colorScheme.primary)
                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("مسودة للمراجعة — ليست سياسة نهائية", style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Black))
                            Text(
                                "هذا نص أولي يحتاج مراجعة الجهة المسؤولة وتأكيد ممارسات التطبيق والمتطلبات النظامية قبل نشره أو تقديمه للمتاجر.",
                                style = MaterialTheme.typography.bodySmall
                            )
                        }
                    }
                }

                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = TarhalPetrolDark,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(17.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = "خصوصيتك في ترحال",
                            style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Black),
                            color = MaterialTheme.colorScheme.onPrimary
                        )
                        Text(
                            text = "تشرح هذه المسودة أنواع البيانات التي تُستخدم عند إنشاء الحساب وطلب الرحلات ومتابعتها.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onPrimary.copy(alpha = 0.85f)
                        )
                    }
                }

                privacySections.forEachIndexed { index, section ->
                    Surface(
                        shape = RoundedCornerShape(19.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(15.dp),
                            verticalArrangement = Arrangement.spacedBy(9.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(9.dp)
                            ) {
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = MaterialTheme.colorScheme.primaryContainer
                                ) {
                                    Icon(
                                        imageVector = section.icon,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.padding(8.dp).size(19.dp)
                                    )
                                }
                                Text(
                                    text = section.title,
                                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Black),
                                    modifier = Modifier.weight(1f)
                                )
                                Text(
                                    text = "%02d".format(index + 1),
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.secondary
                                )
                            }
                            Text(
                                text = section.body,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
                Spacer(modifier = Modifier.height(12.dp))
            }
        }
    }
}
