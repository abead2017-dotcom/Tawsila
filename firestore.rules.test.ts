/**
 * Security verification specification for Tarhal Firestore rules.
 * Maps each of the Dirty Dozen adversarial payloads to expected PERMISSION_DENIED outcomes.
 */

export interface DirtyDozenCase {
  id: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actorUid: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 'shadow_field_on_ride_create',
    targetPath: '/rides/ride1',
    operation: 'create',
    actorUid: 'u1',
    payload: {
      passengerId: 'u1',
      passengerName: 'Ali',
      vehicleId: 'economy',
      origin: 'A',
      destination: 'B',
      status: 'requested',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'spoofed_passenger_id',
    targetPath: '/rides/ride2',
    operation: 'create',
    actorUid: 'u1',
    payload: {
      passengerId: 'u2',
      passengerName: 'Ali',
      vehicleId: 'economy',
      origin: 'A',
      destination: 'B',
      status: 'requested',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'self_approved_driver_application',
    targetPath: '/driver_applications/u1',
    operation: 'create',
    actorUid: 'u1',
    payload: {
      userId: 'u1',
      applicantName: 'Ali',
      applicantEmail: 'ali@example.com',
      vehicleId: 'economy',
      status: 'approved',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'applicant_updates_own_status_to_approved',
    targetPath: '/driver_applications/u1',
    operation: 'update',
    actorUid: 'u1',
    payload: { status: 'approved' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'unapproved_driver_accepts_ride',
    targetPath: '/rides/ride1',
    operation: 'update',
    actorUid: 'u2',
    payload: { driverId: 'u2', status: 'accepted' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'mismatched_vehicle_driver_accepts_ride',
    targetPath: '/rides/ride1',
    operation: 'update',
    actorUid: 'bus_driver',
    payload: { driverId: 'bus_driver', status: 'accepted' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'state_shortcut_requested_to_completed',
    targetPath: '/rides/ride1',
    operation: 'update',
    actorUid: 'u2',
    payload: { status: 'completed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'terminal_state_mutation',
    targetPath: '/rides/completed_ride',
    operation: 'update',
    actorUid: 'u1',
    payload: { origin: 'Hacked' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'cancel_ride_after_in_progress',
    targetPath: '/rides/in_progress_ride',
    operation: 'update',
    actorUid: 'u1',
    payload: { status: 'cancelled' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'pii_blanket_read_private_user_info',
    targetPath: '/users/u1/private/info',
    operation: 'get',
    actorUid: 'u2',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'location_hijack_or_invalid_coords',
    targetPath: '/rides/ride1/location/live',
    operation: 'create',
    actorUid: 'u3',
    payload: {
      rideId: 'ride1',
      driverId: 'u3',
      latitude: 999,
      longitude: 46.7,
      observedAtMs: 1700000000000,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'resource_poisoning_oversized_origin',
    targetPath: '/rides/ride_poison',
    operation: 'create',
    actorUid: 'u1',
    payload: {
      passengerId: 'u1',
      passengerName: 'Ali',
      vehicleId: 'economy',
      origin: 'x'.repeat(500),
      destination: 'B',
      status: 'requested',
    },
    expected: 'PERMISSION_DENIED',
  },
];
