import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useCredVault } from '../context/CredVaultContext';
import { ApiError, credVaultService } from '../services/credVaultService';
import type { Application } from '../types';

interface FeedbackBanner {
  type: 'issued' | 'rejected' | 'error';
  message: string;
  certId?: string;
}

export function AdminApplicationsPage() {
  const { logoutAdmin } = useCredVault();
  const navigate = useNavigate();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);

  const handleUnauthorized = useCallback(() => {
    logoutAdmin();
    navigate('/admin/login', { replace: true, state: { from: '/admin/applications' } });
  }, [logoutAdmin, navigate]);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await credVaultService.getApplications();
      setApplications(list);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        handleUnauthorized();
        return;
      }
      setLoadError(
        err instanceof ApiError ? err.message : 'Failed to load applications.'
      );
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  async function handleIssue(applicationId: string) {
    setBusyId(applicationId);
    setFeedback(null);
    try {
      const res = await credVaultService.approveApplication(applicationId);
      setApplications((prev) =>
        prev.map((app) =>
          app.applicationId === applicationId
            ? { ...app, status: res.status, rejectionReason: null }
            : app
        )
      );
      setFeedback({
        type: 'issued',
        message: `Approved ${res.applicationId} and issued certificate ${res.certificateId}.`,
        certId: res.certificateId,
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        handleUnauthorized();
        return;
      }
      setFeedback({
        type: 'error',
        message: err instanceof ApiError ? err.message : 'Could not approve application.',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(applicationId: string) {
    setBusyId(applicationId);
    setFeedback(null);
    try {
      const res = await credVaultService.rejectApplication(
        applicationId,
        'Rejected by administrator'
      );
      setApplications((prev) =>
        prev.map((app) =>
          app.applicationId === applicationId
            ? { ...app, status: res.status, rejectionReason: res.reason ?? null }
            : app
        )
      );
      setFeedback({
        type: 'rejected',
        message: `Application ${res.applicationId} has been rejected.`,
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        handleUnauthorized();
        return;
      }
      setFeedback({
        type: 'error',
        message: err instanceof ApiError ? err.message : 'Could not reject application.',
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-[28px] leading-[34px] sm:text-[36px] sm:leading-[44px] tracking-[-0.5px] font-bold text-on-surface">
            Applications
          </h1>
          <p className="font-body text-[15px] leading-[22px] text-on-surface-variant">
            Review citizen certificate requests and issue or reject applications.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`animate-surface-enter rounded-[10px] border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
            feedback.type === 'issued'
              ? 'border-success bg-success-container/35 text-on-success-container'
              : 'border-error bg-error-container/35 text-on-error-container'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'issued' ? (
              <CheckCircle2 className="h-[18px] w-[18px] text-success shrink-0" aria-hidden="true" />
            ) : feedback.type === 'rejected' ? (
              <XCircle className="h-[18px] w-[18px] text-error shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-[18px] w-[18px] text-error shrink-0" aria-hidden="true" />
            )}
            <span className="font-body text-[14px] font-medium">{feedback.message}</span>
          </div>
          {feedback.certId && (
            <Link
              to="/admin/certificates"
              className="font-label text-[12px] font-semibold underline hover:opacity-80"
            >
              View Certificates
            </Link>
          )}
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="rounded-[10px] border border-error bg-error-container/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-on-error-container"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-[18px] w-[18px] text-error shrink-0" aria-hidden="true" />
            <span className="font-body text-[14px]">{loadError}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadApplications()}
            className="font-label text-[12px] font-semibold underline hover:opacity-80"
          >
            Retry
          </button>
        </div>
      )}

      <div className="w-full overflow-x-auto rounded-[12px] border border-outline-variant bg-surface-container-lowest shadow-[0_4px_20px_-2px_rgba(29,27,26,0.05)]">
        <table className="w-full min-w-[820px] text-left border-collapse">
          <thead className="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th scope="col" className="px-4 py-3.5 font-label text-[13px] font-semibold text-on-surface-variant">
                Application ID
              </th>
              <th scope="col" className="px-4 py-3.5 font-label text-[13px] font-semibold text-on-surface-variant">
                Name
              </th>
              <th scope="col" className="px-4 py-3.5 font-label text-[13px] font-semibold text-on-surface-variant">
                Phone
              </th>
              <th scope="col" className="px-4 py-3.5 font-label text-[13px] font-semibold text-on-surface-variant">
                Gender
              </th>
              <th scope="col" className="px-4 py-3.5 font-label text-[13px] font-semibold text-on-surface-variant">
                City
              </th>
              <th scope="col" className="px-4 py-3.5 font-label text-[13px] font-semibold text-on-surface-variant">
                State
              </th>
              <th scope="col" className="px-4 py-3.5 font-label text-[13px] font-semibold text-on-surface-variant">
                Status
              </th>
              <th scope="col" className="px-4 py-3.5 text-right font-label text-[13px] font-semibold text-on-surface-variant">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/60">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-on-surface-variant">
                  <span className="inline-flex items-center gap-2 font-body text-[14px]">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Loading applications...
                  </span>
                </td>
              </tr>
            ) : applications.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center font-body text-[14px] text-on-surface-variant">
                  No applications found in the database.
                </td>
              </tr>
            ) : (
              applications.map((app) => {
                const isPending = app.status === 'Pending';
                const isBusy = busyId === app.applicationId;
                return (
                  <tr
                    key={app.applicationId}
                    className="hover:bg-surface-container-low/60 transition-colors duration-120"
                  >
                    <td className="px-4 py-3.5 font-mono text-[14px] tabular-nums text-on-surface whitespace-nowrap">
                      {app.applicationId}
                    </td>
                    <td className="px-4 py-3.5 font-body text-[15px] font-semibold text-on-surface whitespace-nowrap">
                      {app.name}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[14px] tabular-nums text-on-surface whitespace-nowrap">
                      {app.phone}
                    </td>
                    <td className="px-4 py-3.5 font-body text-[15px] text-on-surface whitespace-nowrap">
                      {app.gender}
                    </td>
                    <td className="px-4 py-3.5 font-body text-[15px] text-on-surface whitespace-nowrap">
                      {app.city}
                    </td>
                    <td className="px-4 py-3.5 font-body text-[15px] text-on-surface whitespace-nowrap">
                      {app.state}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={!isPending || isBusy}
                          onClick={() => void handleIssue(app.applicationId)}
                          className="inline-flex items-center justify-center rounded-full bg-success px-4 py-1.5 font-label text-[13px] font-semibold text-on-success transition-opacity duration-120 hover:opacity-90 disabled:opacity-40 disabled:pointer-events-none"
                        >
                          Issue
                        </button>
                        <button
                          type="button"
                          disabled={!isPending || isBusy}
                          onClick={() => void handleReject(app.applicationId)}
                          className="inline-flex items-center justify-center rounded-full border border-error bg-surface-container-lowest px-4 py-1.5 font-label text-[13px] font-semibold text-error transition-colors duration-120 hover:bg-error-container hover:text-on-error-container disabled:opacity-40 disabled:pointer-events-none"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
