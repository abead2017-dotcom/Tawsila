import { useState } from 'react';
import {
  FileEdit,
  FileText,
  FolderOpen,
  Lock,
  LogOut,
  Map as MapIcon,
  Route,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import {
  AuthGate,
  TarhalPrimaryButton,
  TarhalScreenHeader,
} from '../components/TarhalComponents';
import { useTarhal } from '../context/TarhalContext';

export function AuthScreen({
  onBack,
  onOpenPrivacy,
  onAuthenticated,
}: {
  onBack: () => void;
  onOpenPrivacy: () => void;
  onAuthenticated: () => void;
}) {
  const { signInWithGoogle } = useTarhal();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setError('');
    const res = await signInWithGoogle();
    setBusy(false);
    if (res.ok) {
      onAuthenticated();
    } else {
      setError(res.error);
    }
  };

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <TarhalScreenHeader title="تسجيل الدخول" eyebrow="ترحال" onBack={onBack} />

        <div className="flex-1 px-6 py-8 flex flex-col justify-center gap-4">
          <div
            className="w-full rounded-[24px] border p-6 flex flex-col items-center text-center gap-3.5"
            style={{
              backgroundColor: 'var(--tarhal-surface)',
              borderColor: 'var(--tarhal-line)',
            }}
          >
            <div
              className="p-4 rounded-[20px]"
              style={{
                backgroundColor: 'var(--tarhal-primary-container)',
                color: 'var(--tarhal-primary)',
              }}
            >
              <Lock className="w-8 h-8" />
            </div>

            <h2 className="font-heading font-black text-[22px] leading-[30px]">
              الدخول بحساب Google
            </h2>
            <p
              className="text-[13px] leading-[20px]"
              style={{ color: 'var(--tarhal-muted)' }}
            >
              سجّل الدخول بحساب Google لحفظ رحلاتك في السحابة، والتقديم كسائق، وحفظ ملخصات الرحلات في Google Drive بأمان.
            </p>

            <div className="w-full pt-2">
              <GoogleSignInButton
                label={busy ? 'جارٍ تسجيل الدخول…' : 'تسجيل الدخول عبر Google'}
                disabled={busy}
                onClick={() => {
                  void handleGoogleSignIn();
                }}
                testId="auth_google_signin_button"
              />
            </div>

            {error ? (
              <p
                className="text-[11px] leading-[17px]"
                style={{ color: 'var(--tarhal-error)' }}
              >
                {error}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onOpenPrivacy}
            className="self-center font-heading font-bold text-[13px] py-1.5 px-3 cursor-pointer"
            style={{ color: 'var(--tarhal-primary)' }}
          >
            مسودة سياسة الخصوصية
          </button>
        </div>
      </div>
    </div>
  );
}

export function AccountScreen({
  onBack,
  onOpenAuth,
  onOpenDeleteAccount,
  onOpenPrivacy,
  onOpenDrive,
  onLoggedOut,
}: {
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenDeleteAccount: () => void;
  onOpenPrivacy: () => void;
  onOpenDrive: () => void;
  onLoggedOut: () => void;
}) {
  const { currentUser, hasDriveAccess, signInWithGoogle, logout } = useTarhal();

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <AuthGate
          currentUser={currentUser}
          title="حسابي"
          onBack={onBack}
          onOpenAuth={onOpenAuth}
          onGoogleSignIn={signInWithGoogle}
        >
          {(user) => (
            <div className="flex flex-col flex-1">
              <TarhalScreenHeader title="حسابي" eyebrow="ترحال" onBack={onBack} />

              <div className="flex-1 px-5.5 py-3 flex flex-col gap-3.5">
                <div
                  className="w-full rounded-[20px] border p-4.5 flex flex-col gap-1.5"
                  style={{
                    backgroundColor: 'var(--tarhal-surface)',
                    borderColor: 'var(--tarhal-line)',
                  }}
                >
                  <p className="font-heading font-black text-[18px] leading-[25px]">
                    {user.name || 'حساب ترحال'}
                  </p>
                  <p
                    className="text-[13px] leading-[20px]"
                    style={{ color: 'var(--tarhal-primary)' }}
                  >
                    {user.email}
                  </p>
                  <p
                    className="text-[11px] leading-[17px] pt-1"
                    style={{ color: 'var(--tarhal-muted)' }}
                  >
                    حالة Google Drive:{' '}
                    {hasDriveAccess
                      ? 'متصل في الجلسة الحالية'
                      : 'غير متصل حاليًا (أعد تسجيل الدخول لتفعيل الرفع)'}
                  </p>
                </div>

                <TarhalPrimaryButton
                  title="ملفات Google Drive"
                  onClick={onOpenDrive}
                  icon={<FolderOpen className="w-5 h-5" />}
                  testId="account_drive_button"
                />

                <TarhalPrimaryButton
                  title="حذف الحساب والبيانات"
                  onClick={onOpenDeleteAccount}
                  icon={<Trash2 className="w-5 h-5" />}
                  isDestructive
                  testId="account_delete_button"
                />

                <TarhalPrimaryButton
                  title="مسودة سياسة الخصوصية"
                  onClick={onOpenPrivacy}
                  icon={<FileText className="w-5 h-5" />}
                  testId="account_privacy_button"
                />

                <TarhalPrimaryButton
                  title="تسجيل الخروج"
                  onClick={() => {
                    void logout().then(onLoggedOut);
                  }}
                  icon={<LogOut className="w-5 h-5" />}
                  testId="account_logout_button"
                />
              </div>
            </div>
          )}
        </AuthGate>
      </div>
    </div>
  );
}

export function DeleteAccountScreen({
  onBack,
  onOpenAuth,
  onDeleted,
}: {
  onBack: () => void;
  onOpenAuth: () => void;
  onDeleted: () => void;
}) {
  const { currentUser, signInWithGoogle, deleteAccountData } = useTarhal();
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <AuthGate
          currentUser={currentUser}
          title="حذف الحساب"
          onBack={onBack}
          onOpenAuth={onOpenAuth}
          onGoogleSignIn={signInWithGoogle}
        >
          {(user) => (
            <div className="flex flex-col flex-1">
              <TarhalScreenHeader title="حذف الحساب" eyebrow="ترحال" onBack={onBack} />

              <div className="flex-1 px-5.5 py-2.5 flex flex-col gap-3.5">
                <div
                  className="w-full rounded-[18px] border p-4 flex flex-col gap-2"
                  style={{
                    backgroundColor: 'var(--tarhal-secondary-container)',
                    borderColor: 'var(--tarhal-line)',
                  }}
                >
                  <p className="font-heading font-black text-[15px] leading-[22px]">
                    هذا الإجراء نهائي
                  </p>
                  <p className="text-[11px] leading-[17px]">
                    سيُحذف ملف حسابك ورحلاتك بصفتك راكبًا وطلب اعتماد السائق ونقاط الموقع من قاعدة البيانات. لا يمكن حذف الحساب أثناء رحلة مقبولة أو جارية؛ أنهِ الرحلة أولًا.
                  </p>
                </div>

                <p className="text-[12px] leading-[18px]" style={{ color: 'var(--tarhal-muted)' }}>
                  الحساب: {user.email}
                </p>

                <label className="flex items-center gap-2 py-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    data-testid="delete_confirm_checkbox"
                    className="w-4 h-4 accent-[#126b61]"
                  />
                  <span className="text-[12px] leading-[18px]">
                    أؤكد أنني أطلب حذف حسابي وبياناتي في ترحال نهائيًا.
                  </span>
                </label>

                <TarhalPrimaryButton
                  title={busy ? 'جارٍ الحذف…' : 'تأكيد حذف البيانات وتسجيل الخروج'}
                  onClick={() => {
                    void (async () => {
                      setBusy(true);
                      setError('');
                      const res = await deleteAccountData(confirmed);
                      setBusy(false);
                      if (res.ok) {
                        onDeleted();
                      } else {
                        setError(res.error);
                      }
                    })();
                  }}
                  icon={<Trash2 className="w-5 h-5" />}
                  disabled={busy || !confirmed}
                  isDestructive
                  testId="confirm_delete_account_button"
                />

                {error ? (
                  <p className="text-[11px] leading-[17px]" style={{ color: 'var(--tarhal-error)' }}>
                    {error}
                  </p>
                ) : null}
              </div>
            </div>
          )}
        </AuthGate>
      </div>
    </div>
  );
}

const PRIVACY_SECTIONS = [
  {
    title: 'تسجيل الدخول عبر Google',
    body: 'نستخدم مصادقة Google الآمنة للتحقق من هويتك وإنشاء ملف حسابك دون تخزين كلمات مرور داخل التطبيق.',
    icon: UserCircle2,
  },
  {
    title: 'حماية البيانات في السحابة',
    body: 'تُحفظ بيانات الرحلات وطلبات اعتماد السائقين في قاعدة بيانات محمية بقواعد وصول تضمن اقتصار القراءة والتعديل على صاحب البيانات أو السائق أو المشرف المعتمد.',
    icon: Lock,
  },
  {
    title: 'الرحلات وموقع السائق',
    body: 'تُعالج تفاصيل الرحلة مثل نقاط الانطلاق والوصول وحالة الرحلة لتنسيق الخدمة. عند تفعيل الموقع أثناء رحلة السائق، يُشارك موقعه الحالي للراكب فقط دون حفظ سجل مسار طويل الأمد.',
    icon: Route,
  },
  {
    title: 'التكامل مع Google Drive',
    body: 'عند منح الإذن، يُستخدم رمز الوصول في ذاكرة الجلسة فقط دون حفظه في التخزين الدائم للمتصفح، ويطلب التطبيق تأكيدًا واضحًا قبل تعديل أي ملف أو حذفه.',
    icon: FolderOpen,
  },
  {
    title: 'خرائط Google ومقدمو الخدمات',
    body: 'تُعرض الخريطة المباشرة للمركبة عبر خرائط Google، وعند فتح الاتجاهات خارجيًا تُرسل إحداثيات الموقع اللازمة وفق سياسات Google.',
    icon: MapIcon,
  },
  {
    title: 'الاحتفاظ بالبيانات وحذف الحساب',
    body: 'يمكنك حذف بيانات حسابك ورحلاتك مباشرة من شاشة الحساب داخل التطبيق في أي وقت طالما لا توجد رحلة نشطة.',
    icon: Trash2,
  },
];

export function PrivacyPolicyScreen({ onBack }: { onBack: () => void }) {
  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <TarhalScreenHeader title="الخصوصية" eyebrow="ترحال" onBack={onBack} />

        <div className="flex-1 px-5 py-1.5 flex flex-col gap-3.5 pb-6">
          <div
            className="w-full rounded-[18px] border p-3.5 flex items-start gap-2.5"
            style={{
              backgroundColor: 'var(--tarhal-secondary-container)',
              borderColor: 'var(--tarhal-line)',
            }}
          >
            <FileEdit
              className="w-5 h-5 shrink-0 mt-0.5"
              style={{ color: 'var(--tarhal-primary)' }}
            />
            <div className="flex flex-col gap-1">
              <p className="font-heading font-black text-[13px] leading-[19px]">
                مسودة للمراجعة — ليست سياسة نهائية
              </p>
              <p className="text-[11px] leading-[17px]">
                هذا نص أولي يحتاج مراجعة الجهة المسؤولة وتأكيد ممارسات التطبيق والمتطلبات النظامية قبل نشره أو تقديمه للمتاجر.
              </p>
            </div>
          </div>

          <div
            className="w-full rounded-[22px] p-4 flex flex-col gap-2.5"
            style={{ backgroundColor: 'var(--tarhal-primary-dark)' }}
          >
            <h2 className="font-heading font-black text-[18px] leading-[25px] text-white">
              خصوصيتك في ترحال
            </h2>
            <p className="text-[11px] leading-[17px] text-white/85">
              تشرح هذه المسودة أنواع البيانات التي تُستخدم عند تسجيل الدخول عبر Google وطلب الرحلات وحفظ الإيصالات في Drive ومتابعة الخرائط.
            </p>
          </div>

          {PRIVACY_SECTIONS.map((section, index) => {
            const Icon = section.icon;
            return (
              <div
                key={section.title}
                className="w-full rounded-[19px] border p-3.5 flex flex-col gap-2"
                style={{
                  backgroundColor: 'var(--tarhal-surface)',
                  borderColor: 'var(--tarhal-line)',
                }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="p-2 rounded-[12px]"
                    style={{
                      backgroundColor: 'var(--tarhal-primary-container)',
                      color: 'var(--tarhal-primary)',
                    }}
                  >
                    <Icon className="w-[19px] h-[19px]" />
                  </div>
                  <h3 className="font-heading font-black text-[13px] leading-[19px] flex-1">
                    {section.title}
                  </h3>
                  <span
                    className="font-heading font-bold text-[12px]"
                    style={{ color: 'var(--tarhal-secondary)' }}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <p
                  className="text-[11px] leading-[17px]"
                  style={{ color: 'var(--tarhal-muted)' }}
                >
                  {section.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
