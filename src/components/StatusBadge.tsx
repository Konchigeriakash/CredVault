import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { ApplicationStatus, CertificateStatus } from '../types';

type AnyStatus = ApplicationStatus | CertificateStatus;

interface StatusBadgeProps {
  status: AnyStatus;
  showIcon?: boolean;
}

const STYLE_MAP: Record<
  AnyStatus,
  { container: string; icon: typeof CheckCircle2 }
> = {
  Approved: {
    container: 'bg-success-container text-on-success-container',
    icon: CheckCircle2,
  },
  Valid: {
    container: 'bg-success-container text-on-success-container',
    icon: CheckCircle2,
  },
  Pending: {
    container: 'bg-warning-container text-on-warning-container',
    icon: Clock,
  },
  Rejected: {
    container: 'bg-error-container text-on-error-container',
    icon: XCircle,
  },
  Revoked: {
    container: 'bg-error-container text-on-error-container',
    icon: XCircle,
  },
};

export function StatusBadge({ status, showIcon = false }: StatusBadgeProps) {
  const { container, icon: Icon } = STYLE_MAP[status];
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] leading-[16px] tracking-[0.2px] font-semibold ${container}`}
    >
      {showIcon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{status}</span>
    </span>
  );
}
