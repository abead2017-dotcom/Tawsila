import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ExternalLink,
  FilePlus2,
  FileText,
  FolderOpen,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import {
  AuthGate,
  TarhalPrimaryButton,
  TarhalScreenHeader,
} from '../components/TarhalComponents';
import { useTarhal } from '../context/TarhalContext';
import {
  deleteDriveFile,
  listDriveFiles,
  listRecentDriveActivity,
  renameDriveFile,
  uploadTextFileToDrive,
} from '../services/googleDriveService';
import type { DriveActivitySummary, DriveFileSummary } from '../types/tarhal';

function isSafeHttpsUrl(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function DriveFilesScreen({
  onBack,
  onOpenAuth,
}: {
  onBack: () => void;
  onOpenAuth: () => void;
}) {
  const { currentUser, hasDriveAccess, connectGoogleDrive } = useTarhal();

  const [files, setFiles] = useState<DriveFileSummary[]>([]);
  const [activities, setActivities] = useState<DriveActivitySummary[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [noticeText, setNoticeText] = useState('');

  // Quick note upload state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [uploading, setUploading] = useState(false);

  // Rename state + confirmation
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [pendingRename, setPendingRename] = useState<{
    id: string;
    oldName: string;
    newName: string;
  } | null>(null);

  // Delete confirmation state
  const [pendingDelete, setPendingDelete] = useState<DriveFileSummary | null>(null);
  const [mutationBusy, setMutationBusy] = useState(false);

  const loadDriveData = useCallback(async (query = '') => {
    setLoading(true);
    setErrorText('');
    const [filesRes, activityRes] = await Promise.all([
      listDriveFiles(query),
      listRecentDriveActivity(),
    ]);
    setLoading(false);

    if (filesRes.ok) {
      setFiles(filesRes.value);
    } else {
      setErrorText(filesRes.error);
    }

    if (activityRes.ok) {
      setActivities(activityRes.value);
    }
  }, []);

  useEffect(() => {
    if (currentUser && hasDriveAccess) {
      void loadDriveData('');
    }
  }, [currentUser, hasDriveAccess, loadDriveData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void loadDriveData(searchQuery);
  };

  const handleUploadNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = noteBody.trim();
    if (!content) {
      setErrorText('أدخل محتوى الملاحظة قبل الحفظ في Google Drive.');
      return;
    }
    setUploading(true);
    setErrorText('');
    setNoticeText('');
    const title = noteTitle.trim() || `ملاحظة_ترحال_${new Date().toISOString().slice(0, 10)}.txt`;
    const res = await uploadTextFileToDrive(title, content);
    setUploading(false);
    if (res.ok) {
      setNoteTitle('');
      setNoteBody('');
      setNoticeText(`تم حفظ الملف "${res.value.name}" في Google Drive.`);
      void loadDriveData(searchQuery);
    } else {
      setErrorText(res.error);
    }
  };

  const confirmRename = async () => {
    if (!pendingRename) return;
    setMutationBusy(true);
    setErrorText('');
    setNoticeText('');
    const res = await renameDriveFile(pendingRename.id, pendingRename.newName);
    setMutationBusy(false);
    if (res.ok) {
      setNoticeText(`تم تحديث اسم الملف إلى "${res.value.name}".`);
      setEditingId(null);
      setEditingName('');
      setPendingRename(null);
      void loadDriveData(searchQuery);
    } else {
      setErrorText(res.error);
      setPendingRename(null);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setMutationBusy(true);
    setErrorText('');
    setNoticeText('');
    const res = await deleteDriveFile(pendingDelete.id);
    setMutationBusy(false);
    if (res.ok) {
      setNoticeText(`تم حذف الملف "${pendingDelete.name}" من Google Drive.`);
      setPendingDelete(null);
      void loadDriveData(searchQuery);
    } else {
      setErrorText(res.error);
      setPendingDelete(null);
    }
  };

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <AuthGate
          currentUser={currentUser}
          title="ملفات Google Drive"
          onBack={onBack}
          onOpenAuth={onOpenAuth}
          onGoogleSignIn={connectGoogleDrive}
        >
          {() => (
            <div className="flex flex-col flex-1">
              <TarhalScreenHeader
                title="ملفات Google Drive"
                eyebrow="حفظ ومشاركة إيصالات الرحلات"
                onBack={onBack}
              />

              <div className="flex-1 px-5 py-2 pb-8 flex flex-col gap-4">
                {!hasDriveAccess ? (
                  <div
                    className="w-full rounded-[22px] border p-5 flex flex-col items-center text-center gap-3"
                    style={{
                      backgroundColor: 'var(--tarhal-surface)',
                      borderColor: 'var(--tarhal-line)',
                    }}
                  >
                    <div
                      className="p-3.5 rounded-[18px]"
                      style={{
                        backgroundColor: 'var(--tarhal-primary-container)',
                        color: 'var(--tarhal-primary)',
                      }}
                    >
                      <FolderOpen className="w-7 h-7" />
                    </div>
                    <h2 className="font-heading font-black text-[17px]">
                      أعد ربط Google Drive
                    </h2>
                    <p
                      className="text-[12px] leading-[19px]"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      لأسباب أمنية، لا يُحفظ رمز الوصول إلى Google Drive في التخزين الدائم للمتصفح. أعد تسجيل الدخول عبر Google لتفعيل الوصول في هذه الجلسة.
                    </p>
                    <div className="w-full max-w-xs">
                      <GoogleSignInButton
                        label={connecting ? 'جارٍ ربط Google Drive…' : 'ربط Google Drive في هذه الجلسة'}
                        disabled={connecting}
                        onClick={() => {
                          void (async () => {
                            setConnecting(true);
                            setErrorText('');
                            const res = await connectGoogleDrive();
                            setConnecting(false);
                            if (!res.ok) {
                              setErrorText(res.error);
                            }
                          })();
                        }}
                        testId="drive_reconnect_google_button"
                      />
                    </div>
                    {errorText ? (
                      <p
                        className="text-[11px] leading-[17px]"
                        style={{ color: 'var(--tarhal-error)' }}
                      >
                        {errorText}
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <>
                    {/* Search Form */}
                    <form onSubmit={handleSearch} className="flex items-center gap-2">
                      <div className="relative flex-1 flex items-center">
                        <Search
                          className="w-4 h-4 absolute right-3.5 pointer-events-none"
                          style={{ color: 'var(--tarhal-muted)' }}
                        />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="ابحث في ملفاتك على Drive…"
                          data-testid="drive_search_input"
                          className="w-full pr-10 pl-3.5 py-2.5 rounded-[14px] border text-[13px] outline-none"
                          style={{
                            backgroundColor: 'var(--tarhal-surface)',
                            borderColor: 'var(--tarhal-line)',
                            color: 'var(--tarhal-ink)',
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => void loadDriveData(searchQuery)}
                        disabled={loading}
                        aria-label="تحديث القائمة"
                        className="h-[44px] w-[44px] rounded-[14px] border flex items-center justify-center cursor-pointer shrink-0 disabled:opacity-50"
                        style={{
                          backgroundColor: 'var(--tarhal-surface)',
                          borderColor: 'var(--tarhal-line)',
                          color: 'var(--tarhal-primary)',
                        }}
                      >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                      </button>
                    </form>

                    {noticeText ? (
                      <div
                        className="w-full rounded-[14px] px-3.5 py-2.5 text-[12px]"
                        style={{
                          backgroundColor: 'var(--tarhal-primary-container)',
                          color: 'var(--tarhal-on-primary-container)',
                        }}
                      >
                        {noticeText}
                      </div>
                    ) : null}

                    {errorText ? (
                      <div
                        className="w-full rounded-[14px] px-3.5 py-2.5 text-[12px]"
                        style={{
                          backgroundColor: 'var(--tarhal-error-surface)',
                          color: 'var(--tarhal-error)',
                        }}
                      >
                        {errorText}
                      </div>
                    ) : null}

                    {/* Quick Upload Note */}
                    <form
                      onSubmit={handleUploadNote}
                      className="w-full rounded-[20px] border p-4 flex flex-col gap-2.5"
                      style={{
                        backgroundColor: 'var(--tarhal-surface)',
                        borderColor: 'var(--tarhal-line)',
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <FilePlus2
                          className="w-5 h-5"
                          style={{ color: 'var(--tarhal-primary)' }}
                        />
                        <h2 className="font-heading font-bold text-[14px]">
                          رفع ملاحظة نصية إلى Drive
                        </h2>
                      </div>
                      <input
                        type="text"
                        value={noteTitle}
                        onChange={(e) => setNoteTitle(e.target.value)}
                        placeholder="اسم الملف (مثال: ملاحظات_رحلتي.txt)"
                        maxLength={120}
                        data-testid="drive_note_title_input"
                        className="w-full px-3.5 py-2.5 rounded-[13px] border text-[13px] outline-none"
                        style={{
                          backgroundColor: 'var(--tarhal-bg)',
                          borderColor: 'var(--tarhal-line)',
                          color: 'var(--tarhal-ink)',
                        }}
                      />
                      <textarea
                        rows={2}
                        value={noteBody}
                        onChange={(e) => setNoteBody(e.target.value)}
                        placeholder="اكتب محتوى الملاحظة أو تفاصيل المشوار…"
                        data-testid="drive_note_body_input"
                        className="w-full px-3.5 py-2.5 rounded-[13px] border text-[13px] outline-none resize-none"
                        style={{
                          backgroundColor: 'var(--tarhal-bg)',
                          borderColor: 'var(--tarhal-line)',
                          color: 'var(--tarhal-ink)',
                        }}
                      />
                      <TarhalPrimaryButton
                        type="submit"
                        title={uploading ? 'جارٍ الرفع إلى Drive…' : 'حفظ في Google Drive'}
                        icon={<Upload className="w-4 h-4" />}
                        disabled={uploading}
                        testId="drive_upload_button"
                      />
                    </form>

                    {/* Files List */}
                    <div className="flex flex-col gap-2.5">
                      <h2 className="font-heading font-bold text-[14px]">
                        الملفات الأخيرة ({files.length})
                      </h2>

                      {loading && files.length === 0 ? (
                        <p
                          className="text-[12px] py-4 text-center"
                          style={{ color: 'var(--tarhal-muted)' }}
                        >
                          جارٍ جلب الملفات من Google Drive…
                        </p>
                      ) : files.length === 0 ? (
                        <div
                          className="w-full rounded-[18px] border p-5 text-center"
                          style={{
                            backgroundColor: 'var(--tarhal-surface)',
                            borderColor: 'var(--tarhal-line)',
                          }}
                        >
                          <p
                            className="text-[12px]"
                            style={{ color: 'var(--tarhal-muted)' }}
                          >
                            لا توجد ملفات مطابقة.
                          </p>
                        </div>
                      ) : (
                        files.map((file) => {
                          const isEditing = editingId === file.id;
                          return (
                            <div
                              key={file.id}
                              className="w-full rounded-[18px] border p-3.5 flex flex-col gap-2"
                              style={{
                                backgroundColor: 'var(--tarhal-surface)',
                                borderColor: 'var(--tarhal-line)',
                              }}
                            >
                              <div className="flex items-start justify-between gap-2.5">
                                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                                  <span
                                    className="p-2 rounded-[12px] shrink-0"
                                    style={{
                                      backgroundColor: 'var(--tarhal-primary-container)',
                                      color: 'var(--tarhal-primary)',
                                    }}
                                  >
                                    <FileText className="w-4 h-4" />
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    {isEditing ? (
                                      <input
                                        type="text"
                                        value={editingName}
                                        onChange={(e) => setEditingName(e.target.value)}
                                        maxLength={120}
                                        className="w-full px-2.5 py-1.5 rounded-[10px] border text-[13px] outline-none"
                                        style={{
                                          backgroundColor: 'var(--tarhal-bg)',
                                          borderColor: 'var(--tarhal-primary)',
                                          color: 'var(--tarhal-ink)',
                                        }}
                                      />
                                    ) : (
                                      <p className="font-heading font-bold text-[13px] truncate">
                                        {file.name}
                                      </p>
                                    )}
                                    {file.modifiedTime ? (
                                      <p
                                        className="text-[11px]"
                                        style={{ color: 'var(--tarhal-muted)' }}
                                      >
                                        {new Intl.DateTimeFormat('ar', {
                                          dateStyle: 'medium',
                                          timeStyle: 'short',
                                        }).format(new Date(file.modifiedTime))}
                                      </p>
                                    ) : null}
                                  </div>
                                </div>

                                {isSafeHttpsUrl(file.webViewLink) ? (
                                  <a
                                    href={file.webViewLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="فتح في Drive"
                                    className="p-2 rounded-[10px] border shrink-0"
                                    style={{
                                      borderColor: 'var(--tarhal-line)',
                                      color: 'var(--tarhal-primary)',
                                    }}
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                  </a>
                                ) : null}
                              </div>

                              <div className="flex items-center gap-2 pt-1">
                                {isEditing ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const trimmed = editingName.trim();
                                        if (!trimmed || trimmed === file.name) {
                                          setEditingId(null);
                                          return;
                                        }
                                        setPendingRename({
                                          id: file.id,
                                          oldName: file.name,
                                          newName: trimmed,
                                        });
                                      }}
                                      className="px-3 py-1.5 rounded-[10px] font-heading font-bold text-[11px] cursor-pointer"
                                      style={{
                                        backgroundColor: 'var(--tarhal-primary)',
                                        color: 'var(--tarhal-on-primary)',
                                      }}
                                    >
                                      حفظ الاسم
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingId(null);
                                        setEditingName('');
                                      }}
                                      className="px-3 py-1.5 rounded-[10px] border font-heading font-bold text-[11px] cursor-pointer"
                                      style={{
                                        borderColor: 'var(--tarhal-line)',
                                        color: 'var(--tarhal-muted)',
                                      }}
                                    >
                                      إلغاء
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingId(file.id);
                                        setEditingName(file.name);
                                      }}
                                      data-testid={`drive_rename_${file.id}`}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] border font-heading font-bold text-[11px] cursor-pointer"
                                      style={{
                                        borderColor: 'var(--tarhal-line)',
                                        color: 'var(--tarhal-ink)',
                                      }}
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                      <span>إعادة تسمية</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setPendingDelete(file)}
                                      data-testid={`drive_delete_${file.id}`}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] font-heading font-bold text-[11px] cursor-pointer"
                                      style={{
                                        backgroundColor: 'var(--tarhal-error-surface)',
                                        color: 'var(--tarhal-error)',
                                      }}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>حذف</span>
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Recent Activity */}
                    {activities.length > 0 ? (
                      <div className="flex flex-col gap-2 pt-1">
                        <div className="flex items-center gap-2">
                          <Activity
                            className="w-4 h-4"
                            style={{ color: 'var(--tarhal-primary)' }}
                          />
                          <h2 className="font-heading font-bold text-[14px]">
                            أحدث الأنشطة
                          </h2>
                        </div>
                        <div
                          className="w-full rounded-[18px] border divide-y"
                          style={{
                            backgroundColor: 'var(--tarhal-surface)',
                            borderColor: 'var(--tarhal-line)',
                          }}
                        >
                          {activities.map((item, idx) => (
                            <div
                              key={`${item.targetName}-${item.timestamp}-${idx}`}
                              className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-[12px]"
                              style={{ borderColor: 'var(--tarhal-line)' }}
                            >
                              <span className="truncate font-bold">{item.targetName}</span>
                              <span
                                className="shrink-0 text-[11px]"
                                style={{ color: 'var(--tarhal-muted)' }}
                              >
                                {item.actionLabel}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          )}
        </AuthGate>
      </div>

      <ConfirmationDialog
        open={pendingRename !== null}
        title="تأكيد إعادة التسمية"
        description={
          pendingRename
            ? `هل تريد تغيير اسم الملف من "${pendingRename.oldName}" إلى "${pendingRename.newName}"؟`
            : ''
        }
        confirmLabel="تأكيد التغيير"
        busy={mutationBusy}
        onConfirm={() => {
          void confirmRename();
        }}
        onCancel={() => setPendingRename(null)}
      />

      <ConfirmationDialog
        open={pendingDelete !== null}
        title="تأكيد حذف الملف"
        description={
          pendingDelete
            ? `سيُحذف الملف "${pendingDelete.name}" من Google Drive. هل تريد المتابعة؟`
            : ''
        }
        confirmLabel="حذف الملف"
        isDestructive
        busy={mutationBusy}
        onConfirm={() => {
          void confirmDelete();
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
