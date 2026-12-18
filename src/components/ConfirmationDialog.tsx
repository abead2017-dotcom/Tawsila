import { AlertTriangle, X } from 'lucide-react';

export function ConfirmationDialog({
  open,
  title,
  description,
  confirmLabel = 'تأكيد',
  cancelLabel = 'إلغاء',
  isDestructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tarhal-confirm-title"
    >
      <div
        className="w-full max-w-sm rounded-[24px] border p-5 shadow-xl flex flex-col gap-4"
        style={{
          backgroundColor: 'var(--tarhal-surface)',
          borderColor: 'var(--tarhal-line)',
          color: 'var(--tarhal-ink)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isDestructive
                  ? 'var(--tarhal-error-surface)'
                  : 'var(--tarhal-secondary-container)',
                color: isDestructive ? 'var(--tarhal-error)' : 'var(--tarhal-primary)',
              }}
            >
              <AlertTriangle className="w-5 h-5" />
            </span>
            <h2
              id="tarhal-confirm-title"
              className="font-heading font-black text-[16px] leading-[22px]"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="إغلاق"
            className="p-1.5 rounded-full cursor-pointer disabled:opacity-50"
            style={{ color: 'var(--tarhal-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p
          className="text-[13px] leading-[20px]"
          style={{ color: 'var(--tarhal-muted)' }}
        >
          {description}
        </p>

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            data-testid="confirm_dialog_cancel"
            className="flex-1 min-h-[46px] px-4 rounded-[14px] border font-heading font-bold text-[13px] cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: 'var(--tarhal-surface)',
              borderColor: 'var(--tarhal-line)',
              color: 'var(--tarhal-ink)',
            }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            data-testid="confirm_dialog_confirm"
            className="flex-1 min-h-[46px] px-4 rounded-[14px] font-heading font-bold text-[13px] cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: isDestructive
                ? 'var(--tarhal-error)'
                : 'var(--tarhal-primary)',
              color: isDestructive ? '#ffffff' : 'var(--tarhal-on-primary)',
            }}
          >
            {busy ? 'جارٍ التنفيذ…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
