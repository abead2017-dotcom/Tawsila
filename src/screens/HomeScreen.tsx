import { useState } from 'react';
import {
  ArrowLeft,
  Car,
  CheckCircle2,
  Compass,
  FolderOpen,
  List,
  Navigation,
  Route,
  Shield,
  UserCheck,
  UserCircle2,
} from 'lucide-react';
import {
  BrandMark,
  RouteLine,
  SectionHeading,
  TarhalTag,
  VehicleCategoryIcon,
  VehicleVisual,
} from '../components/TarhalComponents';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useTarhal } from '../context/TarhalContext';
import { getVehicleById, VEHICLES_CATALOG } from '../data/vehiclesCatalog';

export function HomeScreen({
  onOpenAccountOrAuth,
  onOpenTrips,
  onOpenDrive,
  onOpenDriverMode,
  onOpenPrivacy,
  onOpenAdminDrivers,
  onOpenVehicleDetail,
}: {
  onOpenAccountOrAuth: () => void;
  onOpenTrips: () => void;
  onOpenDrive: () => void;
  onOpenDriverMode: () => void;
  onOpenPrivacy: () => void;
  onOpenAdminDrivers: () => void;
  onOpenVehicleDetail: (vehicleId: string) => void;
}) {
  const { currentUser } = useTarhal();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    VEHICLES_CATALOG[0].id,
  );
  const selectedVehicle = getVehicleById(selectedVehicleId);

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] px-5 py-3 flex flex-col gap-5">
        {/* Top Brand Bar */}
        <div className="flex items-center justify-between w-full">
          <div className="flex flex-col gap-0.5">
            <h1
              className="font-heading font-black text-[20px] leading-[28px]"
              style={{ color: 'var(--tarhal-ink)' }}
            >
              ترحال
            </h1>
            <p
              className="text-[11px] leading-[17px]"
              style={{ color: 'var(--tarhal-muted)' }}
            >
              مشوارك يبدأ من هنا
            </p>
          </div>
          <BrandMark size={46} />
        </div>

        {/* Hero Card */}
        <section
          className="relative w-full min-h-[186px] rounded-[28px] p-5 overflow-hidden"
          style={{ backgroundColor: 'var(--tarhal-primary-dark)' }}
        >
          <div className="w-[86%] flex flex-col items-start gap-2.5">
            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full"
              style={{ backgroundColor: 'var(--tarhal-primary-container)' }}
            >
              <Route
                className="w-3.5 h-3.5"
                style={{ color: 'var(--tarhal-primary)' }}
              />
              <span
                className="font-heading font-bold text-[11px] leading-[15px]"
                style={{ color: 'var(--tarhal-on-primary-container)' }}
              >
                اختيار يناسب رحلتك
              </span>
            </div>

            <h2 className="font-heading font-black text-[28px] leading-[36px] text-white whitespace-pre-line">
              {'وين نوصلك\nاليوم؟'}
            </h2>

            <p className="text-[11px] leading-[17px] text-white/85">
              اختر المركبة المناسبة، ورتّب تفاصيل مشوارك بخطوات بسيطة.
            </p>
          </div>

          <div className="absolute bottom-5 left-5 flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-white" />
            <svg width="30" height="4" viewBox="0 0 30 4">
              <line
                x1="0"
                y1="2"
                x2="30"
                y2="2"
                stroke="rgba(255,255,255,0.7)"
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />
            </svg>
            <Navigation
              className="w-[22px] h-[22px]"
              style={{ color: 'var(--tarhal-secondary)' }}
            />
          </div>
        </section>

        {/* Quick Actions Grid */}
        <div className="flex flex-wrap gap-2 w-full">
          <QuickActionChip
            label={currentUser ? 'حسابي' : 'تسجيل الدخول'}
            icon={<UserCircle2 className="w-[18px] h-[18px]" />}
            onClick={onOpenAccountOrAuth}
            testId="quick_action_account"
          />
          <QuickActionChip
            label="رحلاتي"
            icon={<List className="w-[18px] h-[18px]" />}
            onClick={onOpenTrips}
            testId="quick_action_trips"
          />
          <QuickActionChip
            label="وضع السائق"
            icon={<Car className="w-[18px] h-[18px]" />}
            onClick={onOpenDriverMode}
            testId="quick_action_driver"
          />
          <QuickActionChip
            label="الخصوصية"
            icon={<Shield className="w-[18px] h-[18px]" />}
            onClick={onOpenPrivacy}
            testId="quick_action_privacy"
          />
          <QuickActionChip
            label="اعتماد السائقين"
            icon={<UserCheck className="w-[18px] h-[18px]" />}
            onClick={onOpenAdminDrivers}
            testId="quick_action_admin"
          />
          <QuickActionChip
            label="ملفات Drive"
            icon={<FolderOpen className="w-[18px] h-[18px]" />}
            onClick={onOpenDrive}
            testId="quick_action_drive"
          />
          <PWAInstallButton />
        </div>

        {/* Vehicle Category Picker */}
        <div className="flex flex-col gap-3 w-full">
          <SectionHeading
            title="اختر نوع المركبة"
            subtitle="حدد الفئة الأقرب لاحتياجك"
          />
          <div className="flex flex-wrap gap-2 w-full">
            {VEHICLES_CATALOG.map((vehicle) => {
              const isSelected = vehicle.id === selectedVehicleId;
              return (
                <button
                  key={vehicle.id}
                  type="button"
                  onClick={() => setSelectedVehicleId(vehicle.id)}
                  data-testid={`vehicle_chip_${vehicle.id}`}
                  className="min-h-[48px] px-3.5 py-2.5 rounded-[14px] border flex items-center gap-2 font-heading font-bold text-[12px] leading-[16px] transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--tarhal-primary)'
                      : 'var(--tarhal-surface)',
                    color: isSelected
                      ? 'var(--tarhal-on-primary)'
                      : 'var(--tarhal-ink)',
                    borderColor: isSelected
                      ? 'var(--tarhal-primary)'
                      : 'var(--tarhal-line)',
                  }}
                >
                  <span
                    style={{
                      color: isSelected
                        ? 'var(--tarhal-on-primary)'
                        : 'var(--tarhal-primary)',
                    }}
                  >
                    <VehicleCategoryIcon
                      vehicleId={vehicle.id}
                      className="w-[18px] h-[18px]"
                    />
                  </span>
                  <span>{vehicle.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Vehicle Showcase Card */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onOpenVehicleDetail(selectedVehicle.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenVehicleDetail(selectedVehicle.id);
            }
          }}
          data-testid="selected_vehicle_card"
          className="w-full rounded-[25px] border p-3.5 flex flex-col gap-3.5 text-start cursor-pointer transition-shadow hover:shadow-sm"
          style={{
            backgroundColor: 'var(--tarhal-surface)',
            borderColor: 'var(--tarhal-line)',
          }}
        >
          <div className="flex items-start justify-between gap-2 w-full">
            <div className="flex-1 flex flex-col gap-1">
              <h3
                className="font-heading font-extrabold text-[15px] leading-[22px]"
                style={{ color: 'var(--tarhal-ink)' }}
              >
                {selectedVehicle.title}
              </h3>
              <p
                className="text-[11px] leading-[17px]"
                style={{ color: 'var(--tarhal-muted)' }}
              >
                {selectedVehicle.description}
              </p>
            </div>
            <TarhalTag text={`${selectedVehicle.seats} ركاب`} />
          </div>

          <VehicleVisual vehicle={selectedVehicle} size="card" />

          <div className="flex items-center gap-2">
            <CheckCircle2
              className="w-[17px] h-[17px] shrink-0"
              style={{ color: 'var(--tarhal-primary)' }}
            />
            <span
              className="text-[11px] leading-[17px]"
              style={{ color: 'var(--tarhal-ink)' }}
            >
              {selectedVehicle.suitableFor}
            </span>
          </div>

          <RouteLine compact />

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenVehicleDetail(selectedVehicle.id);
            }}
            data-testid="view_vehicle_details_button"
            className="w-full min-h-[48px] py-3 rounded-[14px] border flex items-center justify-center gap-2 font-heading font-bold text-[14px] leading-[20px] cursor-pointer transition-colors"
            style={{
              borderColor: 'var(--tarhal-primary)',
              color: 'var(--tarhal-primary)',
              backgroundColor: 'transparent',
            }}
          >
            <span>عرض التفاصيل</span>
            <ArrowLeft className="w-[19px] h-[19px]" />
          </button>
        </div>

        {/* Footer Note */}
        <div className="flex items-center justify-center gap-1.5 pb-3 w-full">
          <Compass
            className="w-[17px] h-[17px]"
            style={{ color: 'var(--tarhal-muted)' }}
          />
          <p
            className="text-[11px] leading-[17px]"
            style={{ color: 'var(--tarhal-muted)' }}
          >
            أنشئ رحلة وتابع السيارة بعد قبول السائق.
          </p>
        </div>
      </div>
    </div>
  );
}

function QuickActionChip({
  label,
  icon,
  onClick,
  testId,
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  testId: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={testId}
      className="min-h-[48px] px-3 py-2.5 rounded-[14px] border flex items-center gap-2 cursor-pointer transition-colors"
      style={{
        backgroundColor: 'var(--tarhal-surface)',
        borderColor: 'var(--tarhal-line)',
        color: 'var(--tarhal-ink)',
      }}
    >
      <span style={{ color: 'var(--tarhal-primary)' }}>{icon}</span>
      <span className="font-heading font-bold text-[12px] leading-[16px]">
        {label}
      </span>
    </button>
  );
}
