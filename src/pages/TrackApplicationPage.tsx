import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Loader2, SearchCheck } from 'lucide-react';
import { CitizenLayout } from '../components/CitizenLayout';
import { StatusBadge } from '../components/StatusBadge';
import { ApiError, credVaultService } from '../services/credVaultService';
import type { TrackApplicationResult } from '../types';

export function TrackApplicationPage() {
  const [searchParams] = useSearchParams();
  const initialParam = searchParams.get('id') || '';

  const [query, setQuery] = useState(initialParam);
  const [result, setResult] = useState<TrackApplicationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const runLookup = useCallback(async (rawId: string) => {
    const trimmed = rawId.trim();
    if (!trimmed) {
      setResult(null);
      setErrorMsg('Please enter an Application ID before tracking.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const record = await credVaultService.trackApplication(trimmed);
      setResult(record);
    } catch (err) {
      setResult(null);
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Unable to look up that application right now.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId) {
      setQuery(paramId);
      void runLookup(paramId);
    }
  }, [searchParams, runLookup]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void runLookup(query);
  }

  return (
    <CitizenLayout>
      <div className="mx-auto w-full max-w-2xl flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="font-headline text-[28px] leading-[34px] sm:text-[36px] sm:leading-[44px] tracking-[-0.5px] font-bold text-on-surface">
            Track Application
          </h1>
          <p className="font-body text-[15px] leading-[22px] text-on-surface-variant">
            Enter your Application ID to view the current review status and submission date.
          </p>
        </div>

        <article className="rounded-[12px] border border-outline-variant/60 bg-surface-container-lowest p-6 sm:p-8 shadow-[0_4px_20px_-2px_rgba(29,27,26,0.06)] flex flex-col gap-5">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col sm:flex-row items-stretch sm:items-end gap-4">
            <label className="flex-1 flex flex-col gap-1.5">
              <span className="font-label text-[13px] leading-[18px] tracking-[0.15px] font-semibold text-on-surface">
                Application ID
              </span>
              <div className="relative flex items-center">
                <SearchCheck
                  className="pointer-events-none absolute left-3.5 h-5 w-5 text-on-surface-variant"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g., APP-0001"
                  className="w-full rounded-[8px] border border-outline-variant bg-surface-container-lowest pl-10 pr-4 py-2.5 font-mono text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors"
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-2.5 font-label text-[15px] leading-[20px] font-semibold text-on-primary transition-colors duration-120 hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{loading ? 'Checking...' : 'Track'}</span>
            </button>
          </form>

          <p className="font-body text-[13px] text-on-surface-variant">
            Format: <span className="font-mono text-[12px] text-on-surface">APP-0001</span> (the database ID returned when submitting a request).
          </p>
        </article>

        {result && !loading && (
          <article className="animate-surface-enter rounded-[12px] border border-outline-variant/60 bg-surface-container-lowest p-6 sm:p-8 shadow-[0_4px_20px_-2px_rgba(29,27,26,0.06)] flex flex-col gap-6">
            <header className="flex items-center justify-between gap-4 border-b border-outline-variant/60 pb-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-on-surface-variant">
                  Application Record
                </span>
                <h2 className="font-mono text-[14px] font-bold text-on-surface">
                  {result.applicationId}
                </h2>
              </div>
              <StatusBadge status={result.status} />
            </header>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="flex flex-col gap-1">
                <dt className="font-label text-[12px] font-semibold text-on-surface-variant">
                  Name
                </dt>
                <dd className="font-body text-[18px] leading-[26px] font-semibold text-on-surface">
                  {result.name}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="font-label text-[12px] font-semibold text-on-surface-variant">
                  Status
                </dt>
                <dd className="font-body text-[18px] leading-[26px] text-on-surface">
                  {result.status}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="font-label text-[12px] font-semibold text-on-surface-variant">
                  Submission Date
                </dt>
                <dd className="font-mono text-[14px] leading-[26px] tabular-nums text-on-surface">
                  {result.submittedAt}
                </dd>
              </div>
            </dl>

            {result.rejectionReason && (
              <div className="rounded-[8px] bg-error-container/30 border border-error/40 px-4 py-3">
                <span className="font-label text-[12px] font-semibold text-on-error-container block">
                  Rejection Reason
                </span>
                <p className="font-body text-[14px] text-on-error-container">
                  {result.rejectionReason}
                </p>
              </div>
            )}
          </article>
        )}

        {errorMsg && !loading && (
          <article
            role="alert"
            className="animate-surface-enter rounded-[12px] border border-error bg-error-container/40 p-6 flex items-start gap-3"
          >
            <AlertCircle className="h-[22px] w-[22px] text-error shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-on-error-container">
                Application Not Found
              </h2>
              <p className="font-body text-[15px] leading-[22px] text-on-error-container">
                {errorMsg}
              </p>
            </div>
          </article>
        )}
      </div>
    </CitizenLayout>
  );
}
