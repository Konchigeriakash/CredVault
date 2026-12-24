import type { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, RotateCcw, ShieldCheck } from 'lucide-react';
import { useCredVault } from '../context/CredVaultContext';

const ADMIN_NAV = [
  { to: '/admin/applications', label: 'Applications' },
  { to: '/admin/certificates', label: 'Certificates' },
] as const;

export function AdminLayout({ children }: { children: ReactNode }) {
  const { logoutAdmin, resetDemoData } = useCredVault();
  const navigate = useNavigate();

  function handleSignOut() {
    logoutAdmin();
    navigate('/');
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="sticky top-0 z-20 border-b border-outline-variant/60 bg-surface-container-lowest">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8 py-4">
          <Link
            to="/admin/applications"
            className="flex items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-primary text-on-primary">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-[20px] leading-[28px] font-semibold text-on-surface">
              CredVault Admin
            </span>
          </Link>

          <nav aria-label="Admin navigation" className="flex items-center gap-6 sm:gap-8">
            {ADMIN_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `font-label text-[13px] leading-[18px] tracking-[0.15px] font-semibold pb-1 transition-colors duration-120 border-b-2 ${
                    isActive
                      ? 'text-primary border-primary'
                      : 'text-on-surface-variant border-transparent hover:text-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-5 py-2 text-on-surface transition-colors duration-120 hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="font-label text-[13px] leading-[18px] tracking-[0.15px] font-semibold">
              Sign Out
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[1200px] px-5 sm:px-8 py-10 sm:py-12 flex flex-col gap-8">
        {children}
      </main>

      <footer className="border-t border-outline-variant/60 bg-surface-container-low">
        <div className="mx-auto flex max-w-[1200px] flex-col sm:flex-row items-center justify-between gap-4 px-5 sm:px-8 py-6">
          <p className="font-body text-[13px] leading-[18px] text-on-surface-variant">
            CredVault Administration Portal
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 font-label text-[12px] leading-[16px] font-semibold text-on-surface-variant hover:text-primary transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>
            <Link
              to="/"
              className="font-label text-[12px] leading-[16px] font-semibold text-on-surface-variant hover:text-primary transition-colors"
            >
              Citizen Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
