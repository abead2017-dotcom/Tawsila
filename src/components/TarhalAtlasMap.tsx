import { createContext, useContext } from 'react';
import { AdvancedMarker, Map as GoogleMap } from '@vis.gl/react-google-maps';
import { Car, Crosshair, Map as MapIcon, MapPin } from 'lucide-react';
import type { RideLocationEntity } from '../types/tarhal';

const MapsAvailabilityContext = createContext(false);

export function MapsAvailabilityProvider({
  available,
  children,
}: {
  available: boolean;
  children: React.ReactNode;
}) {
  return (
    <MapsAvailabilityContext.Provider value={available}>
      {children}
    </MapsAvailabilityContext.Provider>
  );
}

export function TarhalAtlasMap({
  location,
  origin,
  destination,
}: {
  location: RideLocationEntity;
  origin: string;
  destination: string;
}) {
  const mapsAvailable = useContext(MapsAvailabilityContext);

  const metaParts: string[] = [];
  if (location.accuracy !== null) {
    metaParts.push(`دقة ${Math.round(location.accuracy)} م`);
  }
  if (location.speed !== null && location.speed > 0.5) {
    metaParts.push(`${Math.round(location.speed * 3.6)} كم/س`);
  }

  const position = {
    lat: location.latitude,
    lng: location.longitude,
  };

  const mapsUrl = `https://www.google.com/maps?q=${encodeURIComponent(
    `${location.latitude},${location.longitude}`,
  )}`;

  return (
    <div className="flex flex-col gap-2.5 w-full">
      <div
        className="relative w-full h-[280px] rounded-[24px] overflow-hidden border"
        style={{
          backgroundColor: 'var(--tarhal-surface-variant)',
          borderColor: 'var(--tarhal-line)',
        }}
      >
        {mapsAvailable ? (
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={position}
            center={position}
            defaultZoom={15}
            gestureHandling="greedy"
            disableDefaultUI={false}
            streetViewControl={false}
            mapTypeControl={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="w-full h-full"
          >
            <AdvancedMarker position={position} title="مركبة توصيلة">
              <div
                className="relative flex items-center justify-center w-11 h-11 rounded-full border-2 border-white shadow-lg"
                style={{
                  backgroundColor: 'var(--tarhal-primary)',
                  color: 'var(--tarhal-on-primary)',
                }}
              >
                <span
                  className="absolute inset-0 rounded-full tarhal-gps-pulse"
                  style={{ backgroundColor: 'var(--tarhal-primary)' }}
                />
                <Car className="w-5 h-5 relative z-10" />
              </div>
            </AdvancedMarker>
          </GoogleMap>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2.5 px-6 text-center">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: 'var(--tarhal-primary-container)',
                color: 'var(--tarhal-primary)',
              }}
            >
              <MapPin className="w-7 h-7" />
            </div>
            <p
              className="font-heading font-bold text-[14px]"
              style={{ color: 'var(--tarhal-ink)' }}
            >
              إحداثيات المركبة المباشرة
            </p>
            <p
              className="text-[12px] font-mono px-3 py-1 rounded-full"
              dir="ltr"
              style={{
                backgroundColor: 'var(--tarhal-surface)',
                color: 'var(--tarhal-primary)',
              }}
            >
              {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
            </p>
            <p
              className="text-[11px] leading-[17px] max-w-xs"
              style={{ color: 'var(--tarhal-muted)' }}
            >
              الخريطة التفاعلية غير متاحة حاليًا؛ يمكنك فتح الموقع مباشرة في خرائط Google عبر الزر أدناه.
            </p>
          </div>
        )}

        <div
          className="pointer-events-none absolute top-3.5 right-3.5 rounded-[16px] border px-3 py-2 flex items-center gap-2 backdrop-blur-sm z-10"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--tarhal-surface) 94%, transparent)',
            borderColor: 'var(--tarhal-line)',
          }}
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: 'var(--tarhal-primary-container)',
              color: 'var(--tarhal-primary)',
            }}
          >
            <Car className="w-4 h-4" />
          </div>
          <div>
            <p
              className="font-heading font-bold text-[12px] leading-[16px]"
              style={{ color: 'var(--tarhal-ink)' }}
            >
              مركبة توصيلة
            </p>
            <p
              className="text-[11px] leading-[16px]"
              dir="ltr"
              style={{ color: 'var(--tarhal-muted)' }}
            >
              {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
            </p>
          </div>
        </div>

        {metaParts.length > 0 ? (
          <div
            className="pointer-events-none absolute bottom-3.5 left-3.5 rounded-full px-3 py-1.5 flex items-center gap-1.5 z-10 shadow-sm"
            style={{
              backgroundColor: 'var(--tarhal-primary-container)',
              color: 'var(--tarhal-on-primary-container)',
            }}
          >
            <Crosshair
              className="w-3.5 h-3.5"
              style={{ color: 'var(--tarhal-primary)' }}
            />
            <span className="font-heading font-bold text-[11px] leading-[15px]">
              {metaParts.join(' · ')}
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3 w-full">
        <p
          className="text-[12px] leading-[18px] font-bold flex-1 min-w-0 truncate"
          style={{ color: 'var(--tarhal-muted)' }}
        >
          {origin} ← {destination}
        </p>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="open_external_maps_button"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[14px] border font-heading font-bold text-[12px] leading-[16px] shrink-0 transition-colors"
          style={{
            borderColor: 'var(--tarhal-line)',
            color: 'var(--tarhal-primary)',
            backgroundColor: 'var(--tarhal-surface)',
          }}
        >
          <MapIcon className="w-4 h-4" />
          <span>فتح في الخرائط</span>
        </a>
      </div>
    </div>
  );
}
