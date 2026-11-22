package com.example.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import androidx.room.Update
import kotlinx.coroutines.flow.Flow

@Dao
interface TarhalDao {

    // --- Users ---
    @Query("SELECT * FROM users WHERE id = :id LIMIT 1")
    fun observeUserById(id: Long): Flow<UserEntity?>

    @Query("SELECT * FROM users WHERE id = :id LIMIT 1")
    suspend fun getUserById(id: Long): UserEntity?

    @Query("SELECT * FROM users WHERE email = :emailNormalized LIMIT 1")
    suspend fun getUserByEmail(emailNormalized: String): UserEntity?

    @Insert(onConflict = OnConflictStrategy.ABORT)
    suspend fun insertUser(user: UserEntity): Long

    @Update
    suspend fun updateUser(user: UserEntity)

    @Query("DELETE FROM users WHERE id = :userId")
    suspend fun deleteUserById(userId: Long)

    // --- Driver Applications ---
    @Query("SELECT * FROM driver_applications WHERE userId = :userId LIMIT 1")
    fun observeDriverApplicationForUser(userId: Long): Flow<DriverApplicationEntity?>

    @Query("SELECT * FROM driver_applications WHERE userId = :userId LIMIT 1")
    suspend fun getDriverApplicationForUser(userId: Long): DriverApplicationEntity?

    @Query(
        """
        SELECT driver_applications.*, users.name AS userName, users.email AS userEmail
        FROM driver_applications
        INNER JOIN users ON driver_applications.userId = users.id
        ORDER BY driver_applications.createdAt ASC
        """
    )
    fun observeAllDriverApplications(): Flow<List<DriverApplicationWithUser>>

    @Insert(onConflict = OnConflictStrategy.ABORT)
    suspend fun insertDriverApplication(application: DriverApplicationEntity): Long

    @Update
    suspend fun updateDriverApplication(application: DriverApplicationEntity)

    @Query(
        """
        UPDATE driver_applications
        SET status = :decision, reviewedBy = :adminId, reviewedAt = :now, updatedAt = :now
        WHERE id = :applicationId AND status = 'pending'
        """
    )
    suspend fun reviewPendingApplication(
        applicationId: Long,
        decision: String,
        adminId: Long,
        now: Long
    ): Int

    @Query("DELETE FROM driver_applications WHERE userId = :userId")
    suspend fun deleteDriverApplicationByUser(userId: Long)

    // --- Rides ---
    @Insert(onConflict = OnConflictStrategy.ABORT)
    suspend fun insertRide(ride: RideEntity): Long

    @Query("SELECT * FROM rides WHERE passengerId = :passengerId ORDER BY createdAt DESC")
    fun observeRidesForPassenger(passengerId: Long): Flow<List<RideEntity>>

    @Query("SELECT * FROM rides WHERE id = :rideId AND (passengerId = :userId OR driverId = :userId) LIMIT 1")
    fun observeReadableRide(rideId: Long, userId: Long): Flow<RideEntity?>

    @Query("SELECT * FROM rides WHERE id = :rideId AND (passengerId = :userId OR driverId = :userId) LIMIT 1")
    suspend fun getReadableRide(rideId: Long, userId: Long): RideEntity?

    @Query("SELECT * FROM rides WHERE id = :rideId LIMIT 1")
    suspend fun getRideById(rideId: Long): RideEntity?

    @Query(
        """
        SELECT * FROM rides
        WHERE vehicleId = :vehicleId AND status = 'requested' AND driverId IS NULL
        ORDER BY createdAt ASC
        """
    )
    fun observeAvailableRides(vehicleId: String): Flow<List<RideEntity>>

    @Query(
        """
        SELECT * FROM rides
        WHERE driverId = :driverId AND status IN ('accepted', 'in_progress')
        ORDER BY updatedAt DESC
        LIMIT 1
        """
    )
    fun observeCurrentDriverRide(driverId: Long): Flow<RideEntity?>

    @Query(
        """
        SELECT * FROM rides
        WHERE driverId = :driverId AND status IN ('accepted', 'in_progress')
        ORDER BY updatedAt DESC
        LIMIT 1
        """
    )
    suspend fun getCurrentDriverRide(driverId: Long): RideEntity?

    @Query(
        """
        SELECT COUNT(*) FROM rides
        WHERE (passengerId = :userId OR driverId = :userId)
          AND status IN ('accepted', 'in_progress')
        """
    )
    suspend fun countActiveRidesForUser(userId: Long): Int

    @Query(
        """
        UPDATE rides
        SET driverId = :driverId, status = 'accepted', acceptedAt = :now, updatedAt = :now
        WHERE id = :rideId AND vehicleId = :vehicleId AND status = 'requested' AND driverId IS NULL
        """
    )
    suspend fun acceptRequestedRide(
        rideId: Long,
        driverId: Long,
        vehicleId: String,
        now: Long
    ): Int

    @Query(
        """
        UPDATE rides
        SET status = 'in_progress', startedAt = :now, updatedAt = :now
        WHERE id = :rideId AND driverId = :driverId AND status = 'accepted'
        """
    )
    suspend fun startAcceptedRide(rideId: Long, driverId: Long, now: Long): Int

    @Query(
        """
        UPDATE rides
        SET status = 'completed', completedAt = :now, updatedAt = :now
        WHERE id = :rideId AND driverId = :driverId AND status = 'in_progress'
        """
    )
    suspend fun completeInProgressRide(rideId: Long, driverId: Long, now: Long): Int

    @Query(
        """
        UPDATE rides
        SET status = 'cancelled', cancelledAt = :now, updatedAt = :now
        WHERE id = :rideId AND passengerId = :passengerId AND status IN ('requested', 'accepted')
        """
    )
    suspend fun cancelPassengerRide(rideId: Long, passengerId: Long, now: Long): Int

    @Query("UPDATE rides SET driverId = NULL WHERE driverId = :userId")
    suspend fun clearDriverReference(userId: Long)

    @Query("DELETE FROM rides WHERE passengerId = :userId")
    suspend fun deletePassengerRides(userId: Long)

    // --- Ride Locations ---
    @Query("SELECT * FROM ride_locations WHERE rideId = :rideId LIMIT 1")
    fun observeRideLocation(rideId: Long): Flow<RideLocationEntity?>

    @Query("SELECT * FROM ride_locations WHERE rideId = :rideId LIMIT 1")
    suspend fun getRideLocation(rideId: Long): RideLocationEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertRideLocation(location: RideLocationEntity)

    @Query("DELETE FROM ride_locations WHERE rideId = :rideId")
    suspend fun deleteRideLocation(rideId: Long)

    @Query("DELETE FROM ride_locations WHERE driverId = :driverId")
    suspend fun deleteLocationsByDriver(driverId: Long)

    @Query("DELETE FROM ride_locations WHERE rideId IN (SELECT id FROM rides WHERE passengerId = :passengerId)")
    suspend fun deleteLocationsForPassenger(passengerId: Long)

    // --- Atomic Transactions ---
    @Transaction
    suspend fun completeRideAndClearLocation(rideId: Long, driverId: Long, now: Long): Boolean {
        val updated = completeInProgressRide(rideId, driverId, now)
        if (updated == 0) return false
        deleteRideLocation(rideId)
        return true
    }

    @Transaction
    suspend fun cancelRideAndClearLocation(rideId: Long, passengerId: Long, now: Long): Boolean {
        val updated = cancelPassengerRide(rideId, passengerId, now)
        if (updated == 0) return false
        deleteRideLocation(rideId)
        return true
    }

    @Transaction
    suspend fun deleteAccountAtomically(userId: Long) {
        deleteLocationsByDriver(userId)
        deleteLocationsForPassenger(userId)
        clearDriverReference(userId)
        deletePassengerRides(userId)
        deleteDriverApplicationByUser(userId)
        deleteUserById(userId)
    }
}
