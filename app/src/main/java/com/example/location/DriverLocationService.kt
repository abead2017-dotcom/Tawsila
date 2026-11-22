package com.example.location

import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.location.Location
import android.os.Build
import android.os.IBinder
import android.os.Looper
import android.util.Log
import androidx.core.app.NotificationCompat
import com.example.R
import com.example.TarhalApplication
import com.google.android.gms.location.FusedLocationProviderClient
import com.google.android.gms.location.LocationCallback
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationResult
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch

class DriverLocationService : Service() {
    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private lateinit var fusedClient: FusedLocationProviderClient
    private var locationCallback: LocationCallback? = null
    private var activeRideId: Long = 0L
    private var activeDriverId: Long = 0L

    override fun onCreate() {
        super.onCreate()
        fusedClient = LocationServices.getFusedLocationProviderClient(this)
        ensureNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                stopLocationUpdates()
                stopForeground(STOP_FOREGROUND_REMOVE)
                stopSelf()
                return START_NOT_STICKY
            }
            ACTION_START -> {
                val rideId = intent.getLongExtra(EXTRA_RIDE_ID, 0L)
                val driverId = intent.getLongExtra(EXTRA_DRIVER_ID, 0L)
                if (rideId <= 0L || driverId <= 0L || !DriverLocationTracker.hasLocationPermission(this)) {
                    stopSelf()
                    return START_NOT_STICKY
                }
                activeRideId = rideId
                activeDriverId = driverId
                val notification = buildNotification()
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    startForeground(
                        NOTIFICATION_ID,
                        notification,
                        ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION
                    )
                } else {
                    startForeground(NOTIFICATION_ID, notification)
                }
                startLocationUpdates()
            }
        }
        return START_STICKY
    }

    @SuppressLint("MissingPermission")
    private fun startLocationUpdates() {
        stopLocationUpdates()
        val request = LocationRequest.Builder(Priority.PRIORITY_BALANCED_POWER_ACCURACY, 5_000L)
            .setMinUpdateIntervalMillis(3_000L)
            .setMinUpdateDistanceMeters(10f)
            .build()

        val callback = object : LocationCallback() {
            override fun onLocationResult(result: LocationResult) {
                val latest = result.lastLocation ?: return
                dispatchLocation(latest)
            }
        }
        locationCallback = callback
        try {
            fusedClient.requestLocationUpdates(request, callback, Looper.getMainLooper())
            fusedClient.getCurrentLocation(Priority.PRIORITY_BALANCED_POWER_ACCURACY, null)
                .addOnSuccessListener { location ->
                    if (location != null) dispatchLocation(location)
                }
        } catch (e: SecurityException) {
            Log.w(TAG, "Location permission missing", e)
            stopSelf()
        }
    }

    private fun dispatchLocation(location: Location) {
        val rideId = activeRideId
        val driverId = activeDriverId
        if (rideId <= 0L || driverId <= 0L) return
        val repository = (application as TarhalApplication).repository
        val observedAt = maxOf(location.time, System.currentTimeMillis())
        serviceScope.launch {
            repository.updateDriverLocation(
                rideId = rideId,
                driverId = driverId,
                latitude = location.latitude,
                longitude = location.longitude,
                accuracy = if (location.hasAccuracy()) location.accuracy.toDouble() else null,
                heading = if (location.hasBearing()) location.bearing.toDouble() else null,
                speed = if (location.hasSpeed()) location.speed.toDouble() else null,
                observedAtMs = observedAt
            )
        }
    }

    private fun stopLocationUpdates() {
        locationCallback?.let { fusedClient.removeLocationUpdates(it) }
        locationCallback = null
    }

    private fun ensureNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "مشاركة موقع الرحلة",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "يشارك هاتف السائق موقع السيارة مع الراكب حتى نهاية الرحلة."
            }
            val manager = getSystemService(NotificationManager::class.java)
            manager?.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(): Notification {
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle("ترحال · مشاركة موقع الرحلة")
            .setContentText("يشارك هاتفك موقع السيارة مع الراكب حتى نهاية الرحلة.")
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()
    }

    override fun onDestroy() {
        stopLocationUpdates()
        serviceScope.cancel()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    companion object {
        private const val TAG = "DriverLocationService"
        private const val CHANNEL_ID = "tarhal_location_channel"
        private const val NOTIFICATION_ID = 4102
        const val ACTION_START = "com.example.location.START"
        const val ACTION_STOP = "com.example.location.STOP"
        const val EXTRA_RIDE_ID = "extra_ride_id"
        const val EXTRA_DRIVER_ID = "extra_driver_id"
    }
}
