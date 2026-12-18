import { useEffect, useState } from 'react';
import {
  Car,
  Check,
  ClipboardCheck,
  Clock,
  Crosshair,
  List,
  Map as MapIcon,
  MapPin,
  Navigation,
  Route,
  Search,
  Send,
} from 'lucide-react';
import { TarhalAtlasMap } from '../components/TarhalAtlasMap';
import {
  AuthGate,
  TarhalPrimaryButton,
  TarhalScreenHeader,
} from '../components/TarhalComponents';
import { useTarhal } from '../context/TarhalContext';
import { getVehicleById, VEHICLES_CATALOG } from '../data/vehiclesCatalog';
import type { RideLiveState } from '../types/tarhal';

export function DriverApplyScreen({
  onBack,
  onOpenAuth,
  onOpenDriverRequests,
}: {
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenDriverRequests: () => void;
}) {
  const { currentUser, driverApplication, signInWithGoogle, submitDriverApplication } =
    useTarhal();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    VEHICLES_CATALOG[0].id,
  );
  const [pending, setPending] = useState(false);
  const [errorText, setErrorText] = useState('');

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <AuthGate
          currentUser={currentUser}
          title="وضع السائق"
          onBack={onBack}
          onOpenAuth={onOpenAuth}
          onGoogleSignIn={signInWithGoogle}
        >
          {() => {
            const approved = driverApplication?.status === 'approved';
            const isPending = driverApplication?.status === 'pending';
            const rejected = driverApplication?.status === 'rejected';

            return (
              <div className="flex flex-col flex-1">
                <TarhalScreenHeader
                  title="وضع السائق"
                  eyebrow="ترحال"
                  onBack={onBack}
                />

                <div className="flex-1 px-5.5 py-3 flex flex-col gap-4.5">
                  <div className="flex flex-col items-center text-center py-3 gap-2.5">
                    <div
                      className="p-4 rounded-[20px]"
                      style={{
                        backgroundColor: 'var(--tarhal-primary-container)',
                        color: 'var(--tarhal-primary)',
                      }}
                    >
                      <Car className="w-8 h-8" />
                    </div>
                    <h2 className="font-heading font-black text-[20px] leading-[28px]">
                      {approved
                        ? 'حسابك سائق معتمد'
                        : isPending
                          ? 'طلبك قيد المراجعة'
                          : rejected
                            ? 'لم يُعتمد طلبك'
                            : 'قدّم طلب الانضمام كسائق'}
                    </h2>
                    <p
                      className="text-[13px] leading-[20px]"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      يوافق مشرف ترحال على السائقين. اختر فئة المركبة التي ستستقبل طلبات رحلاتها.
                    </p>
                  </div>

                  {approved ? (
                    <TarhalPrimaryButton
                      title="عرض الرحلات المتاحة"
                      onClick={onOpenDriverRequests}
                      icon={<List className="w-5 h-5" />}
                      testId="driver_view_requests_button"
                    />
                  ) : isPending ? (
                    <div
                      className="w-full rounded-[18px] p-4 text-center"
                      style={{
                        backgroundColor: 'var(--tarhal-secondary-container)',
                      }}
                    >
                      <p className="font-heading font-bold text-[13px] leading-[19px]">
                        سيظهر وضع السائق هنا بعد مراجعة المشرف.
                      </p>
                    </div>
                  ) : (
                    <>
                      <p className="font-heading font-bold text-[13px] leading-[19px]">
                        فئة المركبة
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {VEHICLES_CATALOG.map((vehicle) => {
                          const selected = vehicle.id === selectedVehicleId;
                          return (
                            <button
                              key={vehicle.id}
                              type="button"
                              onClick={() => setSelectedVehicleId(vehicle.id)}
                              data-testid={`driver_vehicle_chip_${vehicle.id}`}
                              className="min-h-[48px] px-3.5 py-2.5 rounded-[14px] border font-heading font-bold text-[12px] cursor-pointer transition-colors"
                              style={{
                                backgroundColor: selected
                                  ? 'var(--tarhal-primary)'
                                  : 'var(--tarhal-surface)',
                                color: selected
                                  ? 'var(--tarhal-on-primary)'
                                  : 'var(--tarhal-ink)',
                                borderColor: selected
                                  ? 'var(--tarhal-primary)'
                                  : 'var(--tarhal-line)',
                              }}
                            >
                              {vehicle.name}
                            </button>
                          );
                        })}
                      </div>

                      {errorText ? (
                        <p
                          className="text-[11px] leading-[17px]"
                          style={{ color: 'var(--tarhal-error)' }}
                        >
                          {errorText}
                        </p>
                      ) : null}

                      <TarhalPrimaryButton
                        title={pending ? 'جارٍ إرسال الطلب…' : 'إرسال طلب الاعتماد'}
                        onClick={() => {
                          void (async () => {
                            setPending(true);
                            setErrorText('');
                            const res = await submitDriverApplication(selectedVehicleId);
                            setPending(false);
                            if (!res.ok) {
                              setErrorText(res.error);
                            }
                          })();
                        }}
                        icon={<Send className="w-5 h-5" />}
                        disabled={pending}
                        testId="driver_submit_apply_button"
                      />

                      <p
                        className="text-[11px] leading-[17px] text-center"
                        style={{ color: 'var(--tarhal-muted)' }}
                      >
                        لا تظهر طلبات الركاب لك قبل اعتماد المشرف.
                      </p>
                    </>
                  )}
                </div>
              </div>
            );
          }}
        </AuthGate>
      </div>
    </div>
  );
}

export function DriverRequestsScreen({
  onBack,
  onOpenAuth,
  onOpenApply,
  onOpenActiveRide,
}: {
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenApply: () => void;
  onOpenActiveRide: (rideId: string) => void;
}) {
  const {
    currentUser,
    driverApplication,
    currentDriverRide,
    availableDriverRides,
    signInWithGoogle,
    acceptRide,
  } = useTarhal();
  const [acceptPendingId, setAcceptPendingId] = useState<string | null>(null);
  const [acceptError, setAcceptError] = useState('');

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <AuthGate
          currentUser={currentUser}
          title="رحلات السائق"
          onBack={onBack}
          onOpenAuth={onOpenAuth}
          onGoogleSignIn={signInWithGoogle}
        >
          {() => {
            if (driverApplication?.status !== 'approved') {
              return (
                <div className="flex flex-col flex-1">
                  <TarhalScreenHeader
                    title="رحلات متاحة"
                    eyebrow="وضع السائق"
                    onBack={onBack}
                  />
                  <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
                    <h2 className="font-heading font-bold text-[20px] mb-2">
                      اعتماد السائق مطلوب
                    </h2>
                    <p
                      className="text-[13px] mb-4"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      قدّم طلب اعتماد أو انتظر موافقة المشرف.
                    </p>
                    <div className="w-full max-w-sm">
                      <TarhalPrimaryButton
                        title="حالة طلب السائق"
                        onClick={onOpenApply}
                        icon={<ClipboardCheck className="w-5 h-5" />}
                      />
                    </div>
                  </div>
                </div>
              );
            }

            if (currentDriverRide) {
              return (
                <div className="flex flex-col flex-1">
                  <TarhalScreenHeader
                    title="رحلات متاحة"
                    eyebrow="وضع السائق"
                    onBack={onBack}
                  />
                  <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
                    <Clock
                      className="w-10 h-10 mb-3"
                      style={{ color: 'var(--tarhal-primary)' }}
                    />
                    <h2 className="font-heading font-bold text-[20px] mb-1.5">
                      لديك رحلة نشطة
                    </h2>
                    <p
                      className="text-[13px] mb-4"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      أكمل الرحلة الحالية قبل قبول طلب آخر.
                    </p>
                    <div className="w-full max-w-sm">
                      <TarhalPrimaryButton
                        title="فتح الرحلة"
                        onClick={() => onOpenActiveRide(currentDriverRide.id)}
                        icon={<MapIcon className="w-5 h-5" />}
                        testId="driver_open_active_ride_button"
                      />
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div className="flex flex-col flex-1">
                <TarhalScreenHeader
                  title="رحلات متاحة"
                  eyebrow="وضع السائق"
                  onBack={onBack}
                />
                {availableDriverRides.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
                    <Search
                      className="w-10 h-10 mb-3"
                      style={{ color: 'var(--tarhal-primary)' }}
                    />
                    <h2 className="font-heading font-bold text-[18px] mb-1.5">
                      لا توجد طلبات مطابقة الآن
                    </h2>
                    <p
                      className="text-[13px]"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      سنحدّث القائمة تلقائيًا عند وصول طلب جديد.
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 px-5 pb-4 flex flex-col gap-3">
                    {availableDriverRides.map((ride) => {
                      const vehicle = getVehicleById(ride.vehicleId);
                      const isAccepting = acceptPendingId === ride.id;
                      return (
                        <div
                          key={ride.id}
                          className="w-full rounded-[22px] border p-4 flex flex-col gap-2.5"
                          style={{
                            backgroundColor: 'var(--tarhal-surface)',
                            borderColor: 'var(--tarhal-line)',
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-heading font-bold text-[15px]">
                              {vehicle.title}
                            </span>
                            <Car
                              className="w-5 h-5"
                              style={{ color: 'var(--tarhal-primary)' }}
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin
                              className="w-[18px] h-[18px] shrink-0"
                              style={{ color: 'var(--tarhal-primary)' }}
                            />
                            <span
                              className="text-[13px]"
                              style={{ color: 'var(--tarhal-muted)' }}
                            >
                              {ride.origin}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Navigation
                              className="w-[18px] h-[18px] shrink-0"
                              style={{ color: 'var(--tarhal-secondary)' }}
                            />
                            <span
                              className="text-[13px]"
                              style={{ color: 'var(--tarhal-muted)' }}
                            >
                              {ride.destination}
                            </span>
                          </div>
                          {acceptError ? (
                            <p
                              className="text-[11px]"
                              style={{ color: 'var(--tarhal-error)' }}
                            >
                              {acceptError}
                            </p>
                          ) : null}
                          <TarhalPrimaryButton
                            title={isAccepting ? 'جارٍ قبول الرحلة…' : 'قبول الرحلة'}
                            onClick={() => {
                              void (async () => {
                                setAcceptPendingId(ride.id);
                                setAcceptError('');
                                const res = await acceptRide(ride.id);
                                setAcceptPendingId(null);
                                if (res.ok) {
                                  onOpenActiveRide(ride.id);
                                } else {
                                  setAcceptError(res.error);
                                }
                              })();
                            }}
                            icon={<Check className="w-5 h-5" />}
                            disabled={acceptPendingId !== null}
                            testId={`accept_ride_button_${ride.id}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }}
        </AuthGate>
      </div>
    </div>
  );
}

export function DriverActiveRideScreen({
  rideId,
  onBack,
  onOpenAuth,
  onRideCompleted,
}: {
  rideId: string;
  onBack: () => void;
  onOpenAuth: () => void;
  onRideCompleted: () => void;
}) {
  const {
    currentUser,
    signInWithGoogle,
    observeLiveRide,
    startRideAndTracking,
    resumeTracking,
    completeRide,
  } = useTarhal();
  const [state, setState] = useState<RideLiveState | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionPending, setActionPending] = useState(false);
  const [locationError, setLocationError] = useState('');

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
        setLocationError(msg);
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
          title="رحلة السائق"
          onBack={onBack}
          onOpenAuth={onOpenAuth}
          onGoogleSignIn={signInWithGoogle}
        >
          {() => {
            if (loading) {
              return (
                <div className="flex flex-col flex-1">
                  <TarhalScreenHeader
                    title="الرحلة النشطة"
                    eyebrow="وضع السائق"
                    onBack={onBack}
                  />
                  <div className="flex-1 flex items-center justify-center px-6">
                    <p
                      className="font-heading font-bold text-[14px]"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      جارٍ تحميل بيانات الرحلة…
                    </p>
                  </div>
                </div>
              );
            }

            if (!state) {
              return (
                <div className="flex flex-col flex-1">
                  <TarhalScreenHeader
                    title="الرحلة النشطة"
                    eyebrow="وضع السائق"
                    onBack={onBack}
                  />
                  <div className="flex-1 flex items-center justify-center px-6">
                    <p className="font-heading font-bold text-[15px]">
                      لم نعثر على الرحلة.
                    </p>
                  </div>
                </div>
              );
            }

            const { ride, location } = state;
            const formatted = location
              ? new Intl.DateTimeFormat('ar', {
                  hour: 'numeric',
                  minute: '2-digit',
                  second: '2-digit',
                }).format(new Date(location.updatedAt))
              : '';

            return (
              <div className="flex flex-col flex-1">
                <TarhalScreenHeader
                  title="الرحلة النشطة"
                  eyebrow="وضع السائق"
                  onBack={onBack}
                />

                <div className="flex-1 px-5 py-2 flex flex-col gap-3.5">
                  <div
                    className="w-full rounded-[17px] p-3.5 flex items-center gap-2.5"
                    style={{ backgroundColor: 'var(--tarhal-primary-container)' }}
                  >
                    {ride.status === 'in_progress' ? (
                      <Crosshair
                        className="w-5 h-5"
                        style={{ color: 'var(--tarhal-primary)' }}
                      />
                    ) : (
                      <Clock
                        className="w-5 h-5"
                        style={{ color: 'var(--tarhal-primary)' }}
                      />
                    )}
                    <span
                      className="font-heading font-black text-[13px]"
                      style={{ color: 'var(--tarhal-on-primary-container)' }}
                    >
                      {ride.status === 'accepted'
                        ? 'مقبولة · لم تبدأ بعد'
                        : ride.status === 'in_progress'
                          ? 'الرحلة جارية'
                          : ride.status === 'completed'
                            ? 'اكتملت الرحلة'
                            : `حالة الرحلة: ${ride.status}`}
                    </span>
                  </div>

                  {ride.status === 'in_progress' && location ? (
                    <TarhalAtlasMap
                      location={location}
                      origin={ride.origin}
                      destination={ride.destination}
                    />
                  ) : (
                    <div
                      className="w-full h-[210px] rounded-[24px] p-6 flex flex-col items-center justify-center text-center"
                      style={{ backgroundColor: 'var(--tarhal-surface-variant)' }}
                    >
                      <Route
                        className="w-8 h-8 mb-2.5"
                        style={{ color: 'var(--tarhal-primary)' }}
                      />
                      <p className="text-[13px]">
                        {ride.status === 'accepted'
                          ? 'ابدأ الرحلة بعد استقبال الراكب'
                          : 'لا توجد نقطة موقع حديثة بعد'}
                      </p>
                    </div>
                  )}

                  {location ? (
                    <p
                      className="text-[11px]"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      آخر موقع أُرسل عند {formatted}
                    </p>
                  ) : null}

                  <div
                    className="w-full rounded-[19px] border p-4 flex flex-col gap-1.5"
                    style={{
                      backgroundColor: 'var(--tarhal-surface)',
                      borderColor: 'var(--tarhal-line)',
                    }}
                  >
                    <p
                      className="text-[11px]"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      الانطلاق
                    </p>
                    <p className="font-heading font-bold text-[13px] mb-1">
                      {ride.origin}
                    </p>
                    <p
                      className="text-[11px]"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      الوجهة
                    </p>
                    <p className="font-heading font-bold text-[13px]">
                      {ride.destination}
                    </p>
                  </div>

                  {locationError ? (
                    <p
                      className="text-[11px] text-center"
                      style={{ color: 'var(--tarhal-error)' }}
                    >
                      {locationError}
                    </p>
                  ) : null}

                  {ride.status === 'accepted' ? (
                    <TarhalPrimaryButton
                      title={
                        actionPending
                          ? 'جارٍ بدء الرحلة ومشاركة الموقع…'
                          : 'بدء الرحلة ومشاركة الموقع'
                      }
                      onClick={() => {
                        void (async () => {
                          setActionPending(true);
                          setLocationError('');
                          const res = await startRideAndTracking(ride.id);
                          setActionPending(false);
                          if (!res.ok) {
                            setLocationError(res.error);
                          }
                        })();
                      }}
                      icon={<Navigation className="w-5 h-5" />}
                      disabled={actionPending}
                      testId="start_ride_button"
                    />
                  ) : null}

                  {ride.status === 'in_progress' ? (
                    <>
                      <TarhalPrimaryButton
                        title={
                          actionPending
                            ? 'جارٍ استئناف المشاركة…'
                            : 'استئناف مشاركة الموقع'
                        }
                        onClick={() => {
                          void (async () => {
                            setActionPending(true);
                            setLocationError('');
                            const res = await resumeTracking(ride.id);
                            setActionPending(false);
                            if (!res.ok) {
                              setLocationError(res.error);
                            }
                          })();
                        }}
                        icon={<Crosshair className="w-5 h-5" />}
                        disabled={actionPending}
                        testId="resume_location_button"
                      />
                      <TarhalPrimaryButton
                        title={actionPending ? 'جارٍ إنهاء الرحلة…' : 'إنهاء الرحلة'}
                        onClick={() => {
                          void (async () => {
                            setActionPending(true);
                            setLocationError('');
                            const res = await completeRide(ride.id);
                            setActionPending(false);
                            if (res.ok) {
                              onRideCompleted();
                            } else {
                              setLocationError(res.error);
                            }
                          })();
                        }}
                        icon={<Check className="w-5 h-5" />}
                        disabled={actionPending}
                        testId="complete_ride_button"
                      />
                    </>
                  ) : null}

                  <p
                    className="text-[11px] text-center pb-4"
                    style={{ color: 'var(--tarhal-muted)' }}
                  >
                    يظهر موقعك للراكب صاحب هذه الرحلة فقط. يتوقف التتبع عند الإكمال أو تسجيل الخروج.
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
