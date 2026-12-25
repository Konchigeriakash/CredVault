import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import { useCredVault } from '../context/CredVaultContext';
import { ApiError } from '../services/credVaultService';

export function AdminLoginPage() {
  const { isAuthenticated, loginAdmin } = useCredVault();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath =
    (location.state as { from?: string } | null)?.from ?? '/admin/applications';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={fromPath} replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await loginAdmin(username.trim(), password);
      navigate(fromPath, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to sign in right now.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface px-5 sm:px-8 py-8">
      <header className="mx-auto w-full max-w-[1200px] flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-primary text-on-primary">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-on-surface">
            CredVault
          </span>
        </Link>
        <Link
          to="/"
          className="font-label text-[13px] leading-[18px] font-semibold text-on-surface-variant hover:text-primary transition-colors"
        >
          Back to Home
        </Link>
      </header>

      <main className="mx-auto w-full max-w-md py-12">
        <article className="rounded-[12px] border border-outline-variant/60 bg-surface-container-lowest p-7 sm:p-8 shadow-[0_4px_20px_-2px_rgba(29,27,26,0.06)] flex flex-col gap-6">
          <header className="flex flex-col gap-1.5">
            <h1 className="font-headline text-[28px] leading-[34px] sm:text-[36px] sm:leading-[44px] tracking-[-0.5px] font-bold text-on-surface">
              Admin Login
            </h1>
            <p className="font-body text-[15px] leading-[22px] text-on-surface-variant">
              Sign in to review certificate applications and manage issued records.
            </p>
          </header>

          {error && (
            <div
              role="alert"
              className="animate-surface-enter rounded-[8px] border border-error bg-error-container/40 px-4 py-3 flex items-start gap-2.5"
            >
              <AlertCircle className="h-[18px] w-[18px] text-error shrink-0 mt-0.5" aria-hidden="true" />
              <span className="font-body text-[13px] leading-[18px] text-on-error-container">
                {error}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] leading-[18px] tracking-[0.15px] font-semibold text-on-surface">
                Username
              </span>
              <input
                type="text"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="admin"
                className="w-full rounded-[8px] border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] leading-[18px] tracking-[0.15px] font-semibold text-on-surface">
                Password
              </span>
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter password"
                className="w-full rounded-[8px] border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-label text-[15px] leading-[20px] font-semibold text-on-primary transition-colors duration-120 hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
            </button>
          </form>

          <div className="rounded-[8px] bg-surface-container-low px-4 py-3 flex items-center justify-between gap-2">
            <span className="font-body text-[13px] text-on-surface-variant">
              Seeded admin
            </span>
            <span className="font-mono text-[12px] text-on-surface">
              admin / admin
            </span>
          </div>
        </article>
      </main>

      <footer className="mx-auto w-full max-w-[1200px] text-center">
        <p className="font-body text-[13px] leading-[18px] text-on-surface-variant">
          CredVault Administration Portal
        </p>
      </footer>
    </div>
  );
}
