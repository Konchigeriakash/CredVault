import type {
  Application,
  ApproveApplicationResult,
  Certificate,
  CreateApplicationInput,
  CreateApplicationResult,
  RejectApplicationResult,
  RevokeCertificateResult,
  TrackApplicationResult,
  VerifyCertificateResult,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
const TOKEN_KEY = 'credvault_admin_token';

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveStoredToken(token: string): void {
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearStoredToken(): void {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

function cleanId(raw: string): string {
  return raw.trim().replace(/^#+/, '').trim().toUpperCase();
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  { auth = false }: { auth?: boolean } = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the CredVault backend server. Make sure it is running on port 5000.',
      0
    );
  }

  let data: Record<string, unknown> = {};
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    // non-JSON response
  }

  if (!response.ok) {
    const message =
      typeof data.message === 'string' && data.message
        ? data.message
        : `Request failed with status ${response.status}.`;
    const fieldErrors =
      data.errors && typeof data.errors === 'object'
        ? (data.errors as Record<string, string>)
        : undefined;
    throw new ApiError(message, response.status, fieldErrors);
  }

  return data as T;
}

export const credVaultService = {
  createApplication(input: CreateApplicationInput): Promise<CreateApplicationResult> {
    return apiRequest<CreateApplicationResult>('/api/applications', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  trackApplication(rawId: string): Promise<TrackApplicationResult> {
    const id = cleanId(rawId);
    return apiRequest<TrackApplicationResult>(
      `/api/applications/track/${encodeURIComponent(id)}`
    );
  },

  verifyCertificate(rawId: string): Promise<VerifyCertificateResult> {
    const id = cleanId(rawId);
    return apiRequest<VerifyCertificateResult>(
      `/api/certificates/verify/${encodeURIComponent(id)}`
    );
  },

  async loginAdmin(username: string, password: string): Promise<string> {
    const data = await apiRequest<{ success: boolean; message: string; token: string }>(
      '/api/admin/login',
      {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }
    );
    saveStoredToken(data.token);
    return data.token;
  },

  logoutAdmin(): void {
    clearStoredToken();
  },

  async getApplications(): Promise<Application[]> {
    const data = await apiRequest<{ applications: Application[] }>(
      '/api/admin/applications',
      {},
      { auth: true }
    );
    return data.applications;
  },

  approveApplication(applicationId: string): Promise<ApproveApplicationResult> {
    const id = cleanId(applicationId);
    return apiRequest<ApproveApplicationResult>(
      `/api/admin/applications/${encodeURIComponent(id)}/approve`,
      { method: 'PATCH' },
      { auth: true }
    );
  },

  rejectApplication(
    applicationId: string,
    reason?: string
  ): Promise<RejectApplicationResult> {
    const id = cleanId(applicationId);
    return apiRequest<RejectApplicationResult>(
      `/api/admin/applications/${encodeURIComponent(id)}/reject`,
      {
        method: 'PATCH',
        body: JSON.stringify(reason ? { reason } : {}),
      },
      { auth: true }
    );
  },

  async getCertificates(): Promise<Certificate[]> {
    const data = await apiRequest<{ certificates: Certificate[] }>(
      '/api/admin/certificates',
      {},
      { auth: true }
    );
    return data.certificates;
  },

  revokeCertificate(certificateId: string): Promise<RevokeCertificateResult> {
    const id = cleanId(certificateId);
    return apiRequest<RevokeCertificateResult>(
      `/api/admin/certificates/${encodeURIComponent(id)}/revoke`,
      { method: 'GET' },
      { auth: true }
    );
  },
};
