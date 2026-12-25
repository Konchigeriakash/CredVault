import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, XCircle } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useCredVault } from '../context/CredVaultContext';
import { ApiError, credVaultService } from '../services/credVaultService';
import type { Certificate } from '../types';

export function AdminCertificatesPage() {
  const { logoutAdmin } = useCredVault();
  const navigate = useNavigate();

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'revoked' | 'error';
    message: string;
    certId?: string;
  } | null>(null);

  const handleUnauthorized = useCallback(() => {
    logoutAdmin();
    navigate('/admin/login', { replace: true, state: { from: '/admin/certificates' } });
  }, [logoutAdmin, navigate]);

  const loadCertificates = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await credVaultService.getCertificates();
      setCertificates(list);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        handleUnauthorized();
        return;
      }
      setLoadError(
        err instanceof ApiError ? err.message : 'Failed to load certificates.'
      );
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  useEffect(() => {
    void loadCertificates();
  }, [loadCertificates]);

  async function handleRevoke(certificateId: string) {
    setBusyId(certificateId);
    setFeedback(null);
    try {
      const res = await credVaultService.revokeCertificate(certificateId);
      setCertificates((prev) =>
        prev.map((cert) =>
          cert.certificateId === certificateId ? { ...cert, status: res.status } : cert
        )
      );
      setFeedback({
        type: 'revoked',
        message: `Certificate ${res.certificateId} has been revoked and will now show as Revoked on public verification.`,
        certId: res.certificateId,
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        handleUnauthorized();
        return;
      }
      setFeedback({
        type: 'error',
        message: err instanceof ApiError ? err.message : 'Could not revoke certificate.',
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
            Certificates
          </h1>
          <p className="font-body text-[15px] leading-[22px] text-on-surface-variant">
            Manage issued digital certificates and revoke compromised or invalid records.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className="animate-surface-enter rounded-[10px] border border-error bg-error-container/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-on-error-container"
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'revoked' ? (
              <XCircle className="h-[18px] w-[18px] text-error shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-[18px] w-[18px] text-error shrink-0" aria-hidden="true" />
            )}
            <span className="font-body text-[14px] font-medium">{feedback.message}</span>
          </div>
          {feedback.certId && (
            <Link
              to={`/verify?id=${encodeURIComponent(feedback.certId)}`}
              className="font-label text-[12px] font-semibold underline hover:opacity-80"
            >
              Check Public Record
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
            onClick={() => void loadCertificates()}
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
                Certificate ID
              </th>
              <th scope="col" className="px-4 py-3.5 font-label text-[13px] font-semibold text-on-surface-variant">
                Name
              </th>
              <th scope="col" className="px-4 py-3.5 font-label text-[13px] font-semibold text-on-surface-variant">
                Phone
              </th>
              <th scope="col" className="px-4 py-3.5 font-label text-[13px] font-semibold text-on-surface-variant">
                City
              </th>
              <th scope="col" className="px-4 py-3.5 font-label text-[13px] font-semibold text-on-surface-variant">
                State
              </th>
              <th scope="col" className="px-4 py-3.5 font-label text-[13px] font-semibold text-on-surface-variant">
                Issued On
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
                    Loading certificates...
                  </span>
                </td>
              </tr>
            ) : certificates.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center font-body text-[14px] text-on-surface-variant">
                  No certificates have been issued yet.
                </td>
              </tr>
            ) : (
              certificates.map((cert) => {
                const isValid = cert.status === 'Valid';
                const isBusy = busyId === cert.certificateId;
                return (
                  <tr
                    key={cert.certificateId}
                    className="hover:bg-surface-container-low/60 transition-colors duration-120"
                  >
                    <td className="px-4 py-3.5 font-mono text-[14px] tabular-nums text-on-surface whitespace-nowrap">
                      {cert.certificateId}
                    </td>
                    <td className="px-4 py-3.5 font-body text-[15px] font-semibold text-on-surface whitespace-nowrap">
                      {cert.name}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[14px] tabular-nums text-on-surface whitespace-nowrap">
                      {cert.phone}
                    </td>
                    <td className="px-4 py-3.5 font-body text-[15px] text-on-surface whitespace-nowrap">
                      {cert.city}
                    </td>
                    <td className="px-4 py-3.5 font-body text-[15px] text-on-surface whitespace-nowrap">
                      {cert.state}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[14px] tabular-nums text-on-surface whitespace-nowrap">
                      {cert.issuedOn}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusBadge status={cert.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={!isValid || isBusy}
                        onClick={() => void handleRevoke(cert.certificateId)}
                        className="inline-flex items-center justify-center rounded-full border border-error bg-surface-container-lowest px-4 py-1.5 font-label text-[13px] font-semibold text-error transition-colors duration-120 hover:bg-error-container hover:text-on-error-container disabled:opacity-40 disabled:pointer-events-none"
                      >
                        Revoke
                      </button>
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
