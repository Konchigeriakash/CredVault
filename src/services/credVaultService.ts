import { INITIAL_APPLICATIONS, INITIAL_CERTIFICATES } from '../data/mockData';
import type {
  AdminUser,
  Application,
  Certificate,
  CreateApplicationInput,
} from '../types';

const STORAGE_KEYS = {
  applications: 'credvault_applications_v1',
  certificates: 'credvault_certificates_v1',
  adminSession: 'credvault_admin_session_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors (e.g. private browsing)
  }
}

function normalizeId(raw: string): string {
  const trimmed = raw.trim().toUpperCase();
  if (!trimmed) return '';
  return trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

// localStorage-backed for now; swap with fetch calls when backend is ready
export const credVaultService = {
  getApplications(): Application[] {
    return readStorage<Application[]>(STORAGE_KEYS.applications, INITIAL_APPLICATIONS);
  },

  getCertificates(): Certificate[] {
    return readStorage<Certificate[]>(STORAGE_KEYS.certificates, INITIAL_CERTIFICATES);
  },

  findApplicationById(rawId: string): Application | null {
    const target = normalizeId(rawId);
    if (!target) return null;
    return (
      this.getApplications().find((app) => normalizeId(app.id) === target) ?? null
    );
  },

  findCertificateById(rawId: string): Certificate | null {
    const target = normalizeId(rawId);
    if (!target) return null;
    return (
      this.getCertificates().find((cert) => normalizeId(cert.id) === target) ?? null
    );
  },

  createApplication(input: CreateApplicationInput): Application {
    const existing = this.getApplications();
    const maxNum = existing.reduce((max, app) => {
      const match = app.id.match(/(\d+)$/);
      const num = match ? Number.parseInt(match[1], 10) : 0;
      return Math.max(max, num);
    }, 0);

    const newApp: Application = {
      id: `#APP-${String(maxNum + 1).padStart(4, '0')}`,
      name: input.name.trim(),
      phone: input.phone.trim(),
      gender: input.gender,
      city: input.city.trim(),
      state: input.state.trim(),
      submissionDate: todayISO(),
      status: 'Pending',
    };

    writeStorage(STORAGE_KEYS.applications, [newApp, ...existing]);
    return newApp;
  },

  issueApplication(applicationId: string): {
    application: Application;
    certificate: Certificate;
  } | null {
    const apps = this.getApplications();
    const idx = apps.findIndex((app) => app.id === applicationId);
    if (idx === -1) return null;

    const targetApp = apps[idx];
    if (targetApp.status !== 'Pending') return null;

    const updatedApp: Application = { ...targetApp, status: 'Approved' };
    const updatedApps = [...apps];
    updatedApps[idx] = updatedApp;
    writeStorage(STORAGE_KEYS.applications, updatedApps);

    const certs = this.getCertificates();
    const maxCertNum = certs.reduce((max, cert) => {
      const match = cert.id.match(/(\d+)$/);
      const num = match ? Number.parseInt(match[1], 10) : 0;
      return Math.max(max, num);
    }, 0);

    const year = new Date().getFullYear();
    const newCert: Certificate = {
      id: `#CERT-${year}-${String(maxCertNum + 1).padStart(3, '0')}`,
      applicationId: updatedApp.id,
      name: updatedApp.name,
      phone: updatedApp.phone,
      city: updatedApp.city,
      state: updatedApp.state,
      issuedOn: todayISO(),
      status: 'Valid',
    };

    writeStorage(STORAGE_KEYS.certificates, [newCert, ...certs]);
    return { application: updatedApp, certificate: newCert };
  },

  rejectApplication(applicationId: string): Application | null {
    const apps = this.getApplications();
    const idx = apps.findIndex((app) => app.id === applicationId);
    if (idx === -1) return null;

    const targetApp = apps[idx];
    if (targetApp.status !== 'Pending') return null;

    const updatedApp: Application = { ...targetApp, status: 'Rejected' };
    const updatedApps = [...apps];
    updatedApps[idx] = updatedApp;
    writeStorage(STORAGE_KEYS.applications, updatedApps);
    return updatedApp;
  },

  revokeCertificate(certificateId: string): Certificate | null {
    const certs = this.getCertificates();
    const idx = certs.findIndex((cert) => cert.id === certificateId);
    if (idx === -1) return null;

    const targetCert = certs[idx];
    if (targetCert.status === 'Revoked') return targetCert;

    const updatedCert: Certificate = { ...targetCert, status: 'Revoked' };
    const updatedCerts = [...certs];
    updatedCerts[idx] = updatedCert;
    writeStorage(STORAGE_KEYS.certificates, updatedCerts);
    return updatedCert;
  },

  getAdminSession(): AdminUser | null {
    return readStorage<AdminUser | null>(STORAGE_KEYS.adminSession, null);
  },

  loginAdmin(username: string, password: string): AdminUser | null {
    if (username.trim() === 'admin' && password === 'admin') {
      const user: AdminUser = {
        username: 'admin',
        role: 'admin',
        signedInAt: new Date().toISOString(),
      };
      writeStorage(STORAGE_KEYS.adminSession, user);
      return user;
    }
    return null;
  },

  logoutAdmin(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.adminSession);
    } catch {
      // ignore storage errors
    }
  },

  resetDemoData(): { applications: Application[]; certificates: Certificate[] } {
    writeStorage(STORAGE_KEYS.applications, INITIAL_APPLICATIONS);
    writeStorage(STORAGE_KEYS.certificates, INITIAL_CERTIFICATES);
    return {
      applications: INITIAL_APPLICATIONS,
      certificates: INITIAL_CERTIFICATES,
    };
  },
};
