import { useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShieldCheck, UserCog, X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/request', label: 'Request Certificate' },
  { to: '/track', label: 'Track Application' },
  { to: '/verify', label: 'Verify Certificate' },
] as const;

export function CitizenLayout({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="sticky top-0 z-20 border-b border-outline-variant/60 bg-surface-container-lowest">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8 py-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-primary text-on-primary">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-[20px] leading-[28px] font-semibold text-on-surface">
              CredVault
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((item) => (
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

          <div className="flex items-center gap-2">
            <Link
              to="/admin/login"
              className="hidden sm:inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-5 py-2 text-on-surface transition-colors duration-120 hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <UserCog className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="font-label text-[13px] leading-[18px] tracking-[0.15px] font-semibold">
                Admin Login
              </span>
            </Link>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant text-on-surface hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-outline-variant/60 bg-surface-container-lowest px-5 py-4 flex flex-col gap-3 animate-surface-enter"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-[8px] px-3 py-2 font-label text-[14px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-surface-container-low text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              className="sm:hidden mt-1 inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 font-label text-[13px] font-semibold text-on-surface hover:bg-surface-container-low"
            >
              <UserCog className="h-4 w-4" aria-hidden="true" />
              <span>Admin Login</span>
            </Link>
          </nav>
        )}
      </header>

      <main className="flex-1 mx-auto w-full max-w-[1200px] px-5 sm:px-8 py-10 sm:py-12 flex flex-col">
        {children}
      </main>

      <footer className="border-t border-outline-variant/60 bg-surface-container-low">
        <div className="mx-auto flex max-w-[1200px] flex-col sm:flex-row items-center justify-between gap-4 px-5 sm:px-8 py-6">
          <p className="font-body text-[13px] leading-[18px] text-on-surface-variant">
            CredVault — Digital Certificate Issuing &amp; Verification Platform
          </p>
          <div className="flex items-center gap-6">
            <Link
              to="/request"
              className="font-label text-[12px] leading-[16px] font-semibold text-on-surface-variant hover:text-primary transition-colors"
            >
              Request
            </Link>
            <Link
              to="/track"
              className="font-label text-[12px] leading-[16px] font-semibold text-on-surface-variant hover:text-primary transition-colors"
            >
              Track
            </Link>
            <Link
              to="/verify"
              className="font-label text-[12px] leading-[16px] font-semibold text-on-surface-variant hover:text-primary transition-colors"
            >
              Verify
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
