import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/context/auth';

// Pages
import Index from '@/pages/Index';
import Dashboard from '@/pages/Dashboard';
import Patients from '@/pages/Patients';
import PatientDetail from '@/pages/PatientDetail';
import NewPatient from '@/pages/NewPatient';
import { HospitalDashboard } from '@/pages/HospitalDashboard';
import MortuaryDashboard from '@/pages/MortuaryDashboard';
import BillingDashboard from '@/pages/BillingDashboard';
import PharmacyDashboard from '@/pages/PharmacyDashboard';
import Users from '@/pages/Users';
import DoctorCommunity from '@/pages/DoctorCommunity';
import ReferralsDashboard from '@/pages/ReferralsDashboard';
import Settings from '@/pages/Settings';
import CreateUser from '@/pages/CreateUser';
import Register from '@/pages/Register';
import PatientQueue from '@/pages/PatientQueue';
import ResetPassword from '@/pages/ResetPassword';
import NotFound from '@/pages/NotFound';
import WardsDashboard from '@/pages/WardsDashboard';
import WardManagementDashboard from '@/pages/WardManagementDashboard';
import PaymentsDashboard from '@/pages/PaymentsDashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import TokenRenewal from '@/pages/TokenRenewal';
import Setup from '@/pages/Setup';
import TokenExpiredPage from '@/components/tokens/TokenExpiredPage';
import LabDashboard from '@/pages/LabDashboard';

// Layout
import DashboardLayout from '@/layout/DashboardLayout';

// Guards
import TokenAccessGuard from '@/components/tokens/TokenAccessGuard';

const AppRoutes = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Index />} />
      <Route path="/register" element={<Register />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/token-renewal" element={<TokenRenewal />} />
      <Route path="/no-token" element={<TokenExpiredPage />} />
      
      {/* Protected routes with token validation */}
      <Route element={
        isAuthenticated ? <TokenAccessGuard /> : <Navigate to="/" />
      }>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="hospital" element={<HospitalDashboard />} />
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="patients" element={<Patients />} />
          <Route path="patients/new" element={<NewPatient />} />
          <Route path="patients/:patientId" element={<PatientDetail />} />
          <Route path="mortuary" element={<MortuaryDashboard />} />
          <Route path="pharmacy" element={<PharmacyDashboard />} />
          <Route path="billing" element={<BillingDashboard />} />
          <Route path="queue" element={<PatientQueue />} />
          <Route path="users" element={<Users />} />
          <Route path="users/new" element={<CreateUser />} />
          <Route path="community" element={<DoctorCommunity />} />
          <Route path="referrals" element={<ReferralsDashboard />} />
          <Route path="settings" element={<Settings />} />
          <Route path="wards" element={<WardsDashboard />} />
          <Route path="wards/:wardId" element={<WardManagementDashboard />} />
          <Route path="payments" element={<PaymentsDashboard />} />
          <Route path="setup" element={<Setup />} />
          <Route path="laboratory" element={<LabDashboard />} />
        </Route>
      </Route>
      
      {/* Catch-all route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
