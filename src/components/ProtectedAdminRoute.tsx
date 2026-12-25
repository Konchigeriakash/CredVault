import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useCredVault } from '../context/CredVaultContext';

export function ProtectedAdminRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useCredVault();
  const location = useLocation();

  if (!isAuthenticated) {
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
