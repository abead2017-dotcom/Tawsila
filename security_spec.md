# Tarhal Firestore Security Specification

## 1. Data Invariants
1. **Verified Auth & Identity Integrity**: All writes and private reads require `request.auth != null && request.auth.token.email_verified == true`. User-owned documents must match `request.auth.uid`.
2. **PII Isolation**: User email addresses are stored only in `/users/{userId}/private/info` and `/driver_applications/{userId}`, both readable strictly by the owning user or verified admins. `/users/{userId}` stores no PII and no mutable role flags.
3. **Admin Privilege Protection**: Admin access is granted only via `/admins/{uid}` existence or verified owner email `abead2017@gmail.com` (`email_verified == true`). Unverified email claims or client-written role fields are rejected.
4. **Driver Application Integrity**: Users can only submit `pending` applications for themselves with valid `vehicleId` (`economy`, `family`, `4x4`, `van`, `bus`). Only admins can transition `pending` -> `approved` or `rejected`. Rejected users may only resubmit `rejected` -> `pending`.
5. **Ride State Machine**:
   - Creation: Only `passengerId == request.auth.uid`, `status == 'requested'`, `driverId == null`, non-empty `origin`/`destination` (`1..255` chars), valid `vehicleId`, `createdAt == request.time`, `updatedAt == request.time`.
   - Accept: Only an approved driver whose `driver_applications/{uid}.vehicleId == existing().vehicleId` can transition `requested` -> `accepted` and set `driverId = request.auth.uid`.
   - Start: Only the assigned `driverId` can transition `accepted` -> `in_progress`.
   - Complete: Only the assigned `driverId` can transition `in_progress` -> `completed`.
   - Cancel: Only the owning `passengerId` can transition `requested` or `accepted` -> `cancelled`.
   - Terminal State Locking: `completed` and `cancelled` rides cannot be updated by non-admins.
6. **Live Location Master Gate**: `/rides/{rideId}/location/{locId}` requires `locId == 'live'`, parent `/rides/{rideId}` must exist, be `in_progress`, and have `driverId == request.auth.uid` for writes. Reads are restricted strictly to `passengerId` or `driverId` of the parent ride.

## 2. The "Dirty Dozen" Payloads
1. **Shadow Field on Ride Create**: `{ passengerId: "u1", passengerName: "Ali", vehicleId: "economy", origin: "A", destination: "B", status: "requested", createdAt: serverTime, updatedAt: serverTime, isAdmin: true }` -> `PERMISSION_DENIED` (blocked by `keys().hasOnly(...)`).
2. **Spoofed Passenger ID on Ride Create**: `{ passengerId: "other-user", passengerName: "Ali", vehicleId: "economy", origin: "A", destination: "B", status: "requested", createdAt: serverTime, updatedAt: serverTime }` -> `PERMISSION_DENIED` (identity integrity check).
3. **Self-Approved Driver Application**: `{ userId: "u1", applicantName: "Ali", applicantEmail: "a@b.com", vehicleId: "economy", status: "approved", createdAt: serverTime, updatedAt: serverTime }` -> `PERMISSION_DENIED` (must start as `pending`).
4. **User Self-Approving Pending Application on Update**: `{ status: "approved", updatedAt: serverTime }` by applicant -> `PERMISSION_DENIED` (only admin can approve).
5. **Unapproved Driver Accepting Ride**: Update `/rides/r1` to `{ driverId: "u2", driverName: "Driver", status: "accepted", acceptedAt: serverTime, updatedAt: serverTime }` without approved application -> `PERMISSION_DENIED`.
6. **Mismatched Vehicle Driver Accepting Ride**: Approved `bus` driver attempting to accept an `economy` ride -> `PERMISSION_DENIED`.
7. **State Shortcutting (Requested -> Completed)**: Driver attempting to update `/rides/r1` from `requested` directly to `completed` -> `PERMISSION_DENIED`.
8. **Terminal State Mutation**: Passenger or driver attempting to update a `completed` or `cancelled` ride -> `PERMISSION_DENIED`.
9. **Cancel After In-Progress**: Passenger attempting to cancel a ride with `status == 'in_progress'` -> `PERMISSION_DENIED`.
10. **PII Leak Read**: User `u2` attempting `get` on `/users/u1/private/info` -> `PERMISSION_DENIED`.
11. **Location Hijack / Out-of-Bounds Coordinates**: Non-driver or `latitude: 999` writing to `/rides/r1/location/live` -> `PERMISSION_DENIED`.
12. **Resource Poisoning / Invalid ID**: Writing document with 500-char ID or 10KB `origin` string -> `PERMISSION_DENIED`.
