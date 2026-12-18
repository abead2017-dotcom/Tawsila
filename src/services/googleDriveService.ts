import { clearDriveAccessToken, getDriveAccessToken } from '../firebase';
import type {
  DriveActivitySummary,
  DriveFileSummary,
  RideEntity,
  TarhalResult,
} from '../types/tarhal';

const DRIVE_FILES_API = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
const DRIVE_ACTIVITY_API = 'https://driveactivity.googleapis.com/v2/activity:query';

function requireToken(): string | null {
  return getDriveAccessToken();
}

function handleUnauthorized(status: number): boolean {
  if (status === 401) {
    clearDriveAccessToken();
    return true;
  }
  return false;
}

async function parseDriveErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const payload = (await res.json()) as {
      error?: { message?: string; status?: string; errors?: Array<{ reason?: string }> };
    };
    const msg = payload?.error?.message ?? '';
    const reason = payload?.error?.errors?.[0]?.reason ?? '';
    if (
      reason === 'accessNotConfigured' ||
      msg.includes('has not been used in project') ||
      msg.includes('API has not been enabled')
    ) {
      return 'خدمة Google Drive API غير مفعّلة في مشروع Google Cloud. فعّلها من لوحة التحكم ثم أعد المحاولة.';
    }
    if (reason === 'insufficientPermissions' || msg.includes('insufficient authentication scopes')) {
      clearDriveAccessToken();
      return 'لم تُمنح صلاحية Google Drive في هذه الجلسة. اضغط على زر ربط Google Drive وأوافق على الأذونات.';
    }
    if (res.status === 403) {
      return `${fallback} (رفضت Google Drive الطلب: ${msg || '403'})`;
    }
    return msg ? `${fallback} (${msg})` : fallback;
  } catch {
    return fallback;
  }
}

export async function listDriveFiles(
  searchQuery = '',
): Promise<TarhalResult<DriveFileSummary[]>> {
  const token = requireToken();
  if (!token) {
    return { ok: false, error: 'يلزم ربط حساب Google Drive للوصول إلى الملفات.' };
  }

  try {
    const clean = searchQuery.trim().replace(/'/g, "\\'");
    const qParts = ['trashed = false'];
    if (clean) {
      qParts.push(`name contains '${clean}'`);
    }
    const params = new URLSearchParams({
      pageSize: '25',
      orderBy: 'modifiedTime desc',
      fields: 'files(id,name,mimeType,modifiedTime,size,webViewLink)',
      q: qParts.join(' and '),
    });

    const res = await fetch(`${DRIVE_FILES_API}?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (handleUnauthorized(res.status)) {
      return { ok: false, error: 'انتهت جلسة Google Drive. أعد تسجيل الدخول عبر Google.' };
    }
    if (!res.ok) {
      return {
        ok: false,
        error: await parseDriveErrorMessage(res, 'تعذر جلب الملفات من Google Drive حاليًا.'),
      };
    }

    const data = (await res.json()) as { files?: DriveFileSummary[] };
    return { ok: true, value: Array.isArray(data.files) ? data.files : [] };
  } catch {
    return { ok: false, error: 'تعذر الاتصال بخدمة Google Drive. تحقق من الشبكة.' };
  }
}

export async function listRecentDriveActivity(): Promise<TarhalResult<DriveActivitySummary[]>> {
  const token = requireToken();
  if (!token) {
    return { ok: false, error: 'يلزم ربط حساب Google Drive لعرض النشاط.' };
  }

  try {
    const res = await fetch(DRIVE_ACTIVITY_API, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pageSize: 8 }),
    });

    if (handleUnauthorized(res.status)) {
      return { ok: false, error: 'انتهت جلسة Google Drive. أعد تسجيل الدخول عبر Google.' };
    }
    if (!res.ok) {
      return { ok: true, value: [] };
    }

    const data = (await res.json()) as {
      activities?: Array<{
        timestamp?: string;
        primaryActionDetail?: Record<string, unknown>;
        targets?: Array<{ driveItem?: { title?: string } }>;
      }>;
    };

    const items: DriveActivitySummary[] = (data.activities ?? []).map((act) => {
      const actionKey = act.primaryActionDetail
        ? Object.keys(act.primaryActionDetail)[0] ?? 'edit'
        : 'edit';
      const actionMap: Record<string, string> = {
        create: 'إنشاء ملف',
        edit: 'تعديل',
        rename: 'إعادة تسمية',
        delete: 'حذف',
        move: 'نقل',
        restore: 'استعادة',
      };
      return {
        timestamp: act.timestamp ?? '',
        actionLabel: actionMap[actionKey] ?? 'نشاط على الملف',
        targetName: act.targets?.[0]?.driveItem?.title ?? 'ملف في Drive',
      };
    });

    return { ok: true, value: items };
  } catch {
    return { ok: true, value: [] };
  }
}

export async function uploadTextFileToDrive(
  fileName: string,
  content: string,
): Promise<TarhalResult<DriveFileSummary>> {
  const token = requireToken();
  if (!token) {
    return { ok: false, error: 'يلزم ربط حساب Google Drive قبل حفظ الملف.' };
  }

  const cleanName = fileName.trim().slice(0, 120) || `ترحال_${Date.now()}.txt`;
  const metadata = {
    name: cleanName,
    mimeType: 'text/plain',
  };

  const boundary = `tarhal_boundary_${Date.now()}`;
  const body =
    `--${boundary}\r\n` +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    'Content-Type: text/plain; charset=UTF-8\r\n\r\n' +
    `${content}\r\n` +
    `--${boundary}--`;

  try {
    const res = await fetch(`${DRIVE_UPLOAD_API}&fields=id,name,mimeType,modifiedTime,size,webViewLink`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    });

    if (handleUnauthorized(res.status)) {
      return { ok: false, error: 'انتهت جلسة Google Drive. أعد تسجيل الدخول عبر Google.' };
    }
    if (!res.ok) {
      return {
        ok: false,
        error: await parseDriveErrorMessage(res, 'تعذر حفظ الملف في Google Drive.'),
      };
    }

    const file = (await res.json()) as DriveFileSummary;
    return { ok: true, value: file };
  } catch {
    return { ok: false, error: 'حدث خطأ أثناء رفع الملف إلى Google Drive.' };
  }
}

export async function exportRideReceiptToDrive(
  ride: RideEntity,
  vehicleTitle: string,
): Promise<TarhalResult<DriveFileSummary>> {
  const createdFormatted = new Intl.DateTimeFormat('ar', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(ride.createdAt));

  const lines = [
    'ملخص رحلة ترحال',
    '================',
    `رقم الرحلة: ${ride.id}`,
    `فئة المركبة: ${vehicleTitle}`,
    `نقطة الانطلاق: ${ride.origin}`,
    `الوجهة: ${ride.destination}`,
    `الحالة: ${ride.status}`,
    `الراكب: ${ride.passengerName || 'راكب ترحال'}`,
    `السائق: ${ride.driverName || 'لم يُعيّن بعد'}`,
    `تاريخ الطلب: ${createdFormatted}`,
  ];

  const safeDate = new Date(ride.createdAt).toISOString().slice(0, 10);
  return uploadTextFileToDrive(
    `رحلة_ترحال_${safeDate}_${ride.id.slice(0, 6)}.txt`,
    lines.join('\n'),
  );
}

// Caller MUST confirm with user via ConfirmationDialog before calling renameDriveFile.
export async function renameDriveFile(
  fileId: string,
  newName: string,
): Promise<TarhalResult<DriveFileSummary>> {
  const token = requireToken();
  if (!token) {
    return { ok: false, error: 'يلزم ربط حساب Google Drive لتعديل اسم الملف.' };
  }
  const clean = newName.trim();
  if (!clean) {
    return { ok: false, error: 'أدخل اسمًا صالحًا للملف.' };
  }

  try {
    const res = await fetch(
      `${DRIVE_FILES_API}/${encodeURIComponent(fileId)}?fields=id,name,mimeType,modifiedTime,size,webViewLink`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: clean }),
      },
    );

    if (handleUnauthorized(res.status)) {
      return { ok: false, error: 'انتهت جلسة Google Drive. أعد تسجيل الدخول عبر Google.' };
    }
    if (!res.ok) {
      return {
        ok: false,
        error: await parseDriveErrorMessage(res, 'تعذر تحديث اسم الملف في Google Drive.'),
      };
    }

    const updated = (await res.json()) as DriveFileSummary;
    return { ok: true, value: updated };
  } catch {
    return { ok: false, error: 'تعذر الاتصال بخدمة Google Drive.' };
  }
}

// Caller MUST confirm with user via ConfirmationDialog before calling deleteDriveFile.
export async function deleteDriveFile(fileId: string): Promise<TarhalResult<void>> {
  const token = requireToken();
  if (!token) {
    return { ok: false, error: 'يلزم ربط حساب Google Drive لحذف الملف.' };
  }

  try {
    const res = await fetch(`${DRIVE_FILES_API}/${encodeURIComponent(fileId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (handleUnauthorized(res.status)) {
      return { ok: false, error: 'انتهت جلسة Google Drive. أعد تسجيل الدخول عبر Google.' };
    }
    if (!res.ok) {
      return {
        ok: false,
        error: await parseDriveErrorMessage(res, 'تعذر حذف الملف من Google Drive.'),
      };
    }

    return { ok: true, value: undefined };
  } catch {
    return { ok: false, error: 'تعذر الاتصال بخدمة Google Drive.' };
  }
}
