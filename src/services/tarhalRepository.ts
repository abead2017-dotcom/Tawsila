import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { isValidVehicleId } from '../data/vehiclesCatalog';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  DriverApplicationEntity,
  DriverApplicationStatus,
  DriverApplicationWithUser,
  RideEntity,
  RideLiveState,
  RideLocationEntity,
  RideStatus,
  TarhalResult,
  UserEntity,
  VehicleId,
} from '../types/tarhal';
import { validateRideLocationTimestamp } from './rideLocationValidation';

export const OWNER_ADMIN_EMAIL = 'abead2017@gmail.com';

const MAX_RIDES_LIMIT = 50;
const MAX_APPLICATIONS_LIMIT = 100;

function formatFirestoreError(error: unknown, fallback: string): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const message = error instanceof Error ? error.message : String(error ?? '');

  if (code === 'permission-denied' || message.includes('Missing or insufficient permissions')) {
    return `${fallback} (رفضت قواعد الحماية الطلب — تأكد من تسجيل الدخول وصلاحياتك.)`;
  }
  if (code === 'failed-precondition' || message.includes('requires an index')) {
    return `${fallback} (يتطلب الاستعلام فهرسًا في Firestore أو تهيئة إضافية.)`;
  }
  if (code === 'unavailable' || message.includes('client is offline')) {
    return `${fallback} (تعذر الوصول إلى Firestore حاليًا. تحقق من اتصال الإنترنت.)`;
  }
  if (code === 'resource-exhausted' || message.includes('Quota exceeded')) {
    return 'تم تجاوز حصة القراءة/الكتابة اليومية لقاعدة بيانات Firestore. تُعاد الحصة تلقائيًا غدًا.';
  }
  if (code === 'unauthenticated') {
    return 'انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول مرة أخرى.';
  }
  return code ? `${fallback} (${code})` : fallback;
}

function toMillis(value: unknown, fallback = Date.now()): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (value && typeof value === 'object' && 'seconds' in value) {
    const secs = Number((value as { seconds?: unknown }).seconds);
    if (Number.isFinite(secs)) return secs * 1000;
  }
  return fallback;
}

function toOptionalMillis(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  return toMillis(value);
}

function safeName(raw: string | null | undefined, fallback = 'مستخدم توصيلة'): string {
  const cleaned = (raw ?? '').trim().slice(0, 120);
  return cleaned.length > 0 ? cleaned : fallback;
}

function safeEmail(raw: string | null | undefined): string {
  const cleaned = (raw ?? '').trim().toLowerCase().slice(0, 320);
  return cleaned;
}

function mapDriverApplication(id: string, data: DocumentData): DriverApplicationEntity {
  const rawVehicle = String(data.vehicleId ?? 'economy');
  const vehicleId: VehicleId = isValidVehicleId(rawVehicle) ? rawVehicle : 'economy';
  const rawStatus = String(data.status ?? 'pending');
  const status: DriverApplicationStatus =
    rawStatus === 'approved' || rawStatus === 'rejected' ? rawStatus : 'pending';

  return {
    id,
    userId: String(data.userId ?? id),
    applicantName: typeof data.applicantName === 'string' ? data.applicantName : null,
    applicantEmail: typeof data.applicantEmail === 'string' ? data.applicantEmail : null,
    vehicleId,
    status,
    reviewedBy: typeof data.reviewedBy === 'string' ? data.reviewedBy : null,
    reviewedAt: toOptionalMillis(data.reviewedAt),
    createdAt: toMillis(data.createdAt),
    updatedAt: toMillis(data.updatedAt),
  };
}

function mapRide(id: string, data: DocumentData): RideEntity {
  const rawVehicle = String(data.vehicleId ?? 'economy');
  const vehicleId: VehicleId = isValidVehicleId(rawVehicle) ? rawVehicle : 'economy';
  const rawStatus = String(data.status ?? 'requested');
  const status: RideStatus =
    rawStatus === 'accepted' ||
    rawStatus === 'in_progress' ||
    rawStatus === 'completed' ||
    rawStatus === 'cancelled'
      ? rawStatus
      : 'requested';

  return {
    id,
    passengerId: String(data.passengerId ?? ''),
    passengerName: typeof data.passengerName === 'string' ? data.passengerName : null,
    driverId: typeof data.driverId === 'string' ? data.driverId : null,
    driverName: typeof data.driverName === 'string' ? data.driverName : null,
    vehicleId,
    origin: String(data.origin ?? ''),
    destination: String(data.destination ?? ''),
    status,
    createdAt: toMillis(data.createdAt),
    acceptedAt: toOptionalMillis(data.acceptedAt),
    startedAt: toOptionalMillis(data.startedAt),
    completedAt: toOptionalMillis(data.completedAt),
    cancelledAt: toOptionalMillis(data.cancelledAt),
    updatedAt: toMillis(data.updatedAt),
  };
}

function mapRideLocation(rideId: string, data: DocumentData): RideLocationEntity {
  return {
    rideId: String(data.rideId ?? rideId),
    driverId: String(data.driverId ?? ''),
    latitude: Number(data.latitude ?? 0),
    longitude: Number(data.longitude ?? 0),
    accuracy: typeof data.accuracy === 'number' && Number.isFinite(data.accuracy) ? data.accuracy : null,
    heading: typeof data.heading === 'number' && Number.isFinite(data.heading) ? data.heading : null,
    speed: typeof data.speed === 'number' && Number.isFinite(data.speed) ? data.speed : null,
    observedAtMs: Number(data.observedAtMs ?? Date.now()),
    updatedAt: toMillis(data.updatedAt, Number(data.observedAtMs ?? Date.now())),
  };
}

class TarhalFirestoreRepository {
  async resolveUserEntity(fbUser: User): Promise<UserEntity> {
    const email = safeEmail(fbUser.email);
    const isBootstrappedAdmin = Boolean(fbUser.emailVerified && email === OWNER_ADMIN_EMAIL);

    let isAdmin = isBootstrappedAdmin;
    if (!isAdmin && fbUser.emailVerified) {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
        isAdmin = adminSnap.exists();
      } catch {
        // If admins lookup fails (e.g., offline or no doc), remain regular user.
      }
    }

    return {
      id: fbUser.uid,
      name: safeName(fbUser.displayName, email.split('@')[0] || 'مستخدم توصيلة'),
      email,
      verified: fbUser.emailVerified,
      role: isAdmin ? 'admin' : 'user',
      createdAt: fbUser.metadata.creationTime
        ? new Date(fbUser.metadata.creationTime).getTime()
        : Date.now(),
    };
  }

  async syncUserProfile(fbUser: User, overrideName?: string): Promise<void> {
    const preferredName = overrideName && overrideName.trim().length > 0 ? overrideName : fbUser.displayName;
    const name = safeName(preferredName, safeEmail(fbUser.email).split('@')[0] || 'مستخدم توصيلة');
    const email = safeEmail(fbUser.email);
    const publicRef = doc(db, 'users', fbUser.uid);

    try {
      const existing = await getDoc(publicRef);
      if (!existing.exists()) {
        await setDoc(publicRef, {
          uid: fbUser.uid,
          name,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else if (existing.data().name !== name) {
        await updateDoc(publicRef, {
          name,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      console.error('Failed to sync public user profile:', error);
    }

    if (email.length >= 5 && email.length <= 320) {
      const privateRef = doc(db, 'users', fbUser.uid, 'private', 'info');
      try {
        const existingPriv = await getDoc(privateRef);
        if (!existingPriv.exists()) {
          await setDoc(privateRef, {
            uid: fbUser.uid,
            email,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else if (existingPriv.data().email !== email) {
          await updateDoc(privateRef, {
            email,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        console.error('Failed to sync private user profile:', error);
      }
    }
  }

  // --- Real-time Listeners ---
  observeMyRides(
    passengerId: string,
    onData: (rides: RideEntity[]) => void,
    onError: (msg: string) => void,
  ): () => void {
    const q = query(
      collection(db, 'rides'),
      where('passengerId', '==', passengerId),
      limit(MAX_RIDES_LIMIT),
    );
    return onSnapshot(
      q,
      (snap) => {
        const rides = snap.docs
          .map((d) => mapRide(d.id, d.data()))
          .sort((a, b) => b.createdAt - a.createdAt);
        onData(rides);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'rides');
        } catch {
          onError(formatFirestoreError(error, 'تعذر تحديث قائمة رحلاتك من قاعدة البيانات.'));
        }
      },
    );
  }

  observeDriverApplication(
    userId: string,
    onData: (app: DriverApplicationEntity | null) => void,
    onError: (msg: string) => void,
  ): () => void {
    const ref = doc(db, 'driver_applications', userId);
    return onSnapshot(
      ref,
      (snap) => {
        onData(snap.exists() ? mapDriverApplication(snap.id, snap.data()) : null);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, `driver_applications/${userId}`);
        } catch {
          onError('تعذر تحميل حالة طلب السائق.');
        }
      },
    );
  }

  observeCurrentDriverRide(
    driverId: string,
    onData: (ride: RideEntity | null) => void,
    onError: (msg: string) => void,
  ): () => void {
    const q = query(
      collection(db, 'rides'),
      where('driverId', '==', driverId),
      limit(MAX_RIDES_LIMIT),
    );
    return onSnapshot(
      q,
      (snap) => {
        const rides = snap.docs
          .map((d) => mapRide(d.id, d.data()))
          .filter((r) => r.status === 'accepted' || r.status === 'in_progress')
          .sort((a, b) => b.updatedAt - a.updatedAt);
        onData(rides[0] ?? null);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'rides');
        } catch {
          onError(formatFirestoreError(error, 'تعذر متابعة الرحلة النشطة للسائق.'));
        }
      },
    );
  }

  observeAvailableDriverRides(
    vehicleId: VehicleId,
    onData: (rides: RideEntity[]) => void,
    onError: (msg: string) => void,
  ): () => void {
    const q = query(
      collection(db, 'rides'),
      where('status', '==', 'requested'),
      where('driverId', '==', null),
      limit(MAX_RIDES_LIMIT),
    );
    return onSnapshot(
      q,
      (snap) => {
        const rides = snap.docs
          .map((d) => mapRide(d.id, d.data()))
          .filter((r) => r.vehicleId === vehicleId)
          .sort((a, b) => a.createdAt - b.createdAt);
        onData(rides);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'rides');
        } catch {
          onError(formatFirestoreError(error, 'تعذر جلب طلبات الرحلات المتاحة.'));
        }
      },
    );
  }

  observeAllDriverApplications(
    onData: (items: DriverApplicationWithUser[]) => void,
    onError: (msg: string) => void,
  ): () => void {
    const q = query(collection(db, 'driver_applications'), limit(MAX_APPLICATIONS_LIMIT));
    return onSnapshot(
      q,
      (snap) => {
        const items = snap.docs
          .map((d) => mapDriverApplication(d.id, d.data()))
          .sort((a, b) => a.createdAt - b.createdAt)
          .map((application) => ({
            application,
            userName: application.applicantName,
            userEmail: application.applicantEmail,
          }));
        onData(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'driver_applications');
        } catch {
          onError('تعذر تحميل طلبات اعتماد السائقين.');
        }
      },
    );
  }

  observeLiveRide(
    rideId: string,
    onUpdate: (state: RideLiveState | null) => void,
    onError?: (msg: string) => void,
  ): () => void {
    if (!rideId || !/^[a-zA-Z0-9_-]{1,128}$/.test(rideId)) {
      onUpdate(null);
      return () => {};
    }

    let currentRide: RideEntity | null = null;
    let currentLocation: RideLocationEntity | null = null;

    const emit = () => {
      if (!currentRide) {
        onUpdate(null);
        return;
      }
      onUpdate({
        ride: currentRide,
        driverName: currentRide.driverName,
        location: currentLocation,
      });
    };

    const unsubRide = onSnapshot(
      doc(db, 'rides', rideId),
      (snap) => {
        currentRide = snap.exists() ? mapRide(snap.id, snap.data()) : null;
        emit();
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, `rides/${rideId}`);
        } catch {
          onError?.('تعذر تحميل تفاصيل الرحلة.');
        }
      },
    );

    const unsubLoc = onSnapshot(
      doc(db, 'rides', rideId, 'location', 'live'),
      (snap) => {
        currentLocation = snap.exists() ? mapRideLocation(rideId, snap.data()) : null;
        emit();
      },
      () => {
        // Location doc may not exist before the ride starts; keep ride card live.
        currentLocation = null;
        emit();
      },
    );

    return () => {
      unsubRide();
      unsubLoc();
    };
  }

  // --- Mutations (Passenger) ---
  async createRide(
    user: UserEntity,
    vehicleId: string,
    origin: string,
    destination: string,
  ): Promise<TarhalResult<string>> {
    if (!isValidVehicleId(vehicleId)) {
      return { ok: false, error: 'اختر فئة مركبة صالحة.' };
    }
    const trimmedOrigin = origin.trim().slice(0, 255);
    const trimmedDestination = destination.trim().slice(0, 255);
    if (!trimmedOrigin || !trimmedDestination) {
      return { ok: false, error: 'أدخل نقطة الانطلاق والوجهة للمتابعة.' };
    }

    try {
      const ref = await addDoc(collection(db, 'rides'), {
        passengerId: user.id,
        passengerName: safeName(user.name, 'راكب توصيلة'),
        driverId: null,
        driverName: null,
        vehicleId,
        origin: trimmedOrigin,
        destination: trimmedDestination,
        status: 'requested',
        createdAt: serverTimestamp(),
        acceptedAt: null,
        startedAt: null,
        completedAt: null,
        cancelledAt: null,
        updatedAt: serverTimestamp(),
      });
      return { ok: true, value: ref.id };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'rides');
      } catch {
        return {
          ok: false,
          error: formatFirestoreError(
            error,
            'تعذر حفظ طلب الرحلة في قاعدة البيانات.',
          ),
        };
      }
    }
  }

  async cancelRide(rideId: string): Promise<TarhalResult<void>> {
    try {
      await updateDoc(doc(db, 'rides', rideId), {
        status: 'cancelled',
        cancelledAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      try {
        await deleteDoc(doc(db, 'rides', rideId, 'location', 'live'));
      } catch {
        // Location doc may not exist yet.
      }
      return { ok: true, value: undefined };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `rides/${rideId}`);
      } catch {
        return { ok: false, error: 'لا يمكن إلغاء الرحلة بعد بدء تنفيذها أو بعد انتهائها.' };
      }
    }
  }

  // --- Mutations (Driver) ---
  async submitDriverApplication(
    user: UserEntity,
    vehicleId: string,
    existing: DriverApplicationEntity | null,
  ): Promise<TarhalResult<void>> {
    if (!isValidVehicleId(vehicleId)) {
      return { ok: false, error: 'اختر فئة مركبة صالحة.' };
    }

    const appRef = doc(db, 'driver_applications', user.id);
    try {
      if (existing) {
        if (existing.status !== 'rejected') {
          return { ok: false, error: 'لديك بالفعل طلب اعتماد قائم أو معتمد.' };
        }
        await updateDoc(appRef, {
          vehicleId,
          status: 'pending',
          reviewedBy: null,
          reviewedAt: null,
          updatedAt: serverTimestamp(),
        });
      } else {
        const cleanEmail = safeEmail(user.email);
        await setDoc(appRef, {
          userId: user.id,
          applicantName: safeName(user.name, 'مستخدم توصيلة'),
          applicantEmail: cleanEmail.length >= 5 ? cleanEmail : null,
          vehicleId,
          status: 'pending',
          reviewedBy: null,
          reviewedAt: null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return { ok: true, value: undefined };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `driver_applications/${user.id}`);
      } catch {
        return {
          ok: false,
          error: formatFirestoreError(error, 'تعذر إرسال طلب اعتماد السائق.'),
        };
      }
    }
  }

  async acceptRide(driver: UserEntity, rideId: string): Promise<TarhalResult<void>> {
    try {
      await updateDoc(doc(db, 'rides', rideId), {
        driverId: driver.id,
        driverName: safeName(driver.name, 'سائق توصيلة'),
        status: 'accepted',
        acceptedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ok: true, value: undefined };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `rides/${rideId}`);
      } catch {
        return { ok: false, error: 'لم تعد الرحلة متاحة أو لا تطابق فئة مركبتك.' };
      }
    }
  }

  async startRide(rideId: string): Promise<TarhalResult<void>> {
    try {
      await updateDoc(doc(db, 'rides', rideId), {
        status: 'in_progress',
        startedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ok: true, value: undefined };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `rides/${rideId}`);
      } catch {
        return { ok: false, error: 'لا يمكن بدء هذه الرحلة بالحالة الحالية.' };
      }
    }
  }

  async completeRide(rideId: string): Promise<TarhalResult<void>> {
    try {
      await updateDoc(doc(db, 'rides', rideId), {
        status: 'completed',
        completedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      try {
        await deleteDoc(doc(db, 'rides', rideId, 'location', 'live'));
      } catch {
        // Ignore if live doc was already removed.
      }
      return { ok: true, value: undefined };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `rides/${rideId}`);
      } catch {
        return { ok: false, error: 'لا يمكن إكمال هذه الرحلة بالحالة الحالية.' };
      }
    }
  }

  async updateDriverLocation(params: {
    rideId: string;
    driverId: string;
    latitude: number;
    longitude: number;
    accuracy: number | null;
    heading: number | null;
    speed: number | null;
    observedAtMs: number;
    startedAtMs?: number | null;
    latestUpdatedAtMs?: number | null;
  }): Promise<TarhalResult<void>> {
    const {
      rideId,
      driverId,
      latitude,
      longitude,
      accuracy,
      heading,
      speed,
      observedAtMs,
      startedAtMs = null,
      latestUpdatedAtMs = null,
    } = params;

    if (
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90 ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      return { ok: false, error: 'إحداثيات الموقع غير صالحة.' };
    }

    const validationError = validateRideLocationTimestamp({
      observedAtMs,
      startedAtMs,
      latestUpdatedAtMs,
    });
    if (validationError) {
      return { ok: false, error: validationError };
    }

    try {
      await setDoc(doc(db, 'rides', rideId, 'location', 'live'), {
        rideId,
        driverId,
        latitude,
        longitude,
        accuracy,
        heading,
        speed,
        observedAtMs,
        updatedAt: serverTimestamp(),
      });
      return { ok: true, value: undefined };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `rides/${rideId}/location/live`);
      } catch {
        return { ok: false, error: 'تعذر تحديث موقع السيارة في قاعدة البيانات.' };
      }
    }
  }

  // --- Mutations (Admin) ---
  async reviewDriverApplication(
    adminId: string,
    applicationId: string,
    decision: 'approved' | 'rejected',
  ): Promise<TarhalResult<void>> {
    try {
      await updateDoc(doc(db, 'driver_applications', applicationId), {
        status: decision,
        reviewedBy: adminId,
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ok: true, value: undefined };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `driver_applications/${applicationId}`);
      } catch {
        return { ok: false, error: 'تعذر تحديث حالة طلب السائق؛ تأكد من صلاحيات المشرف.' };
      }
    }
  }

  // --- Account Data Cleanup ---
  async deleteUserData(userId: string): Promise<TarhalResult<void>> {
    try {
      const passengerRidesSnap = await getDocs(
        query(collection(db, 'rides'), where('passengerId', '==', userId), limit(MAX_RIDES_LIMIT)),
      );
      const driverRidesSnap = await getDocs(
        query(collection(db, 'rides'), where('driverId', '==', userId), limit(MAX_RIDES_LIMIT)),
      );

      const hasActivePassengerRide = passengerRidesSnap.docs.some((d) => {
        const s = String(d.data().status ?? '');
        return s === 'accepted' || s === 'in_progress';
      });
      const hasActiveDriverRide = driverRidesSnap.docs.some((d) => {
        const s = String(d.data().status ?? '');
        return s === 'accepted' || s === 'in_progress';
      });
      if (hasActivePassengerRide || hasActiveDriverRide) {
        return {
          ok: false,
          error: 'لا يمكن حذف الحساب أثناء رحلة مقبولة أو جارية؛ أنهِ الرحلة أولًا.',
        };
      }

      for (const rideDoc of passengerRidesSnap.docs) {
        try {
          await deleteDoc(doc(db, 'rides', rideDoc.id, 'location', 'live'));
        } catch {
          // Ignore missing live location doc.
        }
        await deleteDoc(doc(db, 'rides', rideDoc.id));
      }

      try {
        await deleteDoc(doc(db, 'driver_applications', userId));
      } catch {
        // Ignore if no application exists.
      }
      try {
        await deleteDoc(doc(db, 'users', userId, 'private', 'info'));
      } catch {
        // Ignore missing private doc.
      }
      try {
        await deleteDoc(doc(db, 'users', userId));
      } catch {
        // Ignore missing public doc.
      }

      return { ok: true, value: undefined };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `users/${userId}`);
      } catch {
        return { ok: false, error: 'تعذر حذف بيانات الحساب بالكامل. حاول مجددًا.' };
      }
    }
  }
}

export const tarhalRepository = new TarhalFirestoreRepository();
