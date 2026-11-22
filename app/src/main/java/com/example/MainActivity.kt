package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import com.example.ui.navigation.TarhalApp
import com.example.ui.theme.TarhalTheme
import com.example.ui.viewmodel.TarhalViewModel

class MainActivity : ComponentActivity() {
    private val viewModel: TarhalViewModel by viewModels {
        TarhalViewModel.Factory((application as TarhalApplication).repository)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            TarhalTheme {
                TarhalApp(viewModel = viewModel)
            }
        }
    }
}
