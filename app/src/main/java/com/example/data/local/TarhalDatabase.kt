package com.example.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(
    entities = [
        UserEntity::class,
        DriverApplicationEntity::class,
        RideEntity::class,
        RideLocationEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class TarhalDatabase : RoomDatabase() {
    abstract fun tarhalDao(): TarhalDao

    companion object {
        @Volatile
        private var instance: TarhalDatabase? = null

        fun getInstance(context: Context): TarhalDatabase {
            return instance ?: synchronized(this) {
                instance ?: Room.databaseBuilder(
                    context.applicationContext,
                    TarhalDatabase::class.java,
                    "tarhal_database"
                ).build().also { instance = it }
            }
        }
    }
}
