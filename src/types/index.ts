export type Gender = 'Male' | 'Female' | 'Other';

export type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected';

export type CertificateStatus = 'Valid' | 'Revoked';

export interface Application {
  applicationId: string;
  name: string;
  phone: string;
  gender: Gender;
  city: string;
  state: string;
  status: ApplicationStatus;
  rejectionReason?: string | null;
  submittedAt: string;
}

export interface TrackApplicationResult {
  applicationId: string;
  name: string;
  status: ApplicationStatus;
  submittedAt: string;
  rejectionReason?: string;
}

export interface VerifyCertificateResult {
  certificateId: string;
  name: string;
  phone: string;
  issuedOn: string;
  status: CertificateStatus;
}

export interface Certificate {
  certificateId: string;
  applicationId: string;
  name: string;
  phone: string;
  city: string;
  state: string;
  issuedOn: string;
  status: CertificateStatus;
}

export interface CreateApplicationInput {
  name: string;
  phone: string;
  gender: Gender;
  city: string;
  state: string;
}

export interface CreateApplicationResult {
  success: boolean;
  message: string;
  applicationId: string;
  status: ApplicationStatus;
}

export interface ApproveApplicationResult {
  success: boolean;
  message: string;
  applicationId: string;
  status: ApplicationStatus;
  certificateId: string;
}

export interface RejectApplicationResult {
  success: boolean;
  message: string;
  applicationId: string;
  status: ApplicationStatus;
  reason?: string;
}

export interface RevokeCertificateResult {
  success: boolean;
  message: string;
  certificateId: string;
  status: CertificateStatus;
}
