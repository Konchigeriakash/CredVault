import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useCredVault } from '../context/CredVaultContext';

export function ProtectedAdminRoute({ children }: { children: ReactNode }) {
  const { adminUser } = useCredVault();
  const location = useLocation();

  if (!adminUser) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return <>{children}</>;
}
