import { tarhalRepository } from './tarhalRepository';

class DriverLocationTrackerService {
  private watchId: number | null = null;
  private activeRideId: string | null = null;
  private activeDriverId: string | null = null;
  private lastSentAtMs = 0;

  isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'geolocation' in navigator;
  }

  startTracking(
    rideId: string,
    driverId: string,
    onError?: (message: string) => void,
  ): Promise<boolean> {
    if (!this.isSupported()) {
      onError?.('المتصفح لا يدعم خدمات تحديد الموقع.');
      return Promise.resolve(false);
    }

    this.stopTracking();
    this.activeRideId = rideId;
    this.activeDriverId = driverId;
    this.lastSentAtMs = 0;

    const handlePosition = (pos: GeolocationPosition) => {
      if (this.activeRideId !== rideId || this.activeDriverId !== driverId) return;
      const nowMs = Date.now();
      // Debounce writes (>= 2s) to protect Firestore write quota while keeping live tracking smooth.
      if (this.lastSentAtMs > 0 && nowMs - this.lastSentAtMs < 2_000) return;

      const observedAtMs = Math.max(pos.timestamp || nowMs, nowMs, this.lastSentAtMs + 1);
      this.lastSentAtMs = observedAtMs;

      void tarhalRepository.updateDriverLocation({
        rideId,
        driverId,
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: Number.isFinite(pos.coords.accuracy) ? pos.coords.accuracy : null,
        heading:
          pos.coords.heading !== null && Number.isFinite(pos.coords.heading)
            ? pos.coords.heading
            : null,
        speed:
          pos.coords.speed !== null && Number.isFinite(pos.coords.speed)
            ? pos.coords.speed
            : null,
        observedAtMs,
      });
    };

    const mapGeoError = (err: GeolocationPositionError): string => {
      if (err.code === err.PERMISSION_DENIED) {
        return 'نحتاج إذن الموقع لبدء الرحلة ومشاركة مسار السيارة.';
      }
      if (err.code === err.POSITION_UNAVAILABLE) {
        return 'فعّل خدمات الموقع في الجهاز ثم أعد المحاولة.';
      }
      return 'تعذر الحصول على الموقع الحالي؛ حاول مجددًا.';
    };

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          handlePosition(pos);
          this.watchId = navigator.geolocation.watchPosition(
            handlePosition,
            (err) => {
              onError?.(mapGeoError(err));
            },
            {
              enableHighAccuracy: false,
              maximumAge: 3_000,
              timeout: 15_000,
            },
          );
          resolve(true);
        },
        (err) => {
          this.stopTracking();
          onError?.(mapGeoError(err));
          resolve(false);
        },
        {
          enableHighAccuracy: false,
          maximumAge: 5_000,
          timeout: 10_000,
        },
      );
    });
  }

  stopTracking() {
    if (this.watchId !== null && this.isSupported()) {
      navigator.geolocation.clearWatch(this.watchId);
    }
    this.watchId = null;
    this.activeRideId = null;
    this.activeDriverId = null;
    this.lastSentAtMs = 0;
  }
}

export const driverLocationTracker = new DriverLocationTrackerService();
