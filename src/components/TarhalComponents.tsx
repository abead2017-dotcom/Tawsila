import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  Car,
  Lock,
  Mountain,
  Route,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import type { UserEntity, VehicleCategory, VehicleId } from '../types/tarhal';
import { GoogleSignInButton } from './GoogleSignInButton';

export function VehicleCategoryIcon({
  vehicleId,
  className = 'w-4 h-4',
}: {
  vehicleId: VehicleId;
  className?: string;
}) {
  switch (vehicleId) {
    case 'economy':
      return <Car className={className} />;
    case 'family':
      return <Users className={className} />;
    case '4x4':
      return <Mountain className={className} />;
    case 'van':
      return <Truck className={className} />;
    case 'bus':
      return <Bus className={className} />;
  }
}

export function BrandMark({ size = 42 }: { size?: number }) {
  const dotSize = Math.max(8, Math.round(size * 0.2));
  const dotOffset = Math.round(size * 0.14);
  return (
    <div
      className="relative flex items-center justify-center rounded-full shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: 'var(--tarhal-primary)',
        color: 'var(--tarhal-on-primary)',
      }}
      aria-label="شعار ترحال"
    >
      <Route style={{ width: size * 0.54, height: size * 0.54 }} />
      <span
        className="absolute rounded-full"
        style={{
          width: dotSize,
          height: dotSize,
          top: dotOffset,
          left: dotOffset,
          backgroundColor: 'var(--tarhal-secondary)',
          border: '1.5px solid var(--tarhal-primary)',
        }}
      />
    </div>
  );
}

export function TarhalScreenHeader({
  title,
  eyebrow,
  onBack,
}: {
  title: string;
  eyebrow?: string;
  onBack: () => void;
}) {
  return (
    <header className="flex items-center justify-between gap-3 w-full px-5 py-3">
      <button
        type="button"
        onClick={onBack}
        data-testid="back_button"
        aria-label="رجوع"
        className="flex items-center justify-center w-12 h-12 rounded-[15px] border transition-colors cursor-pointer shrink-0"
        style={{
          backgroundColor: 'var(--tarhal-surface)',
          borderColor: 'var(--tarhal-line)',
          color: 'var(--tarhal-ink)',
        }}
      >
        <ArrowRight className="w-5 h-5" />
      </button>

      <div className="flex-1 min-w-0">
        {eyebrow ? (
          <p
            className="text-[11px] leading-[17px] truncate"
            style={{ color: 'var(--tarhal-muted)' }}
          >
            {eyebrow}
          </p>
        ) : null}
        <h1
          className="font-heading font-bold text-[18px] leading-[25px] truncate"
          style={{ color: 'var(--tarhal-ink)' }}
        >
          {title}
        </h1>
      </div>

      <BrandMark size={38} />
    </header>
  );
}

export function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex flex-col gap-1 w-full">
      <h2
        className="font-heading font-bold text-[18px] leading-[25px]"
        style={{ color: 'var(--tarhal-ink)' }}
      >
        {title}
      </h2>
      {subtitle ? (
        <p
          className="text-[13px] leading-[20px]"
          style={{ color: 'var(--tarhal-muted)' }}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

export function TarhalPrimaryButton({
  title,
  onClick,
  icon,
  disabled = false,
  isDestructive = false,
  type = 'button',
  testId,
}: {
  title: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  disabled?: boolean;
  isDestructive?: boolean;
  type?: 'button' | 'submit';
  testId?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-testid={testId}
      className="w-full min-h-[56px] px-5 py-3.5 rounded-[18px] font-heading font-bold text-[14px] leading-[20px] flex items-center justify-center gap-2.5 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      style={{
        backgroundColor: isDestructive ? 'var(--tarhal-error)' : 'var(--tarhal-primary)',
        color: isDestructive ? '#ffffff' : 'var(--tarhal-on-primary)',
      }}
    >
      <span>{title}</span>
      {icon ?? <ArrowLeft className="w-5 h-5" />}
    </button>
  );
}

export function TarhalTag({
  text,
  isAmber = false,
}: {
  text: string;
  isAmber?: boolean;
}) {
  return (
    <span
      className="inline-flex items-center px-3 py-1.5 rounded-full font-heading font-bold text-[11px] leading-[15px] shrink-0"
      style={{
        backgroundColor: isAmber
          ? 'var(--tarhal-secondary-container)'
          : 'var(--tarhal-primary-container)',
        color: isAmber
          ? 'var(--tarhal-on-secondary-container)'
          : 'var(--tarhal-primary)',
      }}
    >
      {text}
    </span>
  );
}

export function RouteLine({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex items-center gap-1.5 ${compact ? 'h-3.5' : 'h-[18px]'}`}
      aria-hidden="true"
    >
      <span
        className="w-[9px] h-[9px] rounded-full shrink-0"
        style={{ backgroundColor: 'var(--tarhal-primary)' }}
      />
      <svg width="32" height="4" viewBox="0 0 32 4" className="shrink-0">
        <line
          x1="0"
          y1="2"
          x2="32"
          y2="2"
          stroke="var(--tarhal-primary)"
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
      </svg>
      <span
        className="w-[9px] h-[9px] rounded-full shrink-0"
        style={{ backgroundColor: 'var(--tarhal-secondary)' }}
      />
    </div>
  );
}

export function VehicleVisual({
  vehicle,
  size = 'card',
}: {
  vehicle: VehicleCategory;
  size?: 'card' | 'hero' | 'thumbnail';
}) {
  const containerClass =
    size === 'thumbnail'
      ? 'w-[60px] h-[60px] rounded-[18px] shrink-0'
      : size === 'hero'
        ? 'w-full h-[226px] rounded-[28px]'
        : 'w-full h-[166px] rounded-[22px]';

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${containerClass}`}
      style={{ backgroundColor: 'var(--tarhal-surface-variant)' }}
    >
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: '65%',
          aspectRatio: '1 / 1',
          bottom: '-25%',
          left: '-10%',
          backgroundColor: 'var(--tarhal-primary)',
          opacity: 0.08,
        }}
      />
      <img
        src={vehicle.imageSrc}
        alt={vehicle.title}
        className="relative z-10 w-[86%] h-[86%] object-contain p-1"
      />
    </div>
  );
}

export function AuthGate({
  currentUser,
  title,
  requireAdmin = false,
  onBack,
  onOpenAuth,
  onGoogleSignIn,
  children,
}: {
  currentUser: UserEntity | null;
  title: string;
  requireAdmin?: boolean;
  onBack: () => void;
  onOpenAuth: () => void;
  onGoogleSignIn?: () => Promise<{ ok: boolean; error?: string } | void> | void;
  children: (user: UserEntity) => React.ReactNode;
}) {
  const [signingIn, setSigningIn] = React.useState(false);
  const [signInError, setSignInError] = React.useState('');

  const handleSignIn = async () => {
    if (!onGoogleSignIn) {
      onOpenAuth();
      return;
    }
    setSigningIn(true);
    setSignInError('');
    try {
      const res = await onGoogleSignIn();
      if (res && !res.ok && res.error) {
        setSignInError(res.error);
      }
    } finally {
      setSigningIn(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="flex flex-col min-h-full w-full">
        <TarhalScreenHeader title={title} eyebrow="ترحال" onBack={onBack} />
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
          <div
            className="p-4 rounded-[20px] mb-4"
            style={{
              backgroundColor: 'var(--tarhal-primary-container)',
              color: 'var(--tarhal-primary)',
            }}
          >
            {requireAdmin ? (
              <ShieldCheck className="w-8 h-8" />
            ) : (
              <Lock className="w-8 h-8" />
            )}
          </div>
          <h2
            className="font-heading font-bold text-[20px] leading-[28px] mb-2"
            style={{ color: 'var(--tarhal-ink)' }}
          >
            {requireAdmin ? 'دخول المشرف' : 'سجّل الدخول للمتابعة'}
          </h2>
          <p
            className="text-[13px] leading-[20px] mb-5 max-w-sm"
            style={{ color: 'var(--tarhal-muted)' }}
          >
            {requireAdmin
              ? 'سجّل الدخول بحساب المشرف المعتمد لإدارة طلبات السائقين.'
              : 'يحفظ ترحال الرحلات في حسابك عبر Google، ويعرض موقع السيارة لصاحب الرحلة فقط.'}
          </p>
          <div className="w-full max-w-sm flex flex-col gap-2.5">
            {onGoogleSignIn ? (
              <GoogleSignInButton
                label={signingIn ? 'جارٍ تسجيل الدخول…' : 'تسجيل الدخول عبر Google'}
                disabled={signingIn}
                onClick={() => {
                  void handleSignIn();
                }}
                testId={requireAdmin ? 'admin_signin_button' : 'auth_gate_google_button'}
              />
            ) : (
              <TarhalPrimaryButton
                title="تسجيل الدخول عبر Google"
                onClick={onOpenAuth}
                icon={requireAdmin ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                testId={requireAdmin ? 'admin_signin_button' : 'auth_gate_login_button'}
              />
            )}
            {signInError ? (
              <p
                className="text-[11px] leading-[17px]"
                style={{ color: 'var(--tarhal-error)' }}
              >
                {signInError}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  if (requireAdmin && currentUser.role !== 'admin') {
    return (
      <div className="flex flex-col min-h-full w-full">
        <TarhalScreenHeader title="صلاحيات المشرف" eyebrow="ترحال" onBack={onBack} />
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
          <h2
            className="font-heading font-black text-[20px] leading-[28px] mb-2"
            style={{ color: 'var(--tarhal-ink)' }}
          >
            هذه الصفحة للمشرف فقط
          </h2>
          <p
            className="text-[13px] leading-[20px] mb-5 max-w-sm"
            style={{ color: 'var(--tarhal-muted)' }}
          >
            الحساب الحالي ({currentUser.email}) لا يملك صلاحية اعتماد السائقين.
          </p>
          <div className="w-full max-w-sm flex flex-col gap-2.5">
            {onGoogleSignIn ? (
              <GoogleSignInButton
                label={signingIn ? 'جارٍ تبديل الحساب…' : 'التبديل إلى حساب المشرف عبر Google'}
                disabled={signingIn}
                onClick={() => {
                  void handleSignIn();
                }}
                testId="switch_admin_button"
              />
            ) : (
              <TarhalPrimaryButton
                title="العودة"
                onClick={onBack}
                icon={<ShieldCheck className="w-5 h-5" />}
                testId="switch_admin_back_button"
              />
            )}
            {signInError ? (
              <p
                className="text-[11px] leading-[17px]"
                style={{ color: 'var(--tarhal-error)' }}
              >
                {signInError}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return <>{children(currentUser)}</>;
}
