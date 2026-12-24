import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useCredVault } from '../context/CredVaultContext';

interface FeedbackBanner {
  type: 'issued' | 'rejected';
  message: string;
  certId?: string;
}

export function AdminApplicationsPage() {
  const { applications, issueApplication, rejectApplication } = useCredVault();
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);

  function handleIssue(id: string) {
    const res = issueApplication(id);
    if (res) {
      setFeedback({
        type: 'issued',
        message: `Approved ${res.application.id} and issued certificate ${res.certificate.id}.`,
        certId: res.certificate.id,
      });
    }
  }

  function handleReject(id: string) {
    const updated = rejectApplication(id);
    if (updated) {
      setFeedback({
        type: 'rejected',
        message: `Application ${updated.id} has been rejected.`,
      });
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
          role="status"
          className={`animate-surface-enter rounded-[10px] border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
            feedback.type === 'issued'
              ? 'border-success bg-success-container/35 text-on-success-container'
              : 'border-error bg-error-container/35 text-on-error-container'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'issued' ? (
              <CheckCircle2 className="h-4.5 w-4.5 text-success shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="h-4.5 w-4.5 text-error shrink-0" aria-hidden="true" />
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
            {applications.map((app) => {
              const isPending = app.status === 'Pending';
              return (
                <tr
                  key={app.id}
                  className="hover:bg-surface-container-low/60 transition-colors duration-120"
                >
                  <td className="px-4 py-3.5 font-mono text-[14px] tabular-nums text-on-surface whitespace-nowrap">
                    {app.id}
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
                        disabled={!isPending}
                        onClick={() => handleIssue(app.id)}
                        className="inline-flex items-center justify-center rounded-full bg-success px-4 py-1.5 font-label text-[13px] font-semibold text-on-success transition-opacity duration-120 hover:opacity-90 disabled:opacity-40 disabled:pointer-events-none"
                      >
                        Issue
                      </button>
                      <button
                        type="button"
                        disabled={!isPending}
                        onClick={() => handleReject(app.id)}
                        className="inline-flex items-center justify-center rounded-full border border-error bg-surface-container-lowest px-4 py-1.5 font-label text-[13px] font-semibold text-error transition-colors duration-120 hover:bg-error-container hover:text-on-error-container disabled:opacity-40 disabled:pointer-events-none"
                      >
                        Reject
                      </button>
                    </div>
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
