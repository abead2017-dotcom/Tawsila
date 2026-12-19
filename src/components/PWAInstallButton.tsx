import { useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (isInstallable) {
            void install();
          } else {
            setShowGuide(true);
          }
        }}
        data-testid="pwa_install_button"
        className="min-h-[48px] px-3 py-2.5 rounded-[14px] border flex items-center gap-2 cursor-pointer transition-colors"
        style={{
          backgroundColor: 'var(--tarhal-primary-container)',
          borderColor: 'var(--tarhal-primary)',
          color: 'var(--tarhal-on-primary-container)',
        }}
      >
        <Download
          className="w-[18px] h-[18px]"
          style={{ color: 'var(--tarhal-primary)' }}
        />
        <span className="font-heading font-bold text-[12px] leading-[16px]">
          تثبيت التطبيق
        </span>
      </button>

      {showGuide ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            className="w-full max-w-sm rounded-[24px] border p-5 flex flex-col gap-3 shadow-xl"
            style={{
              backgroundColor: 'var(--tarhal-surface)',
              borderColor: 'var(--tarhal-line)',
              color: 'var(--tarhal-ink)',
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Share2
                  className="w-5 h-5"
                  style={{ color: 'var(--tarhal-primary)' }}
                />
                <h3 className="font-heading font-black text-[16px]">
                  تثبيت توصيلة على جهازك
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق"
                className="p-1.5 rounded-lg cursor-pointer"
                style={{ color: 'var(--tarhal-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol
                className="text-[13px] leading-[22px] list-decimal list-inside space-y-1"
                style={{ color: 'var(--tarhal-muted)' }}
              >
                <li>اضغط على زر المشاركة في شريط Safari بالأسفل.</li>
                <li>مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية».</li>
                <li>اضغط «إضافة» ليظهر تطبيق توصيلة على جهازك.</li>
              </ol>
            ) : (
              <ol
                className="text-[13px] leading-[22px] list-decimal list-inside space-y-1"
                style={{ color: 'var(--tarhal-muted)' }}
              >
                <li>افتح التطبيق في تبويب مستقل أو عبر متصفح Chrome / Edge.</li>
                <li>اضغط على أيقونة التثبيت في شريط العنوان أو قائمة المتصفح.</li>
                <li>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-[14px] font-heading font-bold text-[13px] cursor-pointer"
              style={{
                backgroundColor: 'var(--tarhal-primary)',
                color: 'var(--tarhal-on-primary)',
              }}
            >
              حسنًا
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
