import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { credVaultService } from '../services/credVaultService';
import type {
  AdminUser,
  Application,
  Certificate,
  CreateApplicationInput,
} from '../types';

interface CredVaultContextValue {
  applications: Application[];
  certificates: Certificate[];
  adminUser: AdminUser | null;
  submitApplication: (input: CreateApplicationInput) => Application;
  issueApplication: (
    applicationId: string
  ) => { application: Application; certificate: Certificate } | null;
  rejectApplication: (applicationId: string) => Application | null;
  revokeCertificate: (certificateId: string) => Certificate | null;
  loginAdmin: (username: string, password: string) => boolean;
  logoutAdmin: () => void;
  resetDemoData: () => void;
}

const CredVaultContext = createContext<CredVaultContextValue | null>(null);

export function CredVaultProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>(() =>
    credVaultService.getApplications()
  );
  const [certificates, setCertificates] = useState<Certificate[]>(() =>
    credVaultService.getCertificates()
  );
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() =>
    credVaultService.getAdminSession()
  );

  const submitApplication = useCallback((input: CreateApplicationInput) => {
    const created = credVaultService.createApplication(input);
    setApplications(credVaultService.getApplications());
    return created;
  }, []);

  const issueApplication = useCallback((applicationId: string) => {
    const result = credVaultService.issueApplication(applicationId);
    if (result) {
      setApplications(credVaultService.getApplications());
      setCertificates(credVaultService.getCertificates());
    }
    return result;
  }, []);

  const rejectApplication = useCallback((applicationId: string) => {
    const updated = credVaultService.rejectApplication(applicationId);
    if (updated) {
      setApplications(credVaultService.getApplications());
    }
    return updated;
  }, []);

  const revokeCertificate = useCallback((certificateId: string) => {
    const updated = credVaultService.revokeCertificate(certificateId);
    if (updated) {
      setCertificates(credVaultService.getCertificates());
    }
    return updated;
  }, []);

  const loginAdmin = useCallback((username: string, password: string) => {
    const user = credVaultService.loginAdmin(username, password);
    if (user) {
      setAdminUser(user);
      return true;
    }
    return false;
  }, []);

  const logoutAdmin = useCallback(() => {
    credVaultService.logoutAdmin();
    setAdminUser(null);
  }, []);

  const resetDemoData = useCallback(() => {
    const data = credVaultService.resetDemoData();
    setApplications(data.applications);
    setCertificates(data.certificates);
  }, []);

  const value = useMemo<CredVaultContextValue>(
    () => ({
      applications,
      certificates,
      adminUser,
      submitApplication,
      issueApplication,
      rejectApplication,
      revokeCertificate,
      loginAdmin,
      logoutAdmin,
      resetDemoData,
    }),
    [
      applications,
      certificates,
      adminUser,
      submitApplication,
      issueApplication,
      rejectApplication,
      revokeCertificate,
      loginAdmin,
      logoutAdmin,
      resetDemoData,
    ]
  );

  return (
    <CredVaultContext.Provider value={value}>
      {children}
    </CredVaultContext.Provider>
  );
}

export function useCredVault(): CredVaultContextValue {
  const ctx = useContext(CredVaultContext);
  if (!ctx) {
    throw new Error('useCredVault must be used within a CredVaultProvider');
  }
  return ctx;
}
