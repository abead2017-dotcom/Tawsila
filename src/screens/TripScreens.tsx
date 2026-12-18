import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Car,
  ClipboardList,
  Clock,
  Crosshair,
  FolderUp,
  Home,
  Info,
  MapPin,
  Navigation,
  RefreshCw,
  Route,
  Send,
  X,
} from 'lucide-react';
import { TarhalAtlasMap } from '../components/TarhalAtlasMap';
import {
  AuthGate,
  RouteLine,
  TarhalPrimaryButton,
  TarhalScreenHeader,
  VehicleVisual,
} from '../components/TarhalComponents';
import { useTarhal } from '../context/TarhalContext';
import { getVehicleById, isValidVehicleId } from '../data/vehiclesCatalog';
import { exportRideReceiptToDrive } from '../services/googleDriveService';
import type { RideLiveState, RideStatus } from '../types/tarhal';

function rideStatusLabel(status: RideStatus): string {
  switch (status) {
    case 'requested':
      return 'بانتظار سائق';
    case 'accepted':
      return 'قبل السائق الرحلة';
    case 'in_progress':
      return 'الرحلة جارية';
    case 'completed':
      return 'اكتملت الرحلة';
    case 'cancelled':
      return 'أُلغيت الرحلة';
  }
}

export function TripRequestScreen({
  vehicleId,
  onBack,
  onGoHome,
  onOpenAuth,
  onContinueToConfirm,
}: {
  vehicleId: string;
  onBack: () => void;
  onGoHome: () => void;
  onOpenAuth: () => void;
  onContinueToConfirm: (vehicleId: string, origin: string, destination: string) => void;
}) {
  const { currentUser, signInWithGoogle } = useTarhal();
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [errorText, setErrorText] = useState('');

  const proceed = () => {
    const o = origin.trim();
    const d = destination.trim();
    if (!o || !d) {
      setErrorText('أدخل نقطة الانطلاق والوجهة للمتابعة.');
      return;
    }
    if (o.length > 255 || d.length > 255) {
      setErrorText('يجب ألا تتجاوز نقطة الانطلاق أو الوجهة ٢٥٥ حرفًا.');
      return;
    }
    setErrorText('');
    onContinueToConfirm(vehicleId, o, d);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    proceed();
  };

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <AuthGate
          currentUser={currentUser}
          title="طلب رحلة"
          onBack={onBack}
          onOpenAuth={onOpenAuth}
          onGoogleSignIn={signInWithGoogle}
        >
          {() => {
            if (!isValidVehicleId(vehicleId)) {
              return (
                <div className="flex flex-col flex-1">
                  <TarhalScreenHeader
                    title="اختيار المركبة"
                    eyebrow="ترحال"
                    onBack={onGoHome}
                  />
                  <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
                    <AlertCircle
                      className="w-8 h-8 mb-3"
                      style={{ color: 'var(--tarhal-error)' }}
                    />
                    <p className="mb-4 text-[14px]">
                      اختر فئة مركبة صالحة قبل إدخال بيانات الرحلة.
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
              );
            }

            const vehicle = getVehicleById(vehicleId);

            return (
              <form onSubmit={handleSubmit} className="flex flex-col flex-1">
                <TarhalScreenHeader
                  title="تفاصيل الرحلة"
                  eyebrow="الخطوة ٢ من ٣"
                  onBack={onBack}
                />

                <div className="flex-1 px-5.5 py-2 flex flex-col gap-4.5">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-heading font-bold text-[15px] leading-[22px]">
                        بيانات الرحلة
                      </span>
                      <span
                        className="text-[11px] leading-[17px]"
                        style={{ color: 'var(--tarhal-muted)' }}
                      >
                        أين تبدأ وأين تنتهي؟
                      </span>
                    </div>
                    <div
                      className="w-full h-1.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: 'var(--tarhal-track-bg)' }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: '64%',
                          backgroundColor: 'var(--tarhal-primary)',
                        }}
                      />
                    </div>
                  </div>

                  <div
                    className="w-full rounded-[18px] p-3 flex items-center gap-2.5"
                    style={{ backgroundColor: 'var(--tarhal-primary-container)' }}
                  >
                    <VehicleVisual vehicle={vehicle} size="thumbnail" />
                    <div className="flex-1 min-w-0">
                      <p className="font-heading font-bold text-[13px] leading-[19px]">
                        {vehicle.title}
                      </p>
                      <p
                        className="text-[11px] leading-[17px]"
                        style={{ color: 'var(--tarhal-muted)' }}
                      >
                        حتى {vehicle.seats} ركاب
                      </p>
                    </div>
                    <BadgeCheck
                      className="w-5 h-5 shrink-0"
                      style={{ color: 'var(--tarhal-primary)' }}
                    />
                  </div>

                  <div
                    className="w-full rounded-[22px] border p-4 flex flex-col gap-3.5"
                    style={{
                      backgroundColor: 'var(--tarhal-surface)',
                      borderColor: 'var(--tarhal-line)',
                    }}
                  >
                    <h2 className="font-heading font-black text-[15px] leading-[22px]">
                      مسار رحلتك
                    </h2>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="trip-origin"
                        className="font-heading font-bold text-[12px]"
                        style={{ color: 'var(--tarhal-muted)' }}
                      >
                        نقطة الانطلاق
                      </label>
                      <div className="relative flex items-center">
                        <MapPin
                          className="w-5 h-5 absolute right-3.5 pointer-events-none"
                          style={{ color: 'var(--tarhal-primary)' }}
                        />
                        <input
                          id="trip-origin"
                          type="text"
                          value={origin}
                          maxLength={255}
                          onChange={(e) => {
                            setOrigin(e.target.value);
                            setErrorText('');
                          }}
                          placeholder="مثال: وسط المدينة"
                          data-testid="trip_origin_input"
                          className="w-full pr-11 pl-3.5 py-3 rounded-[15px] border text-[15px] outline-none"
                          style={{
                            borderColor: 'var(--tarhal-line)',
                            backgroundColor: 'var(--tarhal-surface)',
                            color: 'var(--tarhal-ink)',
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="trip-destination"
                        className="font-heading font-bold text-[12px]"
                        style={{ color: 'var(--tarhal-muted)' }}
                      >
                        الوجهة
                      </label>
                      <div className="relative flex items-center">
                        <Navigation
                          className="w-5 h-5 absolute right-3.5 pointer-events-none"
                          style={{ color: 'var(--tarhal-secondary)' }}
                        />
                        <input
                          id="trip-destination"
                          type="text"
                          value={destination}
                          maxLength={255}
                          onChange={(e) => {
                            setDestination(e.target.value);
                            setErrorText('');
                          }}
                          placeholder="إلى أين تريد الذهاب؟"
                          data-testid="trip_destination_input"
                          className="w-full pr-11 pl-3.5 py-3 rounded-[15px] border text-[15px] outline-none"
                          style={{
                            borderColor: 'var(--tarhal-line)',
                            backgroundColor: 'var(--tarhal-surface)',
                            color: 'var(--tarhal-ink)',
                          }}
                        />
                      </div>
                    </div>

                    {errorText ? (
                      <p
                        className="text-[11px] leading-[17px]"
                        style={{ color: 'var(--tarhal-error)' }}
                      >
                        {errorText}
                      </p>
                    ) : null}
                  </div>

                  <div
                    className="w-full rounded-[16px] p-3.5 flex items-start gap-2.5"
                    style={{
                      backgroundColor: 'var(--tarhal-secondary-container)',
                    }}
                  >
                    <Info
                      className="w-[19px] h-[19px] shrink-0 mt-0.5"
                      style={{ color: 'var(--tarhal-primary)' }}
                    />
                    <p
                      className="text-[11px] leading-[17px]"
                      style={{ color: 'var(--tarhal-on-secondary-container)' }}
                    >
                      بعد إرسال الطلب سيظهر للسائقين المعتمدين فقط، ويشارك السائق موقعه بعد بدء الرحلة.
                    </p>
                  </div>
                </div>

                <div
                  className="sticky bottom-0 w-full border-t px-5.5 py-3"
                  style={{
                    backgroundColor: 'var(--tarhal-bg)',
                    borderColor: 'var(--tarhal-line)',
                  }}
                >
                  <TarhalPrimaryButton
                    type="submit"
                    title="مراجعة طلب الرحلة"
                    icon={<ArrowLeft className="w-5 h-5" />}
                    testId="review_trip_button"
                  />
                </div>
              </form>
            );
          }}
        </AuthGate>
      </div>
    </div>
  );
}

export function TripConfirmScreen({
  vehicleId,
  origin,
  destination,
  onBack,
  onOpenAuth,
  onRideCreated,
}: {
  vehicleId: string;
  origin: string;
  destination: string;
  onBack: () => void;
  onOpenAuth: () => void;
  onRideCreated: (rideId: string) => void;
}) {
  const { currentUser, signInWithGoogle, createRide } = useTarhal();
  const [pending, setPending] = useState(false);
  const [errorText, setErrorText] = useState('');

  const trimmedOrigin = origin.trim();
  const trimmedDestination = destination.trim();
  const valid =
    isValidVehicleId(vehicleId) &&
    trimmedOrigin.length > 0 &&
    trimmedOrigin.length <= 255 &&
    trimmedDestination.length > 0 &&
    trimmedDestination.length <= 255;
  const vehicle = getVehicleById(vehicleId);

  const submitRide = async () => {
    if (!valid || pending) return;
    setPending(true);
    setErrorText('');
    const result = await createRide(vehicleId, trimmedOrigin, trimmedDestination);
    setPending(false);
    if (result.ok) {
      onRideCreated(result.value);
    } else {
      setErrorText(result.error);
    }
  };

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <AuthGate
          currentUser={currentUser}
          title="مراجعة الرحلة"
          onBack={onBack}
          onOpenAuth={onOpenAuth}
          onGoogleSignIn={signInWithGoogle}
        >
          {() => (
            <div className="flex flex-col flex-1">
              <TarhalScreenHeader
                title="مراجعة الرحلة"
                eyebrow="الخطوة ٣ من ٣"
                onBack={onBack}
              />

              <div className="flex-1 px-5.5 py-3 flex flex-col items-center gap-4.5">
                <div
                  className="p-4 rounded-[20px]"
                  style={{
                    backgroundColor: 'var(--tarhal-primary-container)',
                    color: 'var(--tarhal-primary)',
                  }}
                >
                  <ClipboardList className="w-7 h-7" />
                </div>

                <h2 className="font-heading font-black text-[20px] leading-[28px] text-center">
                  أرسل طلبك للسائقين
                </h2>
                <p
                  className="text-[11px] leading-[17px] text-center"
                  style={{ color: 'var(--tarhal-muted)' }}
                >
                  راجع تفاصيل الرحلة؛ سيظهر طلبك للسائقين المعتمدين من فئة المركبة المختارة.
                </p>

                <div
                  className="w-full rounded-[23px] border p-4 flex flex-col gap-3.5"
                  style={{
                    backgroundColor: 'var(--tarhal-surface)',
                    borderColor: 'var(--tarhal-line)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <VehicleVisual vehicle={vehicle} size="thumbnail" />
                    <div className="flex-1 min-w-0">
                      <p className="font-heading font-bold text-[15px] leading-[22px]">
                        {vehicle.title}
                      </p>
                      <p
                        className="text-[11px] leading-[17px]"
                        style={{ color: 'var(--tarhal-muted)' }}
                      >
                        حتى {vehicle.seats} ركاب
                      </p>
                    </div>
                  </div>

                  <hr style={{ borderColor: 'var(--tarhal-line)' }} />

                  <div className="flex flex-col gap-3">
                    <div>
                      <p
                        className="text-[11px] leading-[17px]"
                        style={{ color: 'var(--tarhal-muted)' }}
                      >
                        الانطلاق
                      </p>
                      <p className="font-heading font-bold text-[13px] leading-[19px]">
                        {trimmedOrigin || '—'}
                      </p>
                    </div>
                    <RouteLine />
                    <div>
                      <p
                        className="text-[11px] leading-[17px]"
                        style={{ color: 'var(--tarhal-muted)' }}
                      >
                        الوجهة
                      </p>
                      <p className="font-heading font-bold text-[13px] leading-[19px]">
                        {trimmedDestination || '—'}
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className="w-full rounded-[18px] border p-4 flex items-start gap-2.5"
                  style={{
                    backgroundColor: 'var(--tarhal-secondary-container)',
                    borderColor: 'var(--tarhal-line)',
                  }}
                >
                  <Info
                    className="w-5 h-5 shrink-0 mt-0.5"
                    style={{ color: 'var(--tarhal-primary)' }}
                  />
                  <div className="flex flex-col gap-1">
                    <p className="font-heading font-bold text-[13px] leading-[19px]">
                      إشعار الرحلة
                    </p>
                    <p className="text-[11px] leading-[17px]">
                      لا يوجد دفع أو تسعير في هذه النسخة. يُشارك موقع السائق معك فقط بعد قبوله الرحلة وبدئها.
                    </p>
                  </div>
                </div>

                {errorText || !valid ? (
                  <div
                    className="w-full rounded-[14px] p-3 flex items-center gap-2"
                    style={{ backgroundColor: 'var(--tarhal-error-surface)' }}
                  >
                    <AlertCircle
                      className="w-5 h-5 shrink-0"
                      style={{ color: 'var(--tarhal-error)' }}
                    />
                    <p
                      className="text-[11px] leading-[17px]"
                      style={{ color: 'var(--tarhal-error)' }}
                    >
                      {errorText ||
                        'بيانات الطلب غير مكتملة؛ أعد اختيار مركبة صالحة وأدخل الانطلاق والوجهة.'}
                    </p>
                  </div>
                ) : null}
              </div>

              <div
                className="sticky bottom-0 w-full border-t px-5.5 py-3 flex flex-col items-center gap-2"
                style={{
                  backgroundColor: 'var(--tarhal-bg)',
                  borderColor: 'var(--tarhal-line)',
                }}
              >
                <TarhalPrimaryButton
                  title={pending ? 'جارٍ إرسال طلب الرحلة…' : 'إرسال طلب الرحلة'}
                  onClick={() => {
                    void submitRide();
                  }}
                  icon={<Send className="w-5 h-5" />}
                  disabled={!valid || pending}
                  testId="submit_ride_button"
                />
                <p
                  className="text-[11px] leading-[17px] text-center"
                  style={{ color: 'var(--tarhal-muted)' }}
                >
                  لن يبدأ تتبع الموقع قبل قبول السائق وبدء الرحلة.
                </p>
              </div>
            </div>
          )}
        </AuthGate>
      </div>
    </div>
  );
}

export function TripsScreen({
  onBack,
  onOpenAuth,
  onOpenLiveRide,
}: {
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenLiveRide: (rideId: string) => void;
}) {
  const { currentUser, myRides, signInWithGoogle } = useTarhal();

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <AuthGate
          currentUser={currentUser}
          title="رحلاتي"
          onBack={onBack}
          onOpenAuth={onOpenAuth}
          onGoogleSignIn={signInWithGoogle}
        >
          {() => (
            <div className="flex flex-col flex-1">
              <TarhalScreenHeader title="رحلاتي" eyebrow="ترحال" onBack={onBack} />
              {myRides.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
                  <Route
                    className="w-10 h-10 mb-3"
                    style={{ color: 'var(--tarhal-primary)' }}
                  />
                  <h2 className="font-heading font-bold text-[18px] leading-[25px] mb-1">
                    لا توجد رحلات بعد
                  </h2>
                  <p
                    className="text-[13px] leading-[20px]"
                    style={{ color: 'var(--tarhal-muted)' }}
                  >
                    ستظهر طلباتك وحالاتها هنا.
                  </p>
                </div>
              ) : (
                <div className="flex-1 px-5 pb-4 flex flex-col gap-3">
                  {myRides.map((ride) => {
                    const vehicle = getVehicleById(ride.vehicleId);
                    return (
                      <button
                        key={ride.id}
                        type="button"
                        onClick={() => onOpenLiveRide(ride.id)}
                        data-testid={`ride_card_${ride.id}`}
                        className="w-full rounded-[21px] border p-4 flex flex-col gap-2.5 text-start cursor-pointer transition-shadow hover:shadow-sm"
                        style={{
                          backgroundColor: 'var(--tarhal-surface)',
                          borderColor: 'var(--tarhal-line)',
                        }}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span
                            className="font-heading font-bold text-[14px] leading-[20px]"
                            style={{ color: 'var(--tarhal-primary)' }}
                          >
                            {rideStatusLabel(ride.status)}
                          </span>
                          <Car
                            className="w-5 h-5"
                            style={{ color: 'var(--tarhal-primary)' }}
                          />
                        </div>
                        <p className="font-heading font-bold text-[15px] leading-[22px]">
                          {vehicle.title}
                        </p>
                        <div className="flex items-center gap-2 w-full">
                          <span
                            className="text-[11px] leading-[17px] flex-1 truncate"
                            style={{ color: 'var(--tarhal-muted)' }}
                          >
                            {ride.origin}
                          </span>
                          <Route
                            className="w-[18px] h-[18px] shrink-0"
                            style={{ color: 'var(--tarhal-secondary)' }}
                          />
                          <span
                            className="text-[11px] leading-[17px] flex-1 text-end truncate"
                            style={{ color: 'var(--tarhal-muted)' }}
                          >
                            {ride.destination}
                          </span>
                        </div>
                        <span
                          className="font-heading font-bold text-[12px] leading-[16px]"
                          style={{ color: 'var(--tarhal-primary)' }}
                        >
                          {ride.status === 'in_progress'
                            ? 'عرض موقع السيارة'
                            : 'عرض تفاصيل الرحلة'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </AuthGate>
      </div>
    </div>
  );
}

export function PassengerLiveScreen({
  rideId,
  onBack,
  onOpenAuth,
}: {
  rideId: string;
  onBack: () => void;
  onOpenAuth: () => void;
}) {
  const {
    currentUser,
    hasDriveAccess,
    signInWithGoogle,
    connectGoogleDrive,
    observeLiveRide,
    cancelRide,
  } = useTarhal();
  const [state, setState] = useState<RideLiveState | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelPending, setCancelPending] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [drivePending, setDrivePending] = useState(false);
  const [driveNotice, setDriveNotice] = useState('');
  const [driveError, setDriveError] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const currentUserId = currentUser?.id ?? null;

  useEffect(() => {
    if (!rideId || !currentUserId) {
      setState(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    return observeLiveRide(
      rideId,
      (next) => {
        setState(next);
        setLoading(false);
      },
      (msg) => {
        setCancelError(msg);
        setLoading(false);
      },
    );
  }, [rideId, currentUserId, observeLiveRide]);

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <AuthGate
          currentUser={currentUser}
          title="متابعة الرحلة"
          onBack={onBack}
          onOpenAuth={onOpenAuth}
          onGoogleSignIn={signInWithGoogle}
        >
          {() => {
            if (loading) {
              return (
                <div className="flex flex-col flex-1">
                  <TarhalScreenHeader
                    title="رحلتك"
                    eyebrow="تحديث تلقائي"
                    onBack={onBack}
                  />
                  <div className="flex-1 flex flex-col items-center justify-center px-6">
                    <p
                      className="font-heading font-bold text-[14px]"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      جارٍ تحميل تفاصيل الرحلة…
                    </p>
                  </div>
                </div>
              );
            }

            if (!state) {
              return (
                <div className="flex flex-col flex-1">
                  <TarhalScreenHeader
                    title="رحلتك"
                    eyebrow="تحديث تلقائي"
                    onBack={onBack}
                  />
                  <div className="flex-1 flex flex-col items-center justify-center px-6">
                    <p className="font-heading font-bold text-[15px] mb-4">
                      لم نعثر على الرحلة.
                    </p>
                    <div className="w-full max-w-sm">
                      <TarhalPrimaryButton title="العودة" onClick={onBack} />
                    </div>
                  </div>
                </div>
              );
            }

            const { ride, location, driverName } = state;
            const vehicle = getVehicleById(ride.vehicleId);
            const ageSeconds = location
              ? Math.floor((nowMs - location.updatedAt) / 1000)
              : null;
            const clockSkew = ageSeconds !== null && ageSeconds < -10;
            const stale = ageSeconds !== null && ageSeconds > 20;
            const locationWarning = clockSkew || stale;

            const formattedTime = location
              ? new Intl.DateTimeFormat('ar', {
                  hour: 'numeric',
                  minute: '2-digit',
                  second: '2-digit',
                }).format(new Date(location.updatedAt))
              : '';

            const handleExportToDrive = async () => {
              setDriveError('');
              setDriveNotice('');
              if (!hasDriveAccess) {
                const authRes = await connectGoogleDrive();
                if (!authRes.ok) {
                  setDriveError(authRes.error);
                  return;
                }
              }
              setDrivePending(true);
              const res = await exportRideReceiptToDrive(ride, vehicle.title);
              setDrivePending(false);
              if (res.ok) {
                setDriveNotice(`تم حفظ "${res.value.name}" في Google Drive.`);
              } else {
                setDriveError(res.error);
              }
            };

            return (
              <div className="flex flex-col flex-1">
                <TarhalScreenHeader
                  title="رحلتك"
                  eyebrow="تحديث تلقائي"
                  onBack={onBack}
                />

                <div className="flex-1 px-5 py-2 flex flex-col gap-3.5">
                  <div
                    className="w-full rounded-[19px] p-4 flex items-center gap-3"
                    style={{ backgroundColor: 'var(--tarhal-primary-container)' }}
                  >
                    {ride.status === 'in_progress' ? (
                      <Crosshair
                        className="w-[26px] h-[26px] shrink-0"
                        style={{ color: 'var(--tarhal-primary)' }}
                      />
                    ) : (
                      <Clock
                        className="w-[26px] h-[26px] shrink-0"
                        style={{ color: 'var(--tarhal-primary)' }}
                      />
                    )}
                    <div className="flex flex-col gap-0.5">
                      <p
                        className="font-heading font-black text-[15px] leading-[22px]"
                        style={{ color: 'var(--tarhal-on-primary-container)' }}
                      >
                        {rideStatusLabel(ride.status)}
                      </p>
                      <p
                        className="text-[11px] leading-[17px]"
                        style={{ color: 'var(--tarhal-muted)' }}
                      >
                        {vehicle.title}
                      </p>
                      {ride.driverId !== null ? (
                        <p className="text-[11px] leading-[17px] font-bold">
                          السائق: {driverName || 'سائق ترحال'}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {ride.status === 'in_progress' && location ? (
                    <TarhalAtlasMap
                      location={location}
                      origin={ride.origin}
                      destination={ride.destination}
                    />
                  ) : (
                    <div
                      className="w-full h-[230px] rounded-[24px] p-6 flex flex-col items-center justify-center text-center"
                      style={{ backgroundColor: 'var(--tarhal-surface-variant)' }}
                    >
                      <Route
                        className="w-9 h-9 mb-2.5"
                        style={{ color: 'var(--tarhal-primary)' }}
                      />
                      <p className="font-heading font-black text-[13px] leading-[19px] mb-1.5">
                        {ride.status === 'completed' || ride.status === 'cancelled'
                          ? 'انتهت مشاركة الموقع لهذه الرحلة'
                          : ride.status === 'in_progress'
                            ? 'بانتظار أول موقع من السائق'
                            : 'تظهر الخريطة عند بدء الرحلة'}
                      </p>
                      <p
                        className="text-[11px] leading-[17px]"
                        style={{ color: 'var(--tarhal-muted)' }}
                      >
                        لا يُشارك موقع السيارة قبل بدء السائق للرحلة.
                      </p>
                    </div>
                  )}

                  {location ? (
                    <div
                      className="rounded-[20px] px-3 py-2 flex items-center gap-2 w-fit"
                      style={{
                        backgroundColor: locationWarning
                          ? 'var(--tarhal-error-surface)'
                          : 'var(--tarhal-primary-container)',
                      }}
                    >
                      <RefreshCw
                        className="w-[18px] h-[18px]"
                        style={{
                          color: locationWarning
                            ? 'var(--tarhal-error)'
                            : 'var(--tarhal-primary)',
                        }}
                      />
                      <span
                        className="font-heading font-bold text-[11px] leading-[15px]"
                        style={{
                          color: locationWarning
                            ? 'var(--tarhal-error)'
                            : 'var(--tarhal-on-primary-container)',
                        }}
                      >
                        {clockSkew
                          ? 'توقيت جهاز السائق غير متزامن؛ حداثة الموقع غير مؤكدة'
                          : stale
                            ? `آخر تحديث منذ ${ageSeconds} ثانية`
                            : `آخر تحديث · ${formattedTime}`}
                      </span>
                    </div>
                  ) : null}

                  <div
                    className="w-full rounded-[19px] border p-4 flex flex-col gap-2"
                    style={{
                      backgroundColor: 'var(--tarhal-surface)',
                      borderColor: 'var(--tarhal-line)',
                    }}
                  >
                    <p
                      className="text-[11px] leading-[17px]"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      الانطلاق
                    </p>
                    <p className="font-heading font-bold text-[13px] leading-[19px]">
                      {ride.origin}
                    </p>
                    <hr
                      className="my-1"
                      style={{ borderColor: 'var(--tarhal-line)' }}
                    />
                    <p
                      className="text-[11px] leading-[17px]"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      الوجهة
                    </p>
                    <p className="font-heading font-bold text-[13px] leading-[19px]">
                      {ride.destination}
                    </p>
                  </div>

                  {/* Export Ride Receipt to Google Drive */}
                  <button
                    type="button"
                    disabled={drivePending}
                    onClick={() => {
                      void handleExportToDrive();
                    }}
                    data-testid="export_ride_drive_button"
                    className="w-full min-h-[50px] px-4 py-3 rounded-[16px] border flex items-center justify-center gap-2 font-heading font-bold text-[13px] cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: 'var(--tarhal-surface)',
                      borderColor: 'var(--tarhal-primary)',
                      color: 'var(--tarhal-primary)',
                    }}
                  >
                    <FolderUp className="w-4 h-4" />
                    <span>
                      {drivePending
                        ? 'جارٍ الحفظ في Google Drive…'
                        : 'حفظ ملخص الرحلة في Google Drive'}
                    </span>
                  </button>

                  {driveNotice ? (
                    <p
                      className="text-[11px] leading-[17px] text-center"
                      style={{ color: 'var(--tarhal-primary)' }}
                    >
                      {driveNotice}
                    </p>
                  ) : null}

                  {driveError ? (
                    <p
                      className="text-[11px] leading-[17px] text-center"
                      style={{ color: 'var(--tarhal-error)' }}
                    >
                      {driveError}
                    </p>
                  ) : null}

                  {cancelError ? (
                    <p
                      className="text-[11px] leading-[17px]"
                      style={{ color: 'var(--tarhal-error)' }}
                    >
                      {cancelError}
                    </p>
                  ) : null}

                  {ride.status === 'requested' || ride.status === 'accepted' ? (
                    <TarhalPrimaryButton
                      title={cancelPending ? 'جارٍ إلغاء الرحلة…' : 'إلغاء الرحلة'}
                      onClick={() => {
                        void (async () => {
                          setCancelPending(true);
                          setCancelError('');
                          const res = await cancelRide(ride.id);
                          setCancelPending(false);
                          if (!res.ok) {
                            setCancelError(res.error);
                          }
                        })();
                      }}
                      icon={<X className="w-5 h-5" />}
                      disabled={cancelPending}
                      isDestructive
                      testId="cancel_ride_button"
                    />
                  ) : null}

                  <p
                    className="text-[11px] leading-[17px] text-center pb-4"
                    style={{ color: 'var(--tarhal-muted)' }}
                  >
                    يُشارك السائق موقعه لهذه الرحلة فقط، ويتوقف التتبع عند انتهائها.
                  </p>
                </div>
              </div>
            );
          }}
        </AuthGate>
      </div>
    </div>
  );
}
