import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  connectGoogleDrivePopup,
  signInWithGooglePopup,
  signOutFirebase,
  subscribeDriveTokenStatus,
  subscribeFirebaseAuth,
  testFirestoreConnection,
} from '../firebase';
import { driverLocationTracker } from '../services/driverLocationTracker';
import { tarhalRepository } from '../services/tarhalRepository';
import type {
  DriverApplicationEntity,
  DriverApplicationWithUser,
  RideEntity,
  RideLiveState,
  TarhalResult,
  UserEntity,
} from '../types/tarhal';

interface TarhalContextValue {
  authReady: boolean;
  hasDriveAccess: boolean;
  currentUser: UserEntity | null;
  myRides: RideEntity[];
  driverApplication: DriverApplicationEntity | null;
  availableDriverRides: RideEntity[];
  currentDriverRide: RideEntity | null;
  allDriverApplications: DriverApplicationWithUser[];
  dataError: string | null;
  observeLiveRide: (
    rideId: string,
    onUpdate: (state: RideLiveState | null) => void,
    onError?: (msg: string) => void,
  ) => () => void;
  signInWithGoogle: () => Promise<TarhalResult<UserEntity>>;
  connectGoogleDrive: () => Promise<TarhalResult<void>>;
  logout: () => Promise<void>;
  deleteAccountData: (confirmed: boolean) => Promise<TarhalResult<void>>;
  createRide: (vehicleId: string, origin: string, destination: string) => Promise<TarhalResult<string>>;
  cancelRide: (rideId: string) => Promise<TarhalResult<void>>;
  submitDriverApplication: (vehicleId: string) => Promise<TarhalResult<void>>;
  acceptRide: (rideId: string) => Promise<TarhalResult<void>>;
  startRideAndTracking: (rideId: string) => Promise<TarhalResult<void>>;
  resumeTracking: (rideId: string) => Promise<TarhalResult<void>>;
  completeRide: (rideId: string) => Promise<TarhalResult<void>>;
  reviewDriverApplication: (
    applicationId: string,
    decision: 'approved' | 'rejected',
  ) => Promise<TarhalResult<void>>;
}

const TarhalContext = createContext<TarhalContextValue | null>(null);

export function TarhalProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [hasDriveAccess, setHasDriveAccess] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserEntity | null>(null);
  const [myRides, setMyRides] = useState<RideEntity[]>([]);
  const [driverApplication, setDriverApplication] = useState<DriverApplicationEntity | null>(null);
  const [availableDriverRides, setAvailableDriverRides] = useState<RideEntity[]>([]);
  const [currentDriverRide, setCurrentDriverRide] = useState<RideEntity | null>(null);
  const [allDriverApplications, setAllDriverApplications] = useState<DriverApplicationWithUser[]>(
    [],
  );
  const [dataError, setDataError] = useState<string | null>(null);

  useEffect(() => {
    void testFirestoreConnection();
    return subscribeDriveTokenStatus(setHasDriveAccess);
  }, []);

  useEffect(() => {
    let active = true;
    const unsub = subscribeFirebaseAuth((fbUser) => {
      if (!fbUser) {
        if (!active) return;
        setCurrentUser(null);
        setMyRides([]);
        setDriverApplication(null);
        setAvailableDriverRides([]);
        setCurrentDriverRide(null);
        setAllDriverApplications([]);
        setDataError(null);
        setAuthReady(true);
        return;
      }

      void (async () => {
        const entity = await tarhalRepository.resolveUserEntity(fbUser);
        if (!active) return;
        setCurrentUser(entity);
        setAuthReady(true);
        await tarhalRepository.syncUserProfile(fbUser);
      })();
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Authenticated primary listeners
  const currentUserId = currentUser?.id ?? null;
  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    if (!authReady || !currentUserId) return;

    const unsubMyRides = tarhalRepository.observeMyRides(
      currentUserId,
      (rides) => {
        setMyRides(rides);
        setDataError(null);
      },
      setDataError,
    );
    const unsubApp = tarhalRepository.observeDriverApplication(
      currentUserId,
      setDriverApplication,
      setDataError,
    );
    const unsubDriverRide = tarhalRepository.observeCurrentDriverRide(
      currentUserId,
      setCurrentDriverRide,
      setDataError,
    );

    return () => {
      unsubMyRides();
      unsubApp();
      unsubDriverRide();
    };
  }, [authReady, currentUserId]);

  // Approved driver available rides listener
  const approvedVehicleId =
    driverApplication?.status === 'approved' ? driverApplication.vehicleId : null;

  useEffect(() => {
    if (!authReady || !currentUserId || !approvedVehicleId) {
      setAvailableDriverRides([]);
      return;
    }
    return tarhalRepository.observeAvailableDriverRides(
      approvedVehicleId,
      setAvailableDriverRides,
      setDataError,
    );
  }, [authReady, currentUserId, approvedVehicleId]);

  // Admin driver applications listener
  useEffect(() => {
    if (!authReady || !currentUserId || !isAdmin) {
      setAllDriverApplications([]);
      return;
    }
    return tarhalRepository.observeAllDriverApplications(
      setAllDriverApplications,
      setDataError,
    );
  }, [authReady, currentUserId, isAdmin]);

  const observeLiveRide = useCallback(
    (
      rideId: string,
      onUpdate: (state: RideLiveState | null) => void,
      onError?: (msg: string) => void,
    ) => {
      if (!authReady || !currentUserId) {
        onUpdate(null);
        return () => {};
      }
      return tarhalRepository.observeLiveRide(rideId, onUpdate, onError);
    },
    [authReady, currentUserId],
  );

  const formatAuthError = (error: unknown): string => {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return 'تم إلغاء تسجيل الدخول عبر Google.';
    }
    if (code === 'auth/popup-blocked') {
      return 'حظر المتصفح نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة ثم أعد المحاولة.';
    }
    if (code === 'auth/unauthorized-domain') {
      return `النطاق الحالي (${window.location.hostname}) غير مُصرَّح به في إعدادات Firebase Authentication (Authorized domains).`;
    }
    if (code === 'auth/operation-not-allowed') {
      return 'مزوّد تسجيل الدخول عبر Google غير مفعّل في Firebase Authentication (Sign-in method).';
    }
    if (code === 'auth/network-request-failed') {
      return 'تعذر الاتصال بخدمة تسجيل الدخول. تحقق من اتصالك بالإنترنت.';
    }
    return code
      ? `تعذر تسجيل الدخول عبر Google حاليًا (${code}).`
      : 'تعذر تسجيل الدخول عبر Google حاليًا. حاول مجددًا.';
  };

  const signInWithGoogle = useCallback(async (): Promise<TarhalResult<UserEntity>> => {
    try {
      const { user } = await signInWithGooglePopup();
      const entity = await tarhalRepository.resolveUserEntity(user);
      setCurrentUser(entity);
      await tarhalRepository.syncUserProfile(user);
      return { ok: true, value: entity };
    } catch (error) {
      console.error('Google Sign-In failed:', error);
      return { ok: false, error: formatAuthError(error) };
    }
  }, []);

  const connectGoogleDrive = useCallback(async (): Promise<TarhalResult<void>> => {
    try {
      const { user, accessToken } = await connectGoogleDrivePopup();
      const entity = await tarhalRepository.resolveUserEntity(user);
      setCurrentUser(entity);
      await tarhalRepository.syncUserProfile(user);
      if (!accessToken) {
        return {
          ok: false,
          error: 'تم تسجيل الدخول لكن لم يُمنح إذن Google Drive. يرجى الموافقة على الصلاحيات عند إعادة المحاولة.',
        };
      }
      return { ok: true, value: undefined };
    } catch (error) {
      console.error('Google Drive connection failed:', error);
      return { ok: false, error: formatAuthError(error) };
    }
  }, []);

  const logout = useCallback(async () => {
    driverLocationTracker.stopTracking();
    await signOutFirebase();
  }, []);

  const deleteAccountData = useCallback(
    async (confirmed: boolean): Promise<TarhalResult<void>> => {
      if (!confirmed) {
        return { ok: false, error: 'يرجى تأكيد طلب الحذف النهائي.' };
      }
      if (!currentUser) {
        return { ok: false, error: 'يجب تسجيل الدخول أولًا.' };
      }
      const res = await tarhalRepository.deleteUserData(currentUser.id);
      if (res.ok) {
        driverLocationTracker.stopTracking();
        await signOutFirebase();
      }
      return res;
    },
    [currentUser],
  );

  const createRide = useCallback(
    async (
      vehicleId: string,
      origin: string,
      destination: string,
    ): Promise<TarhalResult<string>> => {
      if (!currentUser) {
        return { ok: false, error: 'يجب تسجيل الدخول لطلب رحلة.' };
      }
      return tarhalRepository.createRide(currentUser, vehicleId, origin, destination);
    },
    [currentUser],
  );

  const cancelRide = useCallback(
    async (rideId: string): Promise<TarhalResult<void>> => {
      if (!currentUser) {
        return { ok: false, error: 'يجب تسجيل الدخول.' };
      }
      return tarhalRepository.cancelRide(rideId);
    },
    [currentUser],
  );

  const submitDriverApplication = useCallback(
    async (vehicleId: string): Promise<TarhalResult<void>> => {
      if (!currentUser) {
        return { ok: false, error: 'يجب تسجيل الدخول.' };
      }
      return tarhalRepository.submitDriverApplication(currentUser, vehicleId, driverApplication);
    },
    [currentUser, driverApplication],
  );

  const acceptRide = useCallback(
    async (rideId: string): Promise<TarhalResult<void>> => {
      if (!currentUser) {
        return { ok: false, error: 'يجب تسجيل الدخول.' };
      }
      return tarhalRepository.acceptRide(currentUser, rideId);
    },
    [currentUser],
  );

  const startRideAndTracking = useCallback(
    async (rideId: string): Promise<TarhalResult<void>> => {
      if (!currentUser) {
        return { ok: false, error: 'يجب تسجيل الدخول.' };
      }
      if (!driverLocationTracker.isSupported()) {
        return { ok: false, error: 'المتصفح لا يدعم خدمات الموقع لبدء الرحلة.' };
      }
      const started = await tarhalRepository.startRide(rideId);
      if (!started.ok) return started;

      let geoError = '';
      const trackingOk = await driverLocationTracker.startTracking(
        rideId,
        currentUser.id,
        (msg) => {
          geoError = msg;
        },
      );
      if (!trackingOk && geoError) {
        return { ok: false, error: geoError };
      }
      return started;
    },
    [currentUser],
  );

  const resumeTracking = useCallback(
    async (rideId: string): Promise<TarhalResult<void>> => {
      if (!currentUser) {
        return { ok: false, error: 'يجب تسجيل الدخول.' };
      }
      if (!driverLocationTracker.isSupported()) {
        return { ok: false, error: 'المتصفح لا يدعم خدمات الموقع لاستئناف مشاركة موقع السيارة.' };
      }
      let geoError = '';
      const trackingOk = await driverLocationTracker.startTracking(
        rideId,
        currentUser.id,
        (msg) => {
          geoError = msg;
        },
      );
      if (!trackingOk && geoError) {
        return { ok: false, error: geoError };
      }
      return { ok: true, value: undefined };
    },
    [currentUser],
  );

  const completeRide = useCallback(
    async (rideId: string): Promise<TarhalResult<void>> => {
      if (!currentUser) {
        return { ok: false, error: 'يجب تسجيل الدخول.' };
      }
      const res = await tarhalRepository.completeRide(rideId);
      if (res.ok) {
        driverLocationTracker.stopTracking();
      }
      return res;
    },
    [currentUser],
  );

  const reviewDriverApplication = useCallback(
    async (
      applicationId: string,
      decision: 'approved' | 'rejected',
    ): Promise<TarhalResult<void>> => {
      if (!currentUser) {
        return { ok: false, error: 'يجب تسجيل الدخول كمشرف.' };
      }
      return tarhalRepository.reviewDriverApplication(currentUser.id, applicationId, decision);
    },
    [currentUser],
  );

  return (
    <TarhalContext.Provider
      value={{
        authReady,
        hasDriveAccess,
        currentUser,
        myRides,
        driverApplication,
        availableDriverRides,
        currentDriverRide,
        allDriverApplications,
        dataError,
        observeLiveRide,
        signInWithGoogle,
        connectGoogleDrive,
        logout,
        deleteAccountData,
        createRide,
        cancelRide,
        submitDriverApplication,
        acceptRide,
        startRideAndTracking,
        resumeTracking,
        completeRide,
        reviewDriverApplication,
      }}
    >
      {children}
    </TarhalContext.Provider>
  );
}

export function useTarhal(): TarhalContextValue {
  const ctx = useContext(TarhalContext);
  if (!ctx) {
    throw new Error('useTarhal must be used within TarhalProvider');
  }
  return ctx;
}
