package com.example.data.local

import androidx.room.Embedded
import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "users",
    indices = [Index(value = ["email"], unique = true)]
)
data class UserEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val name: String? = null,
    val email: String,
    val passwordHash: String,
    val passwordSalt: String,
    val verified: Boolean = false,
    val role: String = ROLE_USER,
    val createdAt: Long = System.currentTimeMillis()
) {
    companion object {
        const val ROLE_USER = "user"
        const val ROLE_ADMIN = "admin"
    }
}

@Entity(
    tableName = "driver_applications",
    indices = [
        Index(value = ["userId"], unique = true),
        Index(value = ["status"])
    ]
)
data class DriverApplicationEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val userId: Long,
    val vehicleId: String,
    val status: String = STATUS_PENDING,
    val reviewedBy: Long? = null,
    val reviewedAt: Long? = null,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
) {
    companion object {
        const val STATUS_PENDING = "pending"
        const val STATUS_APPROVED = "approved"
        const val STATUS_REJECTED = "rejected"
    }
}

@Entity(
    tableName = "rides",
    indices = [
        Index(value = ["status", "vehicleId"]),
        Index(value = ["passengerId", "createdAt"]),
        Index(value = ["driverId", "status"])
    ]
)
data class RideEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val passengerId: Long,
    val driverId: Long? = null,
    val vehicleId: String,
    val origin: String,
    val destination: String,
    val status: String = STATUS_REQUESTED,
    val createdAt: Long = System.currentTimeMillis(),
    val acceptedAt: Long? = null,
    val startedAt: Long? = null,
    val completedAt: Long? = null,
    val cancelledAt: Long? = null,
    val updatedAt: Long = System.currentTimeMillis()
) {
    companion object {
        const val STATUS_REQUESTED = "requested"
        const val STATUS_ACCEPTED = "accepted"
        const val STATUS_IN_PROGRESS = "in_progress"
        const val STATUS_COMPLETED = "completed"
        const val STATUS_CANCELLED = "cancelled"
    }
}

/**
 * Exactly one mutable live-position row per ride; no location history is retained.
 */
@Entity(
    tableName = "ride_locations",
    indices = [Index(value = ["driverId"])]
)
data class RideLocationEntity(
    @PrimaryKey val rideId: Long,
    val driverId: Long,
    val latitude: Double,
    val longitude: Double,
    val accuracy: Double? = null,
    val heading: Double? = null,
    val speed: Double? = null,
    val updatedAt: Long = System.currentTimeMillis()
)

data class DriverApplicationWithUser(
    @Embedded val application: DriverApplicationEntity,
    val userName: String?,
    val userEmail: String?
)

data class RideLiveState(
    val ride: RideEntity,
    val driverName: String?,
    val location: RideLocationEntity?
)
