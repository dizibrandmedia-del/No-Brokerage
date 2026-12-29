import PricingAdmin from './views/pages/PricingAdmin';
import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './controllers/auth';
import Sidebar from './views/components/Sidebar';
import Header from './views/components/Header';
import Login from './views/pages/Login';
import Dashboard from './views/pages/Dashboard';
import Properties from './views/pages/Properties';
import PropertyDetails from './views/pages/PropertyDetails';
import Users from './views/pages/Users';
import Leads from './views/pages/Leads';
import ServiceLeadDetail from './views/pages/ServiceLeadDetail';
import Partners from './views/pages/Partners';
import Finance from './views/pages/Finance';
import OwnerReports from './views/pages/OwnerReports';
import PartnerPortal from './views/pages/PartnerPortal';
import AuditLogs from './views/pages/AuditLogs';
import Settings from './views/pages/Settings';
import Chats from './views/pages/Chats';
import Reels from './views/pages/Reels';
import Careers from './views/pages/Careers';
import Blogs from './views/pages/Blogs';
import ServiceCities from './views/pages/ServiceCities';
import { canAccessPath, homePathForRole } from './utils/roleAccess';

// Protected Route wrapper component
const ProtectedRoute = ({ children, path }) => {
  const { user, loading, adminProfile } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-secondary)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: '50%', margin: '0 auto 16px auto' }} />
          <p style={{ fontWeight: 600, fontSize: '13px' }}>Verifying security session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (path === '/pricing' && adminProfile?.role !== 'Super Admin') return <Navigate to='/' replace />;
  if (adminProfile?.role && path && !canAccessPath(adminProfile.role, path)) {
    return <Navigate to={homePathForRole(adminProfile.role)} replace />;
  }

  return children;
};

// Main layout wrapper if authenticated
const DashboardLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { adminProfile } = useAuth();

  // Partners only use the partner portal surface.
  if (adminProfile?.role === 'Partner' && !/^\/admin\/partner-portal\/?$/i.test(window.location.pathname)) {
    return <Navigate to="/partner-portal" replace />;
  }

  return (
    <div className="app-container">
      <Sidebar 
        isMobileOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />
      <div className="main-content">
        <Header 
          onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} 
        />
        <main style={{ flex: 1 }}>
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename="/admin">
        <Routes>
          {/* Public Login Route */}
          <Route path="/login" element={<Login />} />

          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          <Route path="/" element={
            <ProtectedRoute path="/">
              <DashboardLayout>
                <Dashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/properties" element={
            <ProtectedRoute path="/properties">
              <DashboardLayout>
                <Properties />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/properties/:id" element={
            <ProtectedRoute path="/properties">
              <DashboardLayout>
                <PropertyDetails />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/users" element={
            <ProtectedRoute path="/users">
              <DashboardLayout>
                <Users />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/pricing" element={
            <ProtectedRoute path="/pricing">
              <DashboardLayout><PricingAdmin /></DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/leads" element={
            <ProtectedRoute path="/leads">
              <DashboardLayout>
                <Leads />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/leads/:id" element={
            <ProtectedRoute path="/leads">
              <DashboardLayout>
                <ServiceLeadDetail />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/partners" element={
            <ProtectedRoute path="/partners">
              <DashboardLayout>
                <Partners />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/cities" element={
            <ProtectedRoute path="/cities">
              <DashboardLayout>
                <ServiceCities />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/finance" element={
            <ProtectedRoute path="/finance">
              <DashboardLayout>
                <Finance />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/reports" element={
            <ProtectedRoute path="/reports">
              <DashboardLayout>
                <OwnerReports />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/partner-portal" element={
            <ProtectedRoute path="/partner-portal">
              <DashboardLayout>
                <PartnerPortal />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/chats" element={
            <ProtectedRoute path="/chats">
              <DashboardLayout>
                <Chats />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/reels" element={
            <ProtectedRoute path="/reels">
              <DashboardLayout>
                <Reels />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/careers" element={
            <ProtectedRoute path="/careers">
              <DashboardLayout>
                <Careers />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/blogs" element={
            <ProtectedRoute path="/blogs">
              <DashboardLayout>
                <Blogs />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/logs" element={
            <ProtectedRoute path="/logs">
              <DashboardLayout>
                <AuditLogs />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/settings" element={
            <ProtectedRoute path="/settings">
              <DashboardLayout>
                <Settings />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Default fallback redirects */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
