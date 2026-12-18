export const RideLocationTimestampError = {
  INVALID_OBSERVED_AT: 'وقت الموقع غير صالح؛ تحقق من ضبط ساعة الهاتف.',
  INVALID_REFERENCE_TIME: 'وقت المرجع غير صالح.',
  OBSERVED_AT_TOO_FAR_IN_FUTURE: 'وقت الموقع غير صالح؛ تحقق من ضبط ساعة الهاتف.',
  OBSERVED_AT_BEFORE_STARTED_AT: 'تجاهلنا نقطة موقع التُقطت قبل بدء الرحلة.',
  OBSERVED_AT_NOT_NEWER_THAN_LATEST: 'تجاهلنا نقطة موقع أقدم من آخر تحديث محفوظ.',
} as const;

export type RideLocationTimestampErrorMessage =
  (typeof RideLocationTimestampError)[keyof typeof RideLocationTimestampError];

const MAX_FUTURE_SKEW_MS = 30_000;

export function validateRideLocationTimestamp(params: {
  observedAtMs: number;
  startedAtMs: number | null;
  latestUpdatedAtMs: number | null;
  nowMs?: number;
}): RideLocationTimestampErrorMessage | null {
  const { observedAtMs, startedAtMs, latestUpdatedAtMs, nowMs = Date.now() } = params;

  if (!Number.isFinite(observedAtMs) || observedAtMs <= 0) {
    return RideLocationTimestampError.INVALID_OBSERVED_AT;
  }
  if (!Number.isFinite(nowMs) || nowMs <= 0) {
    return RideLocationTimestampError.INVALID_REFERENCE_TIME;
  }
  if (observedAtMs > nowMs + MAX_FUTURE_SKEW_MS) {
    return RideLocationTimestampError.OBSERVED_AT_TOO_FAR_IN_FUTURE;
  }
  if (startedAtMs !== null && observedAtMs < startedAtMs) {
    return RideLocationTimestampError.OBSERVED_AT_BEFORE_STARTED_AT;
  }
  if (latestUpdatedAtMs !== null && observedAtMs <= latestUpdatedAtMs) {
    return RideLocationTimestampError.OBSERVED_AT_NOT_NEWER_THAN_LATEST;
  }
  return null;
}
