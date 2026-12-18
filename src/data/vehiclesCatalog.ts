import type { VehicleCategory, VehicleId } from '../types/tarhal';

export const VEHICLES_CATALOG: VehicleCategory[] = [
  {
    id: 'economy',
    name: 'اقتصادية',
    title: 'المركبة الاقتصادية',
    seats: 4,
    description: 'خيار عملي للمشاوير اليومية والتنقل الخفيف.',
    suitableFor: 'مشاوير المدينة والرحلات القصيرة',
    features: ['مكيّف', 'مقاعد مريحة', 'حجم مناسب للمدينة'],
    imageSrc: '/images/vehicle_economic.png',
  },
  {
    id: 'family',
    name: 'عائلية',
    title: 'المركبة العائلية',
    seats: 6,
    description: 'مساحة أوسع للعائلة وأغراض الرحلة.',
    suitableFor: 'مشاوير العائلة والتنقل اليومي',
    features: ['مساحة داخلية أوسع', 'مقاعد إضافية', 'تكييف مريح'],
    imageSrc: '/images/vehicle_family.png',
  },
  {
    id: '4x4',
    name: 'دفع رباعي',
    title: 'مركبة دفع رباعي',
    seats: 5,
    description: 'ثبات ومساحة لرحلات الطرق المتنوعة.',
    suitableFor: 'الرحلات الطويلة والطرق المتنوعة',
    features: ['ارتفاع مناسب', 'مساحة للأمتعة', 'ملائمة للرحلات'],
    imageSrc: '/images/vehicle_4x4.png',
  },
  {
    id: 'van',
    name: 'فان',
    title: 'فان للركاب',
    seats: 10,
    description: 'يتسع للمجموعات الصغيرة مع مساحة إضافية.',
    suitableFor: 'تنقل المجموعات الصغيرة',
    features: ['سعة أكبر', 'مساحة للأمتعة', 'سهولة الصعود'],
    imageSrc: '/images/vehicle_van.png',
  },
  {
    id: 'bus',
    name: 'حافلة',
    title: 'حافلة ركاب',
    seats: 30,
    description: 'مساحة مناسبة للمجموعات والرحلات المشتركة.',
    suitableFor: 'المجموعات والرحلات الجماعية',
    features: ['سعة كبيرة', 'مقاعد متعددة', 'مناسبة للرحلات الجماعية'],
    imageSrc: '/images/vehicle_bus.png',
  },
];

export function parseVehicleId(raw: string | null | undefined): VehicleId | null {
  if (!raw) return null;
  const found = VEHICLES_CATALOG.find((v) => v.id === raw);
  return found ? found.id : null;
}

export function isValidVehicleId(id: string | null | undefined): id is VehicleId {
  return parseVehicleId(id) !== null;
}

export function getVehicleById(id: string | null | undefined): VehicleCategory {
  return VEHICLES_CATALOG.find((v) => v.id === id) ?? VEHICLES_CATALOG[0];
}
