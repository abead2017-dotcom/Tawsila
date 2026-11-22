package com.example.data.repository

import android.content.Context
import android.content.SharedPreferences
import androidx.core.content.edit
import com.example.data.local.DriverApplicationEntity
import com.example.data.local.DriverApplicationWithUser
import com.example.data.local.RideEntity
import com.example.data.local.RideLiveState
import com.example.data.local.RideLocationEntity
import com.example.data.local.TarhalDao
import com.example.data.local.UserEntity
import com.example.data.model.VehiclesCatalog
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.map
import java.security.MessageDigest
import java.security.SecureRandom

class TarhalRepository(
    private val dao: TarhalDao,
    context: Context
) {
    private val prefs: SharedPreferences =
        context.applicationContext.getSharedPreferences("tarhal_session", Context.MODE_PRIVATE)

    private val currentUserIdFlow = MutableStateFlow(prefs.getLong(KEY_USER_ID, 0L))

    private data class OtpRecord(
        val email: String,
        val purpose: String,
        val code: String,
        val expiresAt: Long,
        var attempts: Int = 0
    )

    private val activeOtps = mutableMapOf<String, OtpRecord>()
    private val random = SecureRandom()

    @OptIn(ExperimentalCoroutinesApi::class)
    val currentUser: Flow<UserEntity?> = currentUserIdFlow.flatMapLatest { uid ->
        if (uid <= 0L) flowOf(null) else dao.observeUserById(uid)
    }

    fun getCurrentUserIdSync(): Long = currentUserIdFlow.value

    private fun setSessionUserId(userId: Long) {
        prefs.edit {
            if (userId > 0L) putLong(KEY_USER_ID, userId) else remove(KEY_USER_ID)
        }
        currentUserIdFlow.value = userId
    }

    private fun normalizeEmail(email: String): String = email.trim().lowercase()

    private fun isValidEmail(email: String): Boolean {
        val normalized = normalizeEmail(email)
        return normalized.contains("@") && normalized.contains(".") && normalized.length in 5..320
    }

    private fun hashPassword(password: String, saltHex: String): String {
        val digest = MessageDigest.getInstance("SHA-256")
        val input = "$saltHex:$password".toByteArray(Charsets.UTF_8)
        return digest.digest(input).joinToString("") { "%02x".format(it) }
    }

    private fun generateSaltHex(): String {
        val bytes = ByteArray(16)
        random.nextBytes(bytes)
        return bytes.joinToString("") { "%02x".format(it) }
    }

    private fun issueOtp(email: String, purpose: String): String {
        val code = "%08d".format(random.nextInt(100_000_000))
        activeOtps["$email:$purpose"] = OtpRecord(
            email = email,
            purpose = purpose,
            code = code,
            expiresAt = System.currentTimeMillis() + OTP_TTL_MS
        )
        return code
    }

    private fun consumeOtp(email: String, purpose: String, inputCode: String): Boolean {
        val key = "$email:$purpose"
        val record = activeOtps[key] ?: return false
        if (System.currentTimeMillis() > record.expiresAt) {
            activeOtps.remove(key)
            return false
        }
        record.attempts += 1
        if (record.attempts > MAX_OTP_ATTEMPTS) {
            activeOtps.remove(key)
            return false
        }
        if (record.code != inputCode.trim()) return false
        activeOtps.remove(key)
        return true
    }

    // --- Authentication ---
    suspend fun register(email: String, password: String, name: String?): Result<String> {
        val normalized = normalizeEmail(email)
        if (!isValidEmail(normalized)) {
            return Result.failure(IllegalArgumentException("أدخل بريدًا إلكترونيًا صالحًا."))
        }
        if (password.length !in 10..128) {
            return Result.failure(IllegalArgumentException("يجب أن تتكون كلمة المرور من ١٠ أحرف على الأقل."))
        }
        val existing = dao.getUserByEmail(normalized)
        if (existing != null && existing.verified) {
            return Result.failure(IllegalStateException("تعذر إكمال الطلب بهذا البريد. جرّب تسجيل الدخول أو استعادة الحساب."))
        }
        val salt = generateSaltHex()
        val hash = hashPassword(password, salt)
        val role = if (normalized == OWNER_ADMIN_EMAIL) UserEntity.ROLE_ADMIN else UserEntity.ROLE_USER
        if (existing != null) {
            dao.updateUser(
                existing.copy(
                    name = name?.trim()?.takeIf { it.isNotEmpty() } ?: existing.name,
                    passwordHash = hash,
                    passwordSalt = salt,
                    role = role
                )
            )
        } else {
            dao.insertUser(
                UserEntity(
                    name = name?.trim()?.takeIf { it.isNotEmpty() },
                    email = normalized,
                    passwordHash = hash,
                    passwordSalt = salt,
                    verified = false,
                    role = role
                )
            )
        }
        val otp = issueOtp(normalized, PURPOSE_VERIFY)
        return Result.success(otp)
    }

    suspend fun resendVerification(email: String): Result<String> {
        val normalized = normalizeEmail(email)
        if (!isValidEmail(normalized)) {
            return Result.failure(IllegalArgumentException("أدخل بريدًا إلكترونيًا صالحًا."))
        }
        val user = dao.getUserByEmail(normalized)
        val otp = if (user != null && !user.verified) issueOtp(normalized, PURPOSE_VERIFY) else "00000000"
        return Result.success(otp)
    }

    suspend fun verifyEmail(email: String, code: String): Result<UserEntity> {
        val normalized = normalizeEmail(email)
        val user = dao.getUserByEmail(normalized)
            ?: return Result.failure(IllegalArgumentException("تعذر التحقق من الرمز أو البريد."))
        if (!consumeOtp(normalized, PURPOSE_VERIFY, code)) {
            return Result.failure(IllegalArgumentException("رمز التحقق غير صحيح أو منتهي الصلاحية."))
        }
        val updated = user.copy(verified = true)
        dao.updateUser(updated)
        setSessionUserId(updated.id)
        return Result.success(updated)
    }

    suspend fun login(email: String, password: String): Result<UserEntity> {
        val normalized = normalizeEmail(email)
        val user = dao.getUserByEmail(normalized)
            ?: return Result.failure(IllegalArgumentException("بيانات الدخول غير صحيحة."))
        if (!user.verified) {
            return Result.failure(IllegalStateException("يجب التحقق من البريد الإلكتروني أولًا."))
        }
        val candidateHash = hashPassword(password, user.passwordSalt)
        if (!MessageDigest.isEqual(
                candidateHash.toByteArray(Charsets.UTF_8),
                user.passwordHash.toByteArray(Charsets.UTF_8)
            )
        ) {
            return Result.failure(IllegalArgumentException("بيانات الدخول غير صحيحة."))
        }
        setSessionUserId(user.id)
        return Result.success(user)
    }

    suspend fun requestPasswordReset(email: String): Result<String> {
        val normalized = normalizeEmail(email)
        if (!isValidEmail(normalized)) {
            return Result.failure(IllegalArgumentException("أدخل بريدًا إلكترونيًا صالحًا."))
        }
        val user = dao.getUserByEmail(normalized)
        val otp = if (user != null && user.verified) issueOtp(normalized, PURPOSE_RESET) else "00000000"
        return Result.success(otp)
    }

    suspend fun resetPassword(email: String, code: String, newPassword: String): Result<Unit> {
        val normalized = normalizeEmail(email)
        if (newPassword.length !in 10..128) {
            return Result.failure(IllegalArgumentException("يجب أن تتكون كلمة المرور الجديدة من ١٠ أحرف على الأقل."))
        }
        val user = dao.getUserByEmail(normalized)
            ?: return Result.failure(IllegalArgumentException("تعذر إعادة تعيين كلمة المرور."))
        if (!consumeOtp(normalized, PURPOSE_RESET, code)) {
            return Result.failure(IllegalArgumentException("رمز الاستعادة غير صحيح أو منتهي الصلاحية."))
        }
        val salt = generateSaltHex()
        val hash = hashPassword(newPassword, salt)
        dao.updateUser(user.copy(passwordHash = hash, passwordSalt = salt))
        return Result.success(Unit)
    }

    /**
     * Local admin sign-in helper preserving Tarhal's separate Admin AuthGate without needing external OAuth.
     */
    suspend fun signInLocalAdmin(): Result<UserEntity> {
        val existing = dao.getUserByEmail(OWNER_ADMIN_EMAIL)
        val admin = if (existing != null) {
            val updated = existing.copy(role = UserEntity.ROLE_ADMIN, verified = true)
            dao.updateUser(updated)
            updated
        } else {
            val salt = generateSaltHex()
            val id = dao.insertUser(
                UserEntity(
                    name = "مشرف ترحال",
                    email = OWNER_ADMIN_EMAIL,
                    passwordHash = hashPassword("TarhalAdmin#2026", salt),
                    passwordSalt = salt,
                    verified = true,
                    role = UserEntity.ROLE_ADMIN
                )
            )
            dao.getUserById(id)!!
        }
        setSessionUserId(admin.id)
        return Result.success(admin)
    }

    fun logout() {
        setSessionUserId(0L)
    }

    suspend fun requestDeleteAccountCode(password: String): Result<String> {
        val uid = currentUserIdFlow.value
        val user = dao.getUserById(uid)
            ?: return Result.failure(IllegalStateException("يجب تسجيل الدخول أولًا."))
        val candidateHash = hashPassword(password, user.passwordSalt)
        if (!MessageDigest.isEqual(
                candidateHash.toByteArray(Charsets.UTF_8),
                user.passwordHash.toByteArray(Charsets.UTF_8)
            )
        ) {
            return Result.failure(IllegalArgumentException("كلمة المرور غير صحيحة."))
        }
        val activeRides = dao.countActiveRidesForUser(uid)
        if (activeRides > 0) {
            return Result.failure(IllegalStateException("لا يمكن حذف الحساب أثناء رحلة مقبولة أو جارية؛ أنهِ الرحلة أولًا."))
        }
        val otp = issueOtp(user.email, PURPOSE_DELETE)
        return Result.success(otp)
    }

    suspend fun deleteAccount(password: String, code: String, confirmed: Boolean): Result<Unit> {
        if (!confirmed) {
            return Result.failure(IllegalArgumentException("يرجى تأكيد طلب الحذف النهائي."))
        }
        val uid = currentUserIdFlow.value
        val user = dao.getUserById(uid)
            ?: return Result.failure(IllegalStateException("الحساب غير متاح."))
        val candidateHash = hashPassword(password, user.passwordSalt)
        if (!MessageDigest.isEqual(
                candidateHash.toByteArray(Charsets.UTF_8),
                user.passwordHash.toByteArray(Charsets.UTF_8)
            )
        ) {
            return Result.failure(IllegalArgumentException("كلمة المرور غير صحيحة."))
        }
        val activeRides = dao.countActiveRidesForUser(uid)
        if (activeRides > 0) {
            return Result.failure(IllegalStateException("لا يمكن حذف الحساب أثناء رحلة مقبولة أو جارية؛ أنهِ الرحلة أولًا."))
        }
        if (!consumeOtp(user.email, PURPOSE_DELETE, code)) {
            return Result.failure(IllegalArgumentException("رمز التأكيد غير صحيح أو منتهي الصلاحية."))
        }
        dao.deleteAccountAtomically(uid)
        setSessionUserId(0L)
        return Result.success(Unit)
    }

    // --- Rides (Passenger) ---
    fun observeMyRides(userId: Long): Flow<List<RideEntity>> =
        dao.observeRidesForPassenger(userId)

    @OptIn(ExperimentalCoroutinesApi::class)
    fun observeLiveRideState(rideId: Long, userId: Long): Flow<RideLiveState?> {
        return combine(
            dao.observeReadableRide(rideId, userId),
            dao.observeRideLocation(rideId)
        ) { ride, location ->
            ride to location
        }.flatMapLatest { (ride, location) ->
            if (ride == null) {
                flowOf(null)
            } else if (ride.driverId == null) {
                flowOf(RideLiveState(ride = ride, driverName = null, location = location))
            } else {
                dao.observeUserById(ride.driverId).map { driver ->
                    RideLiveState(
                        ride = ride,
                        driverName = driver?.name,
                        location = location
                    )
                }
            }
        }
    }

    suspend fun createRide(
        passengerId: Long,
        vehicleId: String,
        origin: String,
        destination: String
    ): Result<Long> {
        if (!VehiclesCatalog.isValidId(vehicleId)) {
            return Result.failure(IllegalArgumentException("اختر فئة مركبة صالحة."))
        }
        val trimmedOrigin = origin.trim()
        val trimmedDestination = destination.trim()
        if (trimmedOrigin.isEmpty() || trimmedDestination.isEmpty()) {
            return Result.failure(IllegalArgumentException("أدخل نقطة الانطلاق والوجهة للمتابعة."))
        }
        if (trimmedOrigin.length > 255 || trimmedDestination.length > 255) {
            return Result.failure(IllegalArgumentException("يجب ألا تتجاوز نقطة الانطلاق أو الوجهة ٢٥٥ حرفًا."))
        }
        val now = System.currentTimeMillis()
        val id = dao.insertRide(
            RideEntity(
                passengerId = passengerId,
                vehicleId = vehicleId,
                origin = trimmedOrigin,
                destination = trimmedDestination,
                status = RideEntity.STATUS_REQUESTED,
                createdAt = now,
                updatedAt = now
            )
        )
        return Result.success(id)
    }

    suspend fun cancelRide(rideId: Long, passengerId: Long): Result<Unit> {
        val ok = dao.cancelRideAndClearLocation(rideId, passengerId, System.currentTimeMillis())
        return if (ok) {
            Result.success(Unit)
        } else {
            Result.failure(IllegalStateException("لا يمكن إلغاء الرحلة بعد بدء تنفيذها أو بعد انتهائها."))
        }
    }

    // --- Driver ---
    fun observeDriverApplication(userId: Long): Flow<DriverApplicationEntity?> =
        dao.observeDriverApplicationForUser(userId)

    @OptIn(ExperimentalCoroutinesApi::class)
    fun observeAvailableRidesForDriver(userId: Long): Flow<List<RideEntity>> {
        return dao.observeDriverApplicationForUser(userId).flatMapLatest { app ->
            if (app == null || app.status != DriverApplicationEntity.STATUS_APPROVED) {
                flowOf(emptyList())
            } else {
                dao.observeAvailableRides(app.vehicleId)
            }
        }
    }

    fun observeCurrentDriverRide(driverId: Long): Flow<RideEntity?> =
        dao.observeCurrentDriverRide(driverId)

    suspend fun submitDriverApplication(userId: Long, vehicleId: String): Result<Unit> {
        if (!VehiclesCatalog.isValidId(vehicleId)) {
            return Result.failure(IllegalArgumentException("اختر فئة مركبة صالحة."))
        }
        val existing = dao.getDriverApplicationForUser(userId)
        val now = System.currentTimeMillis()
        if (existing != null) {
            if (existing.status != DriverApplicationEntity.STATUS_REJECTED) {
                return Result.failure(IllegalStateException("لديك بالفعل طلب اعتماد قائم أو معتمد."))
            }
            dao.updateDriverApplication(
                existing.copy(
                    vehicleId = vehicleId,
                    status = DriverApplicationEntity.STATUS_PENDING,
                    reviewedBy = null,
                    reviewedAt = null,
                    updatedAt = now
                )
            )
            return Result.success(Unit)
        }
        dao.insertDriverApplication(
            DriverApplicationEntity(
                userId = userId,
                vehicleId = vehicleId,
                status = DriverApplicationEntity.STATUS_PENDING,
                createdAt = now,
                updatedAt = now
            )
        )
        return Result.success(Unit)
    }

    suspend fun acceptRide(driverId: Long, rideId: Long): Result<Unit> {
        val app = dao.getDriverApplicationForUser(driverId)
        if (app == null || app.status != DriverApplicationEntity.STATUS_APPROVED) {
            return Result.failure(IllegalStateException("يجب اعتماد حساب السائق أولًا."))
        }
        val activeRide = dao.getCurrentDriverRide(driverId)
        if (activeRide != null) {
            return Result.failure(IllegalStateException("لديك رحلة نشطة بالفعل؛ أكملها قبل قبول طلب آخر."))
        }
        val updated = dao.acceptRequestedRide(rideId, driverId, app.vehicleId, System.currentTimeMillis())
        return if (updated > 0) {
            Result.success(Unit)
        } else {
            Result.failure(IllegalStateException("لم تعد الرحلة متاحة أو لا تطابق فئة مركبتك."))
        }
    }

    suspend fun startRide(driverId: Long, rideId: Long): Result<Unit> {
        val updated = dao.startAcceptedRide(rideId, driverId, System.currentTimeMillis())
        return if (updated > 0) {
            Result.success(Unit)
        } else {
            Result.failure(IllegalStateException("لا يمكن بدء هذه الرحلة بالحالة الحالية."))
        }
    }

    suspend fun completeRide(driverId: Long, rideId: Long): Result<Unit> {
        val completed = dao.completeRideAndClearLocation(rideId, driverId, System.currentTimeMillis())
        return if (completed) {
            Result.success(Unit)
        } else {
            Result.failure(IllegalStateException("لا يمكن إكمال هذه الرحلة بالحالة الحالية."))
        }
    }

    suspend fun updateDriverLocation(
        rideId: Long,
        driverId: Long,
        latitude: Double,
        longitude: Double,
        accuracy: Double?,
        heading: Double?,
        speed: Double?,
        observedAtMs: Long
    ): Result<Unit> {
        if (!latitude.isFinite() || latitude !in -90.0..90.0 || !longitude.isFinite() || longitude !in -180.0..180.0) {
            return Result.failure(IllegalArgumentException("إحداثيات الموقع غير صالحة."))
        }
        val ride = dao.getRideById(rideId)
        if (ride == null || ride.driverId != driverId || ride.status != RideEntity.STATUS_IN_PROGRESS) {
            return Result.failure(IllegalStateException("لا يمكن إرسال الموقع إلا للسائق المعيّن أثناء الرحلة."))
        }
        val latest = dao.getRideLocation(rideId)
        val validationError = RideLocationValidation.validate(
            observedAtMs = observedAtMs,
            startedAtMs = ride.startedAt,
            latestUpdatedAtMs = latest?.updatedAt
        )
        if (validationError != null) {
            return Result.failure(IllegalArgumentException(validationError.arabicMessage))
        }
        dao.upsertRideLocation(
            RideLocationEntity(
                rideId = rideId,
                driverId = driverId,
                latitude = latitude,
                longitude = longitude,
                accuracy = accuracy,
                heading = heading,
                speed = speed,
                updatedAt = observedAtMs
            )
        )
        return Result.success(Unit)
    }

    // --- Admin ---
    fun observeAllDriverApplications(): Flow<List<DriverApplicationWithUser>> =
        dao.observeAllDriverApplications()

    suspend fun reviewDriverApplication(
        adminId: Long,
        applicationId: Long,
        decision: String
    ): Result<Unit> {
        val admin = dao.getUserById(adminId)
        if (admin == null || admin.role != UserEntity.ROLE_ADMIN) {
            return Result.failure(IllegalStateException("هذه الصلاحية للمشرف فقط."))
        }
        if (decision != DriverApplicationEntity.STATUS_APPROVED &&
            decision != DriverApplicationEntity.STATUS_REJECTED
        ) {
            return Result.failure(IllegalArgumentException("قرار غير صالح."))
        }
        val updated = dao.reviewPendingApplication(
            applicationId = applicationId,
            decision = decision,
            adminId = adminId,
            now = System.currentTimeMillis()
        )
        return if (updated > 0) {
            Result.success(Unit)
        } else {
            Result.failure(IllegalStateException("طلب الاعتماد غير موجود أو سبق مراجعته."))
        }
    }

    companion object {
        private const val KEY_USER_ID = "current_user_id"
        private const val PURPOSE_VERIFY = "verify"
        private const val PURPOSE_RESET = "reset"
        private const val PURPOSE_DELETE = "delete"
        private const val OTP_TTL_MS = 10 * 60 * 1000L
        private const val MAX_OTP_ATTEMPTS = 5
        const val OWNER_ADMIN_EMAIL = "abead2017@gmail.com"
    }
}
