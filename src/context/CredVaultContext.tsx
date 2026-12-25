import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { credVaultService, getStoredToken } from '../services/credVaultService';

interface CredVaultContextValue {
  adminToken: string | null;
  isAuthenticated: boolean;
  loginAdmin: (username: string, password: string) => Promise<void>;
  logoutAdmin: () => void;
}

const CredVaultContext = createContext<CredVaultContextValue | null>(null);

export function CredVaultProvider({ children }: { children: ReactNode }) {
  const [adminToken, setAdminToken] = useState<string | null>(() => getStoredToken());

  const loginAdmin = useCallback(async (username: string, password: string) => {
    const token = await credVaultService.loginAdmin(username, password);
    setAdminToken(token);
  }, []);

  const logoutAdmin = useCallback(() => {
    credVaultService.logoutAdmin();
    setAdminToken(null);
  }, []);

  const value = useMemo<CredVaultContextValue>(
    () => ({
      adminToken,
      isAuthenticated: Boolean(adminToken),
      loginAdmin,
      logoutAdmin,
    }),
    [adminToken, loginAdmin, logoutAdmin]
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
