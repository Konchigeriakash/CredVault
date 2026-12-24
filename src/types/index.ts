export type Gender = 'Male' | 'Female' | 'Other';

export type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected';

export type CertificateStatus = 'Valid' | 'Revoked';

export interface Application {
  id: string;
  name: string;
  phone: string;
  gender: Gender;
  city: string;
  state: string;
  submissionDate: string; // YYYY-MM-DD
  status: ApplicationStatus;
}

export interface Certificate {
  id: string;
  applicationId?: string;
  name: string;
  phone: string;
  city: string;
  state: string;
  issuedOn: string; // YYYY-MM-DD
  status: CertificateStatus;
}

export interface CreateApplicationInput {
  name: string;
  phone: string;
  gender: Gender;
  city: string;
  state: string;
}

export interface AdminUser {
  username: string;
  role: 'admin';
  signedInAt: string;
}
