import {
  AlertCircle,
  Armchair,
  ArrowLeft,
  CheckCircle2,
  Home,
  MapPin,
  Users,
} from 'lucide-react';
import {
  TarhalPrimaryButton,
  TarhalScreenHeader,
  TarhalTag,
  VehicleVisual,
} from '../components/TarhalComponents';
import { getVehicleById, isValidVehicleId } from '../data/vehiclesCatalog';

export function VehicleDetailScreen({
  vehicleId,
  onBack,
  onContinueToRequest,
  onGoHome,
}: {
  vehicleId: string;
  onBack: () => void;
  onContinueToRequest: (vehicleId: string) => void;
  onGoHome: () => void;
}) {
  const valid = isValidVehicleId(vehicleId);
  const vehicle = getVehicleById(vehicleId);

  if (!valid) {
    return (
      <div
        className="w-full min-h-full flex justify-center"
        style={{ backgroundColor: 'var(--tarhal-bg)' }}
      >
        <div className="w-full max-w-[600px] flex flex-col min-h-full">
          <TarhalScreenHeader
            title="تفاصيل المركبة"
            eyebrow="اختيارك، بطريقتك"
            onBack={onGoHome}
          />
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <AlertCircle
              className="w-9 h-9 mb-3"
              style={{ color: 'var(--tarhal-error)' }}
            />
            <p
              className="font-heading font-bold text-[15px] leading-[22px] mb-4"
              style={{ color: 'var(--tarhal-ink)' }}
            >
              تعذر العثور على فئة المركبة المطلوبة.
            </p>
            <div className="w-full max-w-sm">
              <TarhalPrimaryButton
                title="العودة لاختيار المركبة"
                onClick={onGoHome}
                icon={<Home className="w-5 h-5" />}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <TarhalScreenHeader
          title="تفاصيل المركبة"
          eyebrow="اختيارك، بطريقتك"
          onBack={onBack}
        />

        <div className="flex-1 flex flex-col gap-4.5 pb-5 px-5.5">
          <VehicleVisual vehicle={vehicle} size="hero" />

          <div className="flex flex-col items-start gap-2">
            <TarhalTag text={vehicle.name} />
            <h2
              className="font-heading font-black text-[24px] leading-[32px]"
              style={{ color: 'var(--tarhal-ink)' }}
            >
              {vehicle.title}
            </h2>
            <p
              className="text-[13px] leading-[20px]"
              style={{ color: 'var(--tarhal-muted)' }}
            >
              {vehicle.description}
            </p>
          </div>

          {/* Capacity Card */}
          <div
            className="w-full rounded-[20px] border p-4 flex items-center gap-3"
            style={{
              backgroundColor: 'var(--tarhal-surface)',
              borderColor: 'var(--tarhal-line)',
            }}
          >
            <div
              className="p-2.5 rounded-[15px]"
              style={{
                backgroundColor: 'var(--tarhal-primary-container)',
                color: 'var(--tarhal-primary)',
              }}
            >
              <Users className="w-6 h-6" />
            </div>
            <div className="flex-1 flex flex-col gap-0.5">
              <span
                className="text-[11px] leading-[17px]"
                style={{ color: 'var(--tarhal-muted)' }}
              >
                السعة التقريبية
              </span>
              <span
                className="font-heading font-extrabold text-[15px] leading-[22px]"
                style={{ color: 'var(--tarhal-ink)' }}
              >
                حتى {vehicle.seats} ركاب
              </span>
            </div>
            <Armchair
              className="w-6 h-6"
              style={{ color: 'var(--tarhal-secondary)' }}
            />
          </div>

          {/* Suitable For Card */}
          <div
            className="w-full rounded-[20px] border p-4 flex flex-col gap-3"
            style={{
              backgroundColor: 'var(--tarhal-surface)',
              borderColor: 'var(--tarhal-line)',
            }}
          >
            <h3
              className="font-heading font-extrabold text-[13px] leading-[19px]"
              style={{ color: 'var(--tarhal-ink)' }}
            >
              مناسبة لـ
            </h3>
            <div className="flex items-center gap-2.5">
              <div
                className="p-2 rounded-[13px]"
                style={{
                  backgroundColor: 'var(--tarhal-primary-container)',
                  color: 'var(--tarhal-primary)',
                }}
              >
                <MapPin className="w-[19px] h-[19px]" />
              </div>
              <span
                className="text-[13px] leading-[20px] font-semibold"
                style={{ color: 'var(--tarhal-ink)' }}
              >
                {vehicle.suitableFor}
              </span>
            </div>
          </div>

          {/* Features Card */}
          <div
            className="w-full rounded-[20px] border p-4 flex flex-col gap-2.5"
            style={{
              backgroundColor: 'var(--tarhal-surface)',
              borderColor: 'var(--tarhal-line)',
            }}
          >
            <h3
              className="font-heading font-extrabold text-[13px] leading-[19px]"
              style={{ color: 'var(--tarhal-ink)' }}
            >
              مزايا أساسية
            </h3>
            {vehicle.features.map((feature) => (
              <div key={feature} className="flex items-center gap-2.5">
                <CheckCircle2
                  className="w-[18px] h-[18px] shrink-0"
                  style={{ color: 'var(--tarhal-primary)' }}
                />
                <span
                  className="text-[13px] leading-[20px]"
                  style={{ color: 'var(--tarhal-ink)' }}
                >
                  {feature}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div
          className="sticky bottom-0 w-full border-t px-5.5 py-3 flex flex-col items-center gap-2"
          style={{
            backgroundColor: 'var(--tarhal-bg)',
            borderColor: 'var(--tarhal-line)',
          }}
        >
          <TarhalPrimaryButton
            title="متابعة الرحلة"
            onClick={() => onContinueToRequest(vehicle.id)}
            icon={<ArrowLeft className="w-5 h-5" />}
            testId="continue_to_request_button"
          />
          <p
            className="text-[11px] leading-[17px]"
            style={{ color: 'var(--tarhal-muted)' }}
          >
            أدخل وجهتك في الخطوة التالية
          </p>
        </div>
      </div>
    </div>
  );
}
