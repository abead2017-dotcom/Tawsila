import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let displayMessage = 'حدث خطأ غير متوقع أثناء تشغيل التطبيق.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed?.error) {
        displayMessage =
          parsed.error.includes('Missing or insufficient permissions')
            ? 'لا تملك الصلاحية لتنفيذ هذه العملية في قاعدة البيانات.'
            : `تعذر إتمام العملية: ${parsed.error}`;
      }
    } catch {
      if (error?.message) {
        displayMessage = error.message;
      }
    }
    return { hasError: true, message: displayMessage };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen w-full flex items-center justify-center p-6"
          style={{ backgroundColor: 'var(--tarhal-bg)', color: 'var(--tarhal-ink)' }}
        >
          <div
            className="w-full max-w-md rounded-[24px] border p-6 flex flex-col items-center text-center gap-3.5"
            style={{
              backgroundColor: 'var(--tarhal-surface)',
              borderColor: 'var(--tarhal-line)',
            }}
          >
            <div
              className="p-3.5 rounded-[18px]"
              style={{
                backgroundColor: 'var(--tarhal-error-surface)',
                color: 'var(--tarhal-error)',
              }}
            >
              <AlertCircle className="w-8 h-8" />
            </div>
            <h1 className="font-heading font-black text-[18px]">تعذر عرض الصفحة</h1>
            <p className="text-[13px] leading-[20px]" style={{ color: 'var(--tarhal-muted)' }}>
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[48px] rounded-[16px] font-heading font-bold text-[14px] flex items-center justify-center gap-2 cursor-pointer"
              style={{
                backgroundColor: 'var(--tarhal-primary)',
                color: 'var(--tarhal-on-primary)',
              }}
            >
              <RefreshCw className="w-4 h-4" />
              <span>إعادة تحميل التطبيق</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
