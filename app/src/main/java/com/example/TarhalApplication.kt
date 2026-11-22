package com.example

import android.app.Application
import com.example.data.local.TarhalDatabase
import com.example.data.repository.TarhalRepository

class TarhalApplication : Application() {
    val database: TarhalDatabase by lazy { TarhalDatabase.getInstance(this) }
    val repository: TarhalRepository by lazy {
        TarhalRepository(database.tarhalDao(), this)
    }
}
