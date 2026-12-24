import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedAdminRoute } from './components/ProtectedAdminRoute';
import { CredVaultProvider } from './context/CredVaultContext';
import { AdminApplicationsPage } from './pages/AdminApplicationsPage';
import { AdminCertificatesPage } from './pages/AdminCertificatesPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { HomePage } from './pages/HomePage';
import { RequestCertificatePage } from './pages/RequestCertificatePage';
import { TrackApplicationPage } from './pages/TrackApplicationPage';
import { VerifyCertificatePage } from './pages/VerifyCertificatePage';

export function App() {
  return (
    <CredVaultProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/request" element={<RequestCertificatePage />} />
          <Route path="/track" element={<TrackApplicationPage />} />
          <Route path="/verify" element={<VerifyCertificatePage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/applications"
            element={
              <ProtectedAdminRoute>
                <AdminApplicationsPage />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/certificates"
            element={
              <ProtectedAdminRoute>
                <AdminCertificatesPage />
              </ProtectedAdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </CredVaultProvider>
  );
}

export default App;
