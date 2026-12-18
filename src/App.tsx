import { useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { Home, List } from 'lucide-react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import { MapsAvailabilityProvider } from './components/TarhalAtlasMap';
import { BrandMark } from './components/TarhalComponents';
import { TarhalProvider, useTarhal } from './context/TarhalContext';
import { AdminDriversScreen } from './screens/AdminDriversScreen';
import {
  AccountScreen,
  AuthScreen,
  DeleteAccountScreen,
  PrivacyPolicyScreen,
} from './screens/AuthAccountScreens';
import { DriveFilesScreen } from './screens/DriveFilesScreen';
import {
  DriverActiveRideScreen,
  DriverApplyScreen,
  DriverRequestsScreen,
} from './screens/DriverScreens';
import { HomeScreen } from './screens/HomeScreen';
import {
  PassengerLiveScreen,
  TripConfirmScreen,
  TripRequestScreen,
  TripsScreen,
} from './screens/TripScreens';
import { VehicleDetailScreen } from './screens/VehicleDetailScreen';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? '';

function TarhalShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, dataError } = useTarhal();

  const isHome = location.pathname === '/';
  const isTrips = location.pathname === '/trips';
  const isTopLevel = isHome || isTrips;

  return (
    <div
      className="min-h-screen flex flex-col md:flex-row"
      style={{ backgroundColor: 'var(--tarhal-bg)', color: 'var(--tarhal-ink)' }}
    >
      {/* Navigation Rail for >= 600px/md */}
      {isTopLevel ? (
        <aside
          className="hidden md:flex flex-col items-center py-5 px-2.5 border-l shrink-0 w-[84px]"
          style={{
            backgroundColor: 'var(--tarhal-surface)',
            borderColor: 'var(--tarhal-line)',
          }}
        >
          <BrandMark size={40} />
          <div className="mt-6 flex flex-col gap-3 w-full items-center">
            <NavRailButton
              active={isHome}
              label="الرئيسية"
              icon={<Home className="w-5 h-5" />}
              onClick={() => navigate('/')}
              testId="tab_home"
            />
            <NavRailButton
              active={isTrips}
              label="رحلاتي"
              icon={<List className="w-5 h-5" />}
              onClick={() => navigate('/trips')}
              testId="tab_trips"
            />
          </div>
        </aside>
      ) : null}

      <main className={`flex-1 min-w-0 ${isTopLevel ? 'pb-20 md:pb-0' : ''}`}>
        {dataError ? (
          <div
            className="w-full px-4 py-2 text-[12px] text-center border-b"
            style={{
              backgroundColor: 'var(--tarhal-error-surface)',
              color: 'var(--tarhal-error)',
              borderColor: 'var(--tarhal-line)',
            }}
          >
            {dataError}
          </div>
        ) : null}

        <Routes>
          <Route
            path="/"
            element={
              <HomeScreen
                onOpenAccountOrAuth={() =>
                  navigate(currentUser ? '/account' : '/auth')
                }
                onOpenTrips={() => navigate('/trips')}
                onOpenDrive={() => navigate('/drive')}
                onOpenDriverMode={() => navigate('/driver/apply')}
                onOpenPrivacy={() => navigate('/privacy')}
                onOpenAdminDrivers={() => navigate('/admin/drivers')}
                onOpenVehicleDetail={(vehicleId) =>
                  navigate(`/vehicle/${encodeURIComponent(vehicleId)}`)
                }
              />
            }
          />
          <Route
            path="/trips"
            element={
              <TripsScreen
                onBack={() => navigate('/')}
                onOpenAuth={() => navigate('/auth')}
                onOpenLiveRide={(rideId) => navigate(`/trip/live/${encodeURIComponent(rideId)}`)}
              />
            }
          />
          <Route
            path="/drive"
            element={
              <DriveFilesScreen
                onBack={() => navigate(-1)}
                onOpenAuth={() => navigate('/auth')}
              />
            }
          />
          <Route path="/vehicle/:vehicleId" element={<VehicleDetailRoute />} />
          <Route path="/trip/request/:vehicleId" element={<TripRequestRoute />} />
          <Route path="/trip/confirm" element={<TripConfirmRoute />} />
          <Route path="/trip/live/:rideId" element={<PassengerLiveRoute />} />
          <Route
            path="/auth"
            element={
              <AuthScreen
                onBack={() => navigate(-1)}
                onOpenPrivacy={() => navigate('/privacy')}
                onAuthenticated={() => navigate(-1)}
              />
            }
          />
          <Route
            path="/account"
            element={
              <AccountScreen
                onBack={() => navigate(-1)}
                onOpenAuth={() => navigate('/auth')}
                onOpenDeleteAccount={() => navigate('/account/delete')}
                onOpenPrivacy={() => navigate('/privacy')}
                onOpenDrive={() => navigate('/drive')}
                onLoggedOut={() => navigate('/', { replace: true })}
              />
            }
          />
          <Route
            path="/account/delete"
            element={
              <DeleteAccountScreen
                onBack={() => navigate(-1)}
                onOpenAuth={() => navigate('/auth')}
                onDeleted={() => navigate('/', { replace: true })}
              />
            }
          />
          <Route
            path="/privacy"
            element={<PrivacyPolicyScreen onBack={() => navigate(-1)} />}
          />
          <Route
            path="/driver/apply"
            element={
              <DriverApplyScreen
                onBack={() => navigate(-1)}
                onOpenAuth={() => navigate('/auth')}
                onOpenDriverRequests={() => navigate('/driver/requests')}
              />
            }
          />
          <Route
            path="/driver/requests"
            element={
              <DriverRequestsScreen
                onBack={() => navigate(-1)}
                onOpenAuth={() => navigate('/auth')}
                onOpenApply={() => navigate('/driver/apply', { replace: true })}
                onOpenActiveRide={(rideId) =>
                  navigate(`/driver/active/${encodeURIComponent(rideId)}`)
                }
              />
            }
          />
          <Route path="/driver/active/:rideId" element={<DriverActiveRoute />} />
          <Route
            path="/admin/drivers"
            element={
              <AdminDriversScreen
                onBack={() => navigate(-1)}
                onOpenAuth={() => navigate('/auth')}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Bottom Navigation Bar for < 600px/md */}
      {isTopLevel ? (
        <nav
          className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t flex items-center justify-around py-2 px-4"
          style={{
            backgroundColor: 'var(--tarhal-surface)',
            borderColor: 'var(--tarhal-line)',
          }}
        >
          <BottomNavButton
            active={isHome}
            label="الرئيسية"
            icon={<Home className="w-5 h-5" />}
            onClick={() => navigate('/')}
            testId="tab_home_mobile"
          />
          <BottomNavButton
            active={isTrips}
            label="رحلاتي"
            icon={<List className="w-5 h-5" />}
            onClick={() => navigate('/trips')}
            testId="tab_trips_mobile"
          />
        </nav>
      ) : null}

      <OfflineIndicator />
    </div>
  );
}

function VehicleDetailRoute() {
  const { vehicleId = '' } = useParams();
  const navigate = useNavigate();
  return (
    <VehicleDetailScreen
      vehicleId={vehicleId}
      onBack={() => navigate(-1)}
      onContinueToRequest={(vid) =>
        navigate(`/trip/request/${encodeURIComponent(vid)}`)
      }
      onGoHome={() => navigate('/', { replace: true })}
    />
  );
}

function TripRequestRoute() {
  const { vehicleId = '' } = useParams();
  const navigate = useNavigate();
  return (
    <TripRequestScreen
      vehicleId={vehicleId}
      onBack={() => navigate(-1)}
      onGoHome={() => navigate('/', { replace: true })}
      onOpenAuth={() => navigate('/auth')}
      onContinueToConfirm={(vid, origin, destination) => {
        const params = new URLSearchParams({
          vehicleId: vid,
          origin,
          destination,
        });
        navigate(`/trip/confirm?${params.toString()}`);
      }}
    />
  );
}

function TripConfirmRoute() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const vehicleId = params.get('vehicleId') ?? '';
  const origin = params.get('origin') ?? '';
  const destination = params.get('destination') ?? '';

  return (
    <TripConfirmScreen
      vehicleId={vehicleId}
      origin={origin}
      destination={destination}
      onBack={() => navigate(-1)}
      onOpenAuth={() => navigate('/auth')}
      onRideCreated={(rideId) =>
        navigate(`/trip/live/${encodeURIComponent(rideId)}`, { replace: true })
      }
    />
  );
}

function PassengerLiveRoute() {
  const { rideId = '' } = useParams();
  const navigate = useNavigate();
  return (
    <PassengerLiveScreen
      rideId={rideId}
      onBack={() => navigate(-1)}
      onOpenAuth={() => navigate('/auth')}
    />
  );
}

function DriverActiveRoute() {
  const { rideId = '' } = useParams();
  const navigate = useNavigate();
  return (
    <DriverActiveRideScreen
      rideId={rideId}
      onBack={() => navigate(-1)}
      onOpenAuth={() => navigate('/auth')}
      onRideCompleted={() => navigate('/driver/requests', { replace: true })}
    />
  );
}

function NavRailButton({
  active,
  label,
  icon,
  onClick,
  testId,
}: {
  active: boolean;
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
      className="flex flex-col items-center gap-1 w-full py-1.5 cursor-pointer"
    >
      <span
        className="px-4 py-1.5 rounded-full transition-colors"
        style={{
          backgroundColor: active
            ? 'var(--tarhal-primary-container)'
            : 'transparent',
          color: active ? 'var(--tarhal-primary)' : 'var(--tarhal-muted)',
        }}
      >
        {icon}
      </span>
      <span
        className="font-heading font-bold text-[12px]"
        style={{ color: active ? 'var(--tarhal-primary)' : 'var(--tarhal-muted)' }}
      >
        {label}
      </span>
    </button>
  );
}

function BottomNavButton({
  active,
  label,
  icon,
  onClick,
  testId,
}: {
  active: boolean;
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
      className="flex flex-col items-center gap-1 py-1 px-4 cursor-pointer"
    >
      <span
        className="px-4 py-1 rounded-full transition-colors"
        style={{
          backgroundColor: active
            ? 'var(--tarhal-primary-container)'
            : 'transparent',
          color: active ? 'var(--tarhal-primary)' : 'var(--tarhal-muted)',
        }}
      >
        {icon}
      </span>
      <span
        className="font-heading font-bold text-[12px]"
        style={{ color: active ? 'var(--tarhal-primary)' : 'var(--tarhal-muted)' }}
      >
        {label}
      </span>
    </button>
  );
}

export function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const mapsAvailable = Boolean(MAPS_API_KEY) && !mapsQuotaExceeded;

  const content = (
    <MapsAvailabilityProvider available={mapsAvailable}>
      {mapsQuotaExceeded ? (
        <div
          dir="ltr"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      ) : null}
      <TarhalProvider>
        <BrowserRouter>
          <TarhalShell />
        </BrowserRouter>
      </TarhalProvider>
    </MapsAvailabilityProvider>
  );

  return (
    <ErrorBoundary>
      {MAPS_API_KEY ? (
        <APIProvider apiKey={MAPS_API_KEY} language="ar" region="SA" libraries={['marker']}>
          {content}
        </APIProvider>
      ) : (
        content
      )}
    </ErrorBoundary>
  );
}

export default App;
