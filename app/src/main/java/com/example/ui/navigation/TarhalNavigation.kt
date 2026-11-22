package com.example.ui.navigation

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.systemBars
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.FormatListBulleted
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.NavigationRailItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavDestination.Companion.hasRoute
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.toRoute
import com.example.ui.components.BrandMark
import com.example.ui.screens.AccountScreen
import com.example.ui.screens.AdminDriversScreen
import com.example.ui.screens.AuthScreen
import com.example.ui.screens.DeleteAccountScreen
import com.example.ui.screens.DriverActiveRideScreen
import com.example.ui.screens.DriverApplyScreen
import com.example.ui.screens.DriverRequestsScreen
import com.example.ui.screens.HomeScreen
import com.example.ui.screens.PassengerLiveScreen
import com.example.ui.screens.PrivacyPolicyScreen
import com.example.ui.screens.TripConfirmScreen
import com.example.ui.screens.TripRequestScreen
import com.example.ui.screens.TripsScreen
import com.example.ui.screens.VehicleDetailScreen
import com.example.ui.viewmodel.TarhalViewModel
import kotlinx.serialization.Serializable

@Serializable object HomeRoute
@Serializable object TripsRoute
@Serializable data class VehicleDetailRoute(val vehicleId: String)
@Serializable data class TripRequestRoute(val vehicleId: String)
@Serializable data class TripConfirmRoute(val vehicleId: String, val origin: String, val destination: String)
@Serializable data class TripLiveRoute(val rideId: Long)
@Serializable object AuthRoute
@Serializable object AccountRoute
@Serializable object DeleteAccountRoute
@Serializable object PrivacyRoute
@Serializable object DriverApplyRoute
@Serializable object DriverRequestsRoute
@Serializable data class DriverActiveRoute(val rideId: Long)
@Serializable object AdminDriversRoute

private data class TopLevelDestination(
    val route: Any,
    val label: String,
    val icon: ImageVector,
    val testTag: String
)

private val topLevelDestinations = listOf(
    TopLevelDestination(
        route = HomeRoute,
        label = "الرئيسية",
        icon = Icons.Rounded.Home,
        testTag = "tab_home"
    ),
    TopLevelDestination(
        route = TripsRoute,
        label = "رحلاتي",
        icon = Icons.AutoMirrored.Rounded.FormatListBulleted,
        testTag = "tab_trips"
    )
)

@Composable
fun TarhalApp(viewModel: TarhalViewModel) {
    val navController = rememberNavController()
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentDestination = backStackEntry?.destination
    val isTopLevel = currentDestination?.let { dest ->
        dest.hasRoute<HomeRoute>() || dest.hasRoute<TripsRoute>()
    } ?: true

    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        val useNavigationRail = maxWidth >= 600.dp

        Scaffold(
            containerColor = MaterialTheme.colorScheme.background,
            contentWindowInsets = WindowInsets.systemBars,
            bottomBar = {
                if (isTopLevel && !useNavigationRail) {
                    NavigationBar(
                        containerColor = MaterialTheme.colorScheme.surface,
                        tonalElevation = 2.dp
                    ) {
                        topLevelDestinations.forEach { destination ->
                            val selected = when (destination.route) {
                                is HomeRoute -> currentDestination?.hasRoute<HomeRoute>() == true
                                is TripsRoute -> currentDestination?.hasRoute<TripsRoute>() == true
                                else -> false
                            }
                            NavigationBarItem(
                                selected = selected,
                                onClick = { navigateToTopLevel(navController, destination.route) },
                                icon = {
                                    Icon(
                                        imageVector = destination.icon,
                                        contentDescription = destination.label
                                    )
                                },
                                label = {
                                    Text(
                                        text = destination.label,
                                        style = MaterialTheme.typography.labelMedium
                                    )
                                },
                                colors = NavigationBarItemDefaults.colors(
                                    selectedIconColor = MaterialTheme.colorScheme.primary,
                                    selectedTextColor = MaterialTheme.colorScheme.primary,
                                    indicatorColor = MaterialTheme.colorScheme.primaryContainer,
                                    unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                                    unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                                ),
                                modifier = Modifier.testTag(destination.testTag)
                            )
                        }
                    }
                }
            }
        ) { innerPadding ->
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .consumeWindowInsets(innerPadding)
            ) {
                if (isTopLevel && useNavigationRail) {
                    NavigationRail(
                        containerColor = MaterialTheme.colorScheme.surface,
                        modifier = Modifier
                            .fillMaxHeight()
                            .statusBarsPadding()
                    ) {
                        Spacer(modifier = Modifier.height(16.dp))
                        BrandMark(size = 40.dp)
                        Spacer(modifier = Modifier.height(24.dp))
                        topLevelDestinations.forEach { destination ->
                            val selected = when (destination.route) {
                                is HomeRoute -> currentDestination?.hasRoute<HomeRoute>() == true
                                is TripsRoute -> currentDestination?.hasRoute<TripsRoute>() == true
                                else -> false
                            }
                            NavigationRailItem(
                                selected = selected,
                                onClick = { navigateToTopLevel(navController, destination.route) },
                                icon = {
                                    Icon(
                                        imageVector = destination.icon,
                                        contentDescription = destination.label
                                    )
                                },
                                label = {
                                    Text(
                                        text = destination.label,
                                        style = MaterialTheme.typography.labelMedium
                                    )
                                },
                                colors = NavigationRailItemDefaults.colors(
                                    selectedIconColor = MaterialTheme.colorScheme.primary,
                                    selectedTextColor = MaterialTheme.colorScheme.primary,
                                    indicatorColor = MaterialTheme.colorScheme.primaryContainer,
                                    unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                                    unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                                ),
                                modifier = Modifier.testTag(destination.testTag)
                            )
                        }
                    }
                }

                Box(modifier = Modifier.weight(1f).fillMaxSize()) {
                    TarhalNavHost(
                        navController = navController,
                        viewModel = viewModel
                    )
                }
            }
        }
    }
}

private fun navigateToTopLevel(navController: NavHostController, route: Any) {
    navController.navigate(route) {
        popUpTo(navController.graph.findStartDestination().id) {
            saveState = true
        }
        launchSingleTop = true
        restoreState = true
    }
}

@Composable
private fun TarhalNavHost(
    navController: NavHostController,
    viewModel: TarhalViewModel
) {
    val currentUser by viewModel.currentUser.collectAsStateWithLifecycle()

    NavHost(
        navController = navController,
        startDestination = HomeRoute,
        modifier = Modifier.fillMaxSize()
    ) {
        composable<HomeRoute> {
            HomeScreen(
                currentUser = currentUser,
                onOpenAccountOrAuth = {
                    if (currentUser != null) {
                        navController.navigate(AccountRoute)
                    } else {
                        navController.navigate(AuthRoute)
                    }
                },
                onOpenTrips = { navigateToTopLevel(navController, TripsRoute) },
                onOpenDriverMode = { navController.navigate(DriverApplyRoute) },
                onOpenPrivacy = { navController.navigate(PrivacyRoute) },
                onOpenAdminDrivers = { navController.navigate(AdminDriversRoute) },
                onOpenVehicleDetail = { vehicleId ->
                    navController.navigate(VehicleDetailRoute(vehicleId))
                }
            )
        }

        composable<TripsRoute> {
            TripsScreen(
                currentUser = currentUser,
                viewModel = viewModel,
                onBack = { navigateToTopLevel(navController, HomeRoute) },
                onOpenAuth = { navController.navigate(AuthRoute) },
                onOpenLiveRide = { rideId ->
                    navController.navigate(TripLiveRoute(rideId))
                }
            )
        }

        composable<VehicleDetailRoute> { entry ->
            val route = entry.toRoute<VehicleDetailRoute>()
            VehicleDetailScreen(
                vehicleId = route.vehicleId,
                onBack = { navController.popBackStack() },
                onContinueToRequest = { vehicleId ->
                    navController.navigate(TripRequestRoute(vehicleId))
                },
                onGoHome = {
                    navController.popBackStack<HomeRoute>(inclusive = false)
                }
            )
        }

        composable<TripRequestRoute> { entry ->
            val route = entry.toRoute<TripRequestRoute>()
            TripRequestScreen(
                currentUser = currentUser,
                vehicleId = route.vehicleId,
                onBack = { navController.popBackStack() },
                onGoHome = {
                    navController.popBackStack<HomeRoute>(inclusive = false)
                },
                onOpenAuth = { navController.navigate(AuthRoute) },
                onContinueToConfirm = { vehicleId, origin, destination ->
                    navController.navigate(
                        TripConfirmRoute(
                            vehicleId = vehicleId,
                            origin = origin,
                            destination = destination
                        )
                    )
                }
            )
        }

        composable<TripConfirmRoute> { entry ->
            val route = entry.toRoute<TripConfirmRoute>()
            TripConfirmScreen(
                currentUser = currentUser,
                vehicleId = route.vehicleId,
                origin = route.origin,
                destination = route.destination,
                viewModel = viewModel,
                onBack = { navController.popBackStack() },
                onOpenAuth = { navController.navigate(AuthRoute) },
                onRideCreated = { rideId ->
                    navController.navigate(TripLiveRoute(rideId)) {
                        popUpTo<HomeRoute> { inclusive = false }
                    }
                }
            )
        }

        composable<TripLiveRoute> { entry ->
            val route = entry.toRoute<TripLiveRoute>()
            PassengerLiveScreen(
                currentUser = currentUser,
                rideId = route.rideId,
                viewModel = viewModel,
                onBack = { navController.popBackStack() },
                onOpenAuth = { navController.navigate(AuthRoute) }
            )
        }

        composable<AuthRoute> {
            AuthScreen(
                viewModel = viewModel,
                onBack = { navController.popBackStack() },
                onOpenPrivacy = { navController.navigate(PrivacyRoute) },
                onAuthenticated = { navController.popBackStack() }
            )
        }

        composable<AccountRoute> {
            AccountScreen(
                currentUser = currentUser,
                viewModel = viewModel,
                onBack = { navController.popBackStack() },
                onOpenAuth = { navController.navigate(AuthRoute) },
                onOpenDeleteAccount = { navController.navigate(DeleteAccountRoute) },
                onOpenPrivacy = { navController.navigate(PrivacyRoute) },
                onLoggedOut = {
                    navController.popBackStack<HomeRoute>(inclusive = false)
                }
            )
        }

        composable<DeleteAccountRoute> {
            DeleteAccountScreen(
                currentUser = currentUser,
                viewModel = viewModel,
                onBack = { navController.popBackStack() },
                onOpenAuth = { navController.navigate(AuthRoute) },
                onDeleted = {
                    navController.popBackStack<HomeRoute>(inclusive = false)
                }
            )
        }

        composable<PrivacyRoute> {
            PrivacyPolicyScreen(
                onBack = { navController.popBackStack() }
            )
        }

        composable<DriverApplyRoute> {
            DriverApplyScreen(
                currentUser = currentUser,
                viewModel = viewModel,
                onBack = { navController.popBackStack() },
                onOpenAuth = { navController.navigate(AuthRoute) },
                onOpenDriverRequests = { navController.navigate(DriverRequestsRoute) }
            )
        }

        composable<DriverRequestsRoute> {
            DriverRequestsScreen(
                currentUser = currentUser,
                viewModel = viewModel,
                onBack = { navController.popBackStack() },
                onOpenAuth = { navController.navigate(AuthRoute) },
                onOpenApply = {
                    navController.navigate(DriverApplyRoute) {
                        popUpTo<DriverApplyRoute> { inclusive = true }
                    }
                },
                onOpenActiveRide = { rideId ->
                    navController.navigate(DriverActiveRoute(rideId))
                }
            )
        }

        composable<DriverActiveRoute> { entry ->
            val route = entry.toRoute<DriverActiveRoute>()
            DriverActiveRideScreen(
                currentUser = currentUser,
                rideId = route.rideId,
                viewModel = viewModel,
                onBack = { navController.popBackStack() },
                onOpenAuth = { navController.navigate(AuthRoute) },
                onRideCompleted = {
                    navController.popBackStack<DriverRequestsRoute>(inclusive = false)
                }
            )
        }

        composable<AdminDriversRoute> {
            AdminDriversScreen(
                currentUser = currentUser,
                viewModel = viewModel,
                onBack = { navController.popBackStack() },
                onOpenAuth = { navController.navigate(AuthRoute) }
            )
        }
    }
}
