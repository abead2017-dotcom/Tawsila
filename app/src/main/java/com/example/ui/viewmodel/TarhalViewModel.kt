package com.example.ui.viewmodel

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.example.data.local.DriverApplicationEntity
import com.example.data.local.DriverApplicationWithUser
import com.example.data.local.RideEntity
import com.example.data.local.RideLiveState
import com.example.data.local.UserEntity
import com.example.data.repository.TarhalRepository
import com.example.location.DriverLocationTracker
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.stateIn

@OptIn(ExperimentalCoroutinesApi::class)
class TarhalViewModel(
    private val repository: TarhalRepository
) : ViewModel() {

    val currentUser: StateFlow<UserEntity?> = repository.currentUser
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), null)

    val myRides: StateFlow<List<RideEntity>> = currentUser
        .flatMapLatest { user ->
            if (user == null) flowOf(emptyList()) else repository.observeMyRides(user.id)
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    val driverApplication: StateFlow<DriverApplicationEntity?> = currentUser
        .flatMapLatest { user ->
            if (user == null) flowOf(null) else repository.observeDriverApplication(user.id)
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), null)

    val availableDriverRides: StateFlow<List<RideEntity>> = currentUser
        .flatMapLatest { user ->
            if (user == null) flowOf(emptyList()) else repository.observeAvailableRidesForDriver(user.id)
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    val currentDriverRide: StateFlow<RideEntity?> = currentUser
        .flatMapLatest { user ->
            if (user == null) flowOf(null) else repository.observeCurrentDriverRide(user.id)
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), null)

    val allDriverApplications: StateFlow<List<DriverApplicationWithUser>> = currentUser
        .flatMapLatest { user ->
            if (user?.role == UserEntity.ROLE_ADMIN) {
                repository.observeAllDriverApplications()
            } else {
                flowOf(emptyList())
            }
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    fun observeLiveRide(rideId: Long): Flow<RideLiveState?> = currentUser.flatMapLatest { user ->
        if (user == null) flowOf(null) else repository.observeLiveRideState(rideId, user.id)
    }

    suspend fun register(email: String, password: String, name: String?): Result<String> =
        repository.register(email, password, name)

    suspend fun resendVerification(email: String): Result<String> =
        repository.resendVerification(email)

    suspend fun verifyEmail(email: String, code: String): Result<UserEntity> =
        repository.verifyEmail(email, code)

    suspend fun login(email: String, password: String): Result<UserEntity> =
        repository.login(email, password)

    suspend fun requestPasswordReset(email: String): Result<String> =
        repository.requestPasswordReset(email)

    suspend fun resetPassword(email: String, code: String, newPassword: String): Result<Unit> =
        repository.resetPassword(email, code, newPassword)

    suspend fun signInLocalAdmin(): Result<UserEntity> =
        repository.signInLocalAdmin()

    fun logout(context: Context) {
        DriverLocationTracker.stopTracking(context)
        repository.logout()
    }

    suspend fun requestDeleteAccountCode(password: String): Result<String> =
        repository.requestDeleteAccountCode(password)

    suspend fun deleteAccount(
        context: Context,
        password: String,
        code: String,
        confirmed: Boolean
    ): Result<Unit> {
        val result = repository.deleteAccount(password, code, confirmed)
        if (result.isSuccess) {
            DriverLocationTracker.stopTracking(context)
        }
        return result
    }

    suspend fun createRide(vehicleId: String, origin: String, destination: String): Result<Long> {
        val uid = currentUser.value?.id
            ?: return Result.failure(IllegalStateException("يجب تسجيل الدخول لطلب رحلة."))
        return repository.createRide(uid, vehicleId, origin, destination)
    }

    suspend fun cancelRide(rideId: Long): Result<Unit> {
        val uid = currentUser.value?.id
            ?: return Result.failure(IllegalStateException("يجب تسجيل الدخول."))
        return repository.cancelRide(rideId, uid)
    }

    suspend fun submitDriverApplication(vehicleId: String): Result<Unit> {
        val uid = currentUser.value?.id
            ?: return Result.failure(IllegalStateException("يجب تسجيل الدخول."))
        return repository.submitDriverApplication(uid, vehicleId)
    }

    suspend fun acceptRide(rideId: Long): Result<Unit> {
        val uid = currentUser.value?.id
            ?: return Result.failure(IllegalStateException("يجب تسجيل الدخول."))
        return repository.acceptRide(uid, rideId)
    }

    suspend fun startRideAndTracking(context: Context, rideId: Long): Result<Unit> {
        val uid = currentUser.value?.id
            ?: return Result.failure(IllegalStateException("يجب تسجيل الدخول."))
        if (!DriverLocationTracker.isLocationEnabled(context)) {
            return Result.failure(IllegalStateException("فعّل خدمات الموقع في إعدادات الهاتف ثم أعد المحاولة."))
        }
        if (!DriverLocationTracker.hasLocationPermission(context)) {
            return Result.failure(IllegalStateException("نحتاج إذن الموقع لبدء الرحلة ومشاركة مسار السيارة."))
        }
        val started = repository.startRide(uid, rideId)
        if (started.isSuccess) {
            DriverLocationTracker.startTracking(context, rideId, uid)
        }
        return started
    }

    fun resumeTracking(context: Context, rideId: Long): Result<Unit> {
        val uid = currentUser.value?.id
            ?: return Result.failure(IllegalStateException("يجب تسجيل الدخول."))
        if (!DriverLocationTracker.isLocationEnabled(context)) {
            return Result.failure(IllegalStateException("فعّل خدمات الموقع في إعدادات الهاتف ثم أعد المحاولة."))
        }
        if (!DriverLocationTracker.hasLocationPermission(context)) {
            return Result.failure(IllegalStateException("نحتاج إذن الموقع لاستئناف مشاركة موقع السيارة."))
        }
        DriverLocationTracker.startTracking(context, rideId, uid)
        return Result.success(Unit)
    }

    suspend fun completeRide(context: Context, rideId: Long): Result<Unit> {
        val uid = currentUser.value?.id
            ?: return Result.failure(IllegalStateException("يجب تسجيل الدخول."))
        val result = repository.completeRide(uid, rideId)
        if (result.isSuccess) {
            DriverLocationTracker.stopTracking(context)
        }
        return result
    }

    suspend fun reviewDriverApplication(applicationId: Long, decision: String): Result<Unit> {
        val adminId = currentUser.value?.id
            ?: return Result.failure(IllegalStateException("يجب تسجيل الدخول كمشرف."))
        return repository.reviewDriverApplication(adminId, applicationId, decision)
    }

    class Factory(private val repository: TarhalRepository) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T {
            return TarhalViewModel(repository) as T
        }
    }
}
