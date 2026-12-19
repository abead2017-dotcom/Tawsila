import { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileEdit,
  FileText,
  Lock,
  LogOut,
  Mail,
  Map as MapIcon,
  RefreshCw,
  Route,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCircle2,
  UserPlus,
} from 'lucide-react';
import {
  AuthGate,
  TarhalPrimaryButton,
  TarhalScreenHeader,
} from '../components/TarhalComponents';
import { useTarhal } from '../context/TarhalContext';

type AuthMode = 'login' | 'signup' | 'reset';

export function AuthScreen({
  onBack,
  onOpenPrivacy,
  onAuthenticated,
}: {
  onBack: () => void;
  onOpenPrivacy: () => void;
  onAuthenticated: () => void;
}) {
  const { signInWithEmail, signUpWithEmail, resetPassword } = useTarhal();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setNotice('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (mode === 'reset') {
      setBusy(true);
      const res = await resetPassword(email);
      setBusy(false);
      if (res.ok) {
        setNotice('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.');
      } else {
        setError(res.error);
      }
      return;
    }

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setError('يرجى إدخال الاسم الكامل (حرفين على الأقل).');
        return;
      }
      if (password.length < 6) {
        setError('يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.');
        return;
      }
      if (password !== confirmPassword) {
        setError('كلمتا المرور غير متطابقتين.');
        return;
      }
      setBusy(true);
      const res = await signUpWithEmail(fullName, email, password);
      setBusy(false);
      if (res.ok) {
        onAuthenticated();
      } else {
        setError(res.error);
      }
      return;
    }

    setBusy(true);
    const res = await signInWithEmail(email, password);
    setBusy(false);
    if (res.ok) {
      onAuthenticated();
    } else {
      setError(res.error);
    }
  };

  const inputStyle = {
    backgroundColor: 'var(--tarhal-bg)',
    borderColor: 'var(--tarhal-line)',
    color: 'var(--tarhal-ink)',
  };

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <TarhalScreenHeader
          title={
            mode === 'signup'
              ? 'إنشاء حساب'
              : mode === 'reset'
                ? 'استعادة كلمة المرور'
                : 'تسجيل الدخول'
          }
          eyebrow="توصيلة"
          onBack={onBack}
        />

        <div className="flex-1 px-6 py-6 flex flex-col justify-center gap-4">
          <div
            className="w-full rounded-[24px] border p-5 flex flex-col gap-4"
            style={{
              backgroundColor: 'var(--tarhal-surface)',
              borderColor: 'var(--tarhal-line)',
            }}
          >
            <div className="flex flex-col items-center text-center gap-2.5">
              <div
                className="p-3.5 rounded-[18px]"
                style={{
                  backgroundColor: 'var(--tarhal-primary-container)',
                  color: 'var(--tarhal-primary)',
                }}
              >
                {mode === 'signup' ? (
                  <UserPlus className="w-7 h-7" />
                ) : mode === 'reset' ? (
                  <Mail className="w-7 h-7" />
                ) : (
                  <Lock className="w-7 h-7" />
                )}
              </div>

              <h2 className="font-heading font-black text-[20px] leading-[28px]">
                {mode === 'signup'
                  ? 'إنشاء حساب جديد'
                  : mode === 'reset'
                    ? 'إعادة تعيين كلمة المرور'
                    : 'تسجيل الدخول إلى توصيلة'}
              </h2>
              <p
                className="text-[12px] leading-[19px]"
                style={{ color: 'var(--tarhal-muted)' }}
              >
                {mode === 'signup'
                  ? 'أدخل بياناتك لإنشاء حساب وحفظ رحلاتك أو التقديم كسائق مباشرة.'
                  : mode === 'reset'
                    ? 'أدخل بريدك الإلكتروني وسنرسل لك رابطًا لتعيين كلمة مرور جديدة.'
                    : 'سجّل الدخول ببريدك الإلكتروني وكلمة المرور لمتابعة رحلاتك.'}
              </p>
            </div>

            {mode !== 'reset' ? (
              <div
                className="grid grid-cols-2 p-1 rounded-[16px] border gap-1"
                style={{
                  backgroundColor: 'var(--tarhal-bg)',
                  borderColor: 'var(--tarhal-line)',
                }}
              >
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  data-testid="auth_tab_signup"
                  className="py-2.5 px-3 rounded-[12px] font-heading font-bold text-[13px] transition-colors cursor-pointer"
                  style={{
                    backgroundColor:
                      mode === 'signup' ? 'var(--tarhal-primary)' : 'transparent',
                    color:
                      mode === 'signup'
                        ? 'var(--tarhal-on-primary)'
                        : 'var(--tarhal-muted)',
                  }}
                >
                  إنشاء حساب
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  data-testid="auth_tab_login"
                  className="py-2.5 px-3 rounded-[12px] font-heading font-bold text-[13px] transition-colors cursor-pointer"
                  style={{
                    backgroundColor:
                      mode === 'login' ? 'var(--tarhal-primary)' : 'transparent',
                    color:
                      mode === 'login'
                        ? 'var(--tarhal-on-primary)'
                        : 'var(--tarhal-muted)',
                  }}
                >
                  تسجيل الدخول
                </button>
              </div>
            ) : null}

            <form
              onSubmit={(e) => {
                void handleSubmit(e);
              }}
              className="flex flex-col gap-3"
              noValidate
            >
              {mode === 'signup' ? (
                <label className="flex flex-col gap-1.5">
                  <span
                    className="font-heading font-bold text-[12px]"
                    style={{ color: 'var(--tarhal-ink)' }}
                  >
                    الاسم الكامل
                  </span>
                  <input
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثال: أحمد محمد"
                    maxLength={120}
                    data-testid="auth_name_input"
                    className="w-full min-h-[50px] px-4 rounded-[14px] border text-[14px] outline-none focus:ring-2 focus:ring-[#126b61]/40"
                    style={inputStyle}
                  />
                </label>
              ) : null}

              <label className="flex flex-col gap-1.5">
                <span
                  className="font-heading font-bold text-[12px]"
                  style={{ color: 'var(--tarhal-ink)' }}
                >
                  البريد الإلكتروني
                </span>
                <input
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  maxLength={320}
                  data-testid="auth_email_input"
                  className="w-full min-h-[50px] px-4 rounded-[14px] border text-[14px] text-left outline-none focus:ring-2 focus:ring-[#126b61]/40"
                  style={inputStyle}
                />
              </label>

              {mode !== 'reset' ? (
                <label className="flex flex-col gap-1.5">
                  <span
                    className="font-heading font-bold text-[12px]"
                    style={{ color: 'var(--tarhal-ink)' }}
                  >
                    كلمة المرور
                  </span>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      dir="ltr"
                      autoComplete={
                        mode === 'signup' ? 'new-password' : 'current-password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••"
                      data-testid="auth_password_input"
                      className="w-full min-h-[50px] pl-11 pr-4 rounded-[14px] border text-[14px] text-left outline-none focus:ring-2 focus:ring-[#126b61]/40"
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-1 cursor-pointer"
                      style={{ color: 'var(--tarhal-muted)' }}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </label>
              ) : null}

              {mode === 'signup' ? (
                <label className="flex flex-col gap-1.5">
                  <span
                    className="font-heading font-bold text-[12px]"
                    style={{ color: 'var(--tarhal-ink)' }}
                  >
                    تأكيد كلمة المرور
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••"
                    data-testid="auth_confirm_password_input"
                    className="w-full min-h-[50px] px-4 rounded-[14px] border text-[14px] text-left outline-none focus:ring-2 focus:ring-[#126b61]/40"
                    style={inputStyle}
                  />
                </label>
              ) : null}

              {error ? (
                <p
                  className="text-[12px] leading-[18px] text-center rounded-[12px] px-3 py-2"
                  style={{
                    backgroundColor: 'var(--tarhal-error-surface)',
                    color: 'var(--tarhal-error)',
                  }}
                >
                  {error}
                </p>
              ) : null}

              {notice ? (
                <p
                  className="text-[12px] leading-[18px] text-center rounded-[12px] px-3 py-2"
                  style={{
                    backgroundColor: 'var(--tarhal-primary-container)',
                    color: 'var(--tarhal-primary)',
                  }}
                >
                  {notice}
                </p>
              ) : null}

              <div className="pt-1">
                <TarhalPrimaryButton
                  type="submit"
                  disabled={busy}
                  title={
                    busy
                      ? mode === 'signup'
                        ? 'جارٍ إنشاء الحساب…'
                        : mode === 'reset'
                          ? 'جارٍ إرسال الرابط…'
                          : 'جارٍ تسجيل الدخول…'
                      : mode === 'signup'
                        ? 'إنشاء الحساب'
                        : mode === 'reset'
                          ? 'إرسال رابط الاستعادة'
                          : 'تسجيل الدخول'
                  }
                  icon={
                    mode === 'signup' ? (
                      <UserPlus className="w-5 h-5" />
                    ) : mode === 'reset' ? (
                      <Mail className="w-5 h-5" />
                    ) : (
                      <Lock className="w-5 h-5" />
                    )
                  }
                  testId="auth_submit_button"
                />
              </div>

              {mode === 'login' ? (
                <button
                  type="button"
                  onClick={() => switchMode('reset')}
                  className="self-center text-[12px] font-heading font-bold py-1 px-2 cursor-pointer"
                  style={{ color: 'var(--tarhal-primary)' }}
                >
                  نسيت كلمة المرور؟
                </button>
              ) : mode === 'reset' ? (
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="self-center text-[12px] font-heading font-bold py-1 px-2 cursor-pointer"
                  style={{ color: 'var(--tarhal-primary)' }}
                >
                  العودة إلى تسجيل الدخول
                </button>
              ) : null}
            </form>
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
  onOpenAdminDrivers,
  onOpenDeleteAccount,
  onOpenPrivacy,
  onLoggedOut,
}: {
  onBack: () => void;
  onOpenAuth: () => void;
  onOpenAdminDrivers: () => void;
  onOpenDeleteAccount: () => void;
  onOpenPrivacy: () => void;
  onLoggedOut: () => void;
}) {
  const { currentUser, resendVerificationEmail, refreshAuthStatus, logout } = useTarhal();
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [refreshBusy, setRefreshBusy] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState('');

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
        >
          {(user) => (
            <div className="flex flex-col flex-1">
              <TarhalScreenHeader title="حسابي" eyebrow="توصيلة" onBack={onBack} />

              <div className="flex-1 px-5.5 py-3 flex flex-col gap-3.5">
                <div
                  className="w-full rounded-[20px] border p-4.5 flex flex-col gap-1.5"
                  style={{
                    backgroundColor: 'var(--tarhal-surface)',
                    borderColor: 'var(--tarhal-line)',
                  }}
                >
                  <p className="font-heading font-black text-[18px] leading-[25px]">
                    {user.name || 'حساب توصيلة'}
                  </p>
                  <p
                    className="text-[13px] leading-[20px]"
                    style={{ color: 'var(--tarhal-primary)' }}
                  >
                    {user.email}
                  </p>
                  <div className="flex items-center gap-1.5 pt-1 text-[11px] leading-[17px]">
                    {user.verified ? (
                      <>
                        <CheckCircle2
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: 'var(--tarhal-primary)' }}
                        />
                        <span style={{ color: 'var(--tarhal-primary)' }}>
                          البريد الإلكتروني مؤكد
                        </span>
                      </>
                    ) : (
                      <span style={{ color: 'var(--tarhal-muted)' }}>
                        البريد الإلكتروني غير مؤكد بعد
                      </span>
                    )}
                  </div>

                  {user.role === 'admin' ? (
                    <div
                      className="mt-1 inline-flex self-start items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-heading font-bold"
                      style={{
                        backgroundColor: 'var(--tarhal-primary-container)',
                        color: 'var(--tarhal-primary)',
                      }}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>صلاحية الإدارة مفعّلة (مشرف)</span>
                    </div>
                  ) : null}

                  {!user.verified ? (
                    <div className="pt-2 flex flex-col gap-2">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={verifyBusy || refreshBusy}
                          onClick={() => {
                            void (async () => {
                              setVerifyBusy(true);
                              setVerifyMsg('');
                              const res = await resendVerificationEmail();
                              setVerifyBusy(false);
                              setVerifyMsg(
                                res.ok
                                  ? 'تم إرسال رابط التأكيد إلى بريدك الإلكتروني.'
                                  : res.error,
                              );
                            })();
                          }}
                          className="text-[12px] font-heading font-bold py-1.5 px-3 rounded-[10px] border cursor-pointer disabled:opacity-50"
                          style={{
                            borderColor: 'var(--tarhal-line)',
                            color: 'var(--tarhal-primary)',
                          }}
                        >
                          {verifyBusy ? 'جارٍ الإرسال…' : 'إرسال رابط تأكيد البريد'}
                        </button>
                        <button
                          type="button"
                          disabled={verifyBusy || refreshBusy}
                          onClick={() => {
                            void (async () => {
                              setRefreshBusy(true);
                              setVerifyMsg('');
                              const res = await refreshAuthStatus();
                              setRefreshBusy(false);
                              if (!res.ok) {
                                setVerifyMsg(res.error);
                              } else if (res.value.verified) {
                                setVerifyMsg(
                                  res.value.role === 'admin'
                                    ? 'تم تأكيد البريد وتفعيل صلاحية الإدارة بنجاح.'
                                    : 'تم تأكيد البريد الإلكتروني بنجاح.',
                                );
                              } else {
                                setVerifyMsg(
                                  'لم يتم تأكيد البريد بعد. افتح الرابط المرسل في بريدك ثم اضغط تحديث.',
                                );
                              }
                            })();
                          }}
                          className="inline-flex items-center gap-1.5 text-[12px] font-heading font-bold py-1.5 px-3 rounded-[10px] border cursor-pointer disabled:opacity-50"
                          style={{
                            borderColor: 'var(--tarhal-line)',
                            color: 'var(--tarhal-ink)',
                          }}
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${refreshBusy ? 'animate-spin' : ''}`} />
                          <span>{refreshBusy ? 'جارٍ التحديث…' : 'تحديث حالة التفعيل'}</span>
                        </button>
                      </div>
                      {user.email.toLowerCase() === 'abead2017@gmail.com' ? (
                        <p
                          className="text-[11px] leading-[17px]"
                          style={{ color: 'var(--tarhal-muted)' }}
                        >
                          حسابك مضاف كمشرف في قواعد الحماية — فور تأكيد البريد والضغط على «تحديث حالة التفعيل» ستتفعّل صلاحية الإدارة ولوحة اعتماد السائقين تلقائيًا.
                        </p>
                      ) : null}
                      {verifyMsg ? (
                        <p
                          className="text-[11px] leading-[17px]"
                          style={{ color: 'var(--tarhal-muted)' }}
                        >
                          {verifyMsg}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                {user.role === 'admin' ? (
                  <TarhalPrimaryButton
                    title="لوحة اعتماد السائقين (المشرف)"
                    onClick={onOpenAdminDrivers}
                    icon={<UserCheck className="w-5 h-5" />}
                    testId="account_admin_drivers_button"
                  />
                ) : null}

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
  const { currentUser, deleteAccountData } = useTarhal();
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
        >
          {(user) => (
            <div className="flex flex-col flex-1">
              <TarhalScreenHeader title="حذف الحساب" eyebrow="توصيلة" onBack={onBack} />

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
                    أؤكد أنني أطلب حذف حسابي وبياناتي في توصيلة نهائيًا.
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
    title: 'الحساب والمصادقة',
    body: 'نستخدم نظام المصادقة الآمن لإنشاء حسابك وتسجيل الدخول بالبريد الإلكتروني وكلمة المرور دون حفظ كلمات المرور كنص صريح داخل التطبيق.',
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
        <TarhalScreenHeader title="الخصوصية" eyebrow="توصيلة" onBack={onBack} />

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
              خصوصيتك في توصيلة
            </h2>
            <p className="text-[11px] leading-[17px] text-white/85">
              تشرح هذه المسودة أنواع البيانات التي تُستخدم عند إنشاء الحساب وطلب الرحلات ومتابعة الخرائط.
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
