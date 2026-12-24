import { useState } from 'react';
import { Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useCredVault } from '../context/CredVaultContext';

export function AdminCertificatesPage() {
  const { certificates, revokeCertificate } = useCredVault();
  const [revokedId, setRevokedId] = useState<string | null>(null);

  function handleRevoke(id: string) {
    const updated = revokeCertificate(id);
    if (updated) {
      setRevokedId(updated.id);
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

      {revokedId && (
        <div
          role="status"
          className="animate-surface-enter rounded-[10px] border border-error bg-error-container/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-on-error-container"
        >
          <div className="flex items-center gap-2.5">
            <XCircle className="h-4.5 w-4.5 text-error shrink-0" aria-hidden="true" />
            <span className="font-body text-[14px] font-medium">
              Certificate {revokedId} has been revoked and will now show as Revoked on public verification.
            </span>
          </div>
          <Link
            to={`/verify?id=${encodeURIComponent(revokedId)}`}
            className="font-label text-[12px] font-semibold underline hover:opacity-80"
          >
            Check Public Record
          </Link>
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
            {certificates.map((cert) => {
              const isValid = cert.status === 'Valid';
              return (
                <tr
                  key={cert.id}
                  className="hover:bg-surface-container-low/60 transition-colors duration-120"
                >
                  <td className="px-4 py-3.5 font-mono text-[14px] tabular-nums text-on-surface whitespace-nowrap">
                    {cert.id}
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
                      disabled={!isValid}
                      onClick={() => handleRevoke(cert.id)}
                      className="inline-flex items-center justify-center rounded-full border border-error bg-surface-container-lowest px-4 py-1.5 font-label text-[13px] font-semibold text-error transition-colors duration-120 hover:bg-error-container hover:text-on-error-container disabled:opacity-40 disabled:pointer-events-none"
                    >
                      Revoke
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
