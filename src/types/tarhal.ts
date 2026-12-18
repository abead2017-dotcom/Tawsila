export type UserRole = 'user' | 'admin';

export type DriverApplicationStatus = 'pending' | 'approved' | 'rejected';

export type RideStatus =
  | 'requested'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type VehicleId = 'economy' | 'family' | '4x4' | 'van' | 'bus';

export interface UserEntity {
  id: string;
  name: string | null;
  email: string;
  verified: boolean;
  role: UserRole;
  createdAt: number;
}

export interface DriverApplicationEntity {
  id: string;
  userId: string;
  applicantName: string | null;
  applicantEmail: string | null;
  vehicleId: VehicleId;
  status: DriverApplicationStatus;
  reviewedBy: string | null;
  reviewedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface DriverApplicationWithUser {
  application: DriverApplicationEntity;
  userName: string | null;
  userEmail: string | null;
}

export interface RideEntity {
  id: string;
  passengerId: string;
  passengerName: string | null;
  driverId: string | null;
  driverName: string | null;
  vehicleId: VehicleId;
  origin: string;
  destination: string;
  status: RideStatus;
  createdAt: number;
  acceptedAt: number | null;
  startedAt: number | null;
  completedAt: number | null;
  cancelledAt: number | null;
  updatedAt: number;
}

export interface RideLocationEntity {
  rideId: string;
  driverId: string;
  latitude: number;
  longitude: number;
  accuracy: number | null;
  heading: number | null;
  speed: number | null;
  observedAtMs: number;
  updatedAt: number;
}

export interface RideLiveState {
  ride: RideEntity;
  driverName: string | null;
  location: RideLocationEntity | null;
}

export interface VehicleCategory {
  id: VehicleId;
  name: string;
  title: string;
  seats: number;
  description: string;
  suitableFor: string;
  features: string[];
  imageSrc: string;
}

export interface DriveFileSummary {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
}

export interface DriveActivitySummary {
  timestamp: string;
  actionLabel: string;
  targetName: string;
}

export type TarhalResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };
