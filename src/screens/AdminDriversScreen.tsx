import { useState } from 'react';
import { UserCheck } from 'lucide-react';
import { AuthGate, TarhalScreenHeader } from '../components/TarhalComponents';
import { useTarhal } from '../context/TarhalContext';
import { getVehicleById } from '../data/vehiclesCatalog';

export function AdminDriversScreen({
  onBack,
  onOpenAuth,
}: {
  onBack: () => void;
  onOpenAuth: () => void;
}) {
  const {
    currentUser,
    allDriverApplications,
    logout,
    reviewDriverApplication,
  } = useTarhal();
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState('');

  return (
    <div
      className="w-full min-h-full flex justify-center"
      style={{ backgroundColor: 'var(--tarhal-bg)' }}
    >
      <div className="w-full max-w-[600px] flex flex-col min-h-full">
        <AuthGate
          currentUser={currentUser}
          title="اعتماد السائقين"
          requireAdmin
          onBack={onBack}
          onOpenAuth={onOpenAuth}
          onSwitchAccount={() => {
            void logout().then(onOpenAuth);
          }}
        >
          {() => (
            <div className="flex flex-col flex-1">
              <TarhalScreenHeader
                title="اعتماد السائقين"
                eyebrow="إدارة توصيلة"
                onBack={onBack}
              />

              {allDriverApplications.length === 0 ? (
                <div className="flex-1 flex items-center justify-center px-6">
                  <p
                    className="text-[13px]"
                    style={{ color: 'var(--tarhal-muted)' }}
                  >
                    لا توجد طلبات اعتماد.
                  </p>
                </div>
              ) : (
                <div className="flex-1 px-5 pb-4 flex flex-col gap-3">
                  {allDriverApplications.map((item) => {
                    const app = item.application;
                    const vehicle = getVehicleById(app.vehicleId);
                    return (
                      <div
                        key={app.id}
                        className="w-full rounded-[21px] border p-4 flex flex-col gap-2"
                        style={{
                          backgroundColor: 'var(--tarhal-surface)',
                          borderColor: 'var(--tarhal-line)',
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="font-heading font-bold text-[12px]"
                            style={{ color: 'var(--tarhal-primary)' }}
                          >
                            {app.status === 'pending'
                              ? 'بانتظار المراجعة'
                              : app.status === 'approved'
                                ? 'معتمد'
                                : 'مرفوض'}
                          </span>
                          <UserCheck
                            className="w-5 h-5"
                            style={{ color: 'var(--tarhal-primary)' }}
                          />
                        </div>
                        <p className="font-heading font-black text-[15px]">
                          {item.userName || 'مستخدم توصيلة'}
                        </p>
                        {item.userEmail ? (
                          <p
                            className="text-[11px]"
                            style={{ color: 'var(--tarhal-muted)' }}
                          >
                            {item.userEmail}
                          </p>
                        ) : null}
                        <p
                          className="text-[11px]"
                          style={{ color: 'var(--tarhal-muted)' }}
                        >
                          فئة المركبة: {vehicle.name}
                        </p>

                        {app.status === 'pending' ? (
                          <div className="flex items-center gap-2.5 pt-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              data-testid={`approve_driver_${app.id}`}
                              onClick={() => {
                                void (async () => {
                                  setBusy(true);
                                  setErrorText('');
                                  const res = await reviewDriverApplication(app.id, 'approved');
                                  setBusy(false);
                                  if (!res.ok) {
                                    setErrorText(res.error);
                                  }
                                })();
                              }}
                              className="flex-1 min-h-[48px] rounded-[13px] font-heading font-bold text-[12px] cursor-pointer disabled:opacity-50"
                              style={{
                                backgroundColor: 'var(--tarhal-primary)',
                                color: 'var(--tarhal-on-primary)',
                              }}
                            >
                              اعتماد السائق
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              data-testid={`reject_driver_${app.id}`}
                              onClick={() => {
                                void (async () => {
                                  setBusy(true);
                                  setErrorText('');
                                  const res = await reviewDriverApplication(app.id, 'rejected');
                                  setBusy(false);
                                  if (!res.ok) {
                                    setErrorText(res.error);
                                  }
                                })();
                              }}
                              className="flex-1 min-h-[48px] rounded-[13px] font-heading font-bold text-[12px] cursor-pointer disabled:opacity-50"
                              style={{
                                backgroundColor: 'var(--tarhal-error-surface)',
                                color: 'var(--tarhal-error)',
                              }}
                            >
                              رفض
                            </button>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}

                  {errorText ? (
                    <p
                      className="text-[11px]"
                      style={{ color: 'var(--tarhal-error)' }}
                    >
                      {errorText}
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </AuthGate>
      </div>
    </div>
  );
}
