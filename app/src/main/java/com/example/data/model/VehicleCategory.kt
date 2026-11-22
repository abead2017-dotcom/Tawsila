package com.example.data.model

import androidx.annotation.DrawableRes
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AirportShuttle
import androidx.compose.material.icons.rounded.DirectionsBus
import androidx.compose.material.icons.rounded.DirectionsCar
import androidx.compose.material.icons.rounded.FamilyRestroom
import androidx.compose.material.icons.rounded.Terrain
import androidx.compose.ui.graphics.vector.ImageVector
import com.example.R

enum class VehicleId(val id: String) {
    ECONOMY("economy"),
    FAMILY("family"),
    FOUR_BY_FOUR("4x4"),
    VAN("van"),
    BUS("bus");

    companion object {
        fun fromId(raw: String?): VehicleId? = entries.firstOrNull { it.id == raw }
    }
}

data class VehicleCategory(
    val id: VehicleId,
    val name: String,
    val title: String,
    val seats: Int,
    val description: String,
    val suitableFor: String,
    val features: List<String>,
    val icon: ImageVector,
    @param:DrawableRes val imageRes: Int
)

object VehiclesCatalog {
    val all: List<VehicleCategory> = listOf(
        VehicleCategory(
            id = VehicleId.ECONOMY,
            name = "اقتصادية",
            title = "المركبة الاقتصادية",
            seats = 4,
            description = "خيار عملي للمشاوير اليومية والتنقل الخفيف.",
            suitableFor = "مشاوير المدينة والرحلات القصيرة",
            features = listOf("مكيّف", "مقاعد مريحة", "حجم مناسب للمدينة"),
            icon = Icons.Rounded.DirectionsCar,
            imageRes = R.drawable.vehicle_economic
        ),
        VehicleCategory(
            id = VehicleId.FAMILY,
            name = "عائلية",
            title = "المركبة العائلية",
            seats = 6,
            description = "مساحة أوسع للعائلة وأغراض الرحلة.",
            suitableFor = "مشاوير العائلة والتنقل اليومي",
            features = listOf("مساحة داخلية أوسع", "مقاعد إضافية", "تكييف مريح"),
            icon = Icons.Rounded.FamilyRestroom,
            imageRes = R.drawable.vehicle_family
        ),
        VehicleCategory(
            id = VehicleId.FOUR_BY_FOUR,
            name = "دفع رباعي",
            title = "مركبة دفع رباعي",
            seats = 5,
            description = "ثبات ومساحة لرحلات الطرق المتنوعة.",
            suitableFor = "الرحلات الطويلة والطرق المتنوعة",
            features = listOf("ارتفاع مناسب", "مساحة للأمتعة", "ملائمة للرحلات"),
            icon = Icons.Rounded.Terrain,
            imageRes = R.drawable.vehicle_4x4
        ),
        VehicleCategory(
            id = VehicleId.VAN,
            name = "فان",
            title = "فان للركاب",
            seats = 10,
            description = "يتسع للمجموعات الصغيرة مع مساحة إضافية.",
            suitableFor = "تنقل المجموعات الصغيرة",
            features = listOf("سعة أكبر", "مساحة للأمتعة", "سهولة الصعود"),
            icon = Icons.Rounded.AirportShuttle,
            imageRes = R.drawable.vehicle_van
        ),
        VehicleCategory(
            id = VehicleId.BUS,
            name = "حافلة",
            title = "حافلة ركاب",
            seats = 30,
            description = "مساحة مناسبة للمجموعات والرحلات المشتركة.",
            suitableFor = "المجموعات والرحلات الجماعية",
            features = listOf("سعة كبيرة", "مقاعد متعددة", "مناسبة للرحلات الجماعية"),
            icon = Icons.Rounded.DirectionsBus,
            imageRes = R.drawable.vehicle_bus
        )
    )

    fun isValidId(id: String?): Boolean = VehicleId.fromId(id) != null

    fun getById(id: String?): VehicleCategory =
        all.firstOrNull { it.id.id == id } ?: all.first()
}
