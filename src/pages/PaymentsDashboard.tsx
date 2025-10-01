
import React, { useEffect } from 'react';
import PaymentDashboard from '@/components/payment/PaymentDashboard';
import { Helmet } from 'react-helmet';
import { useAuth } from '@/context/auth';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

const PaymentsDashboard: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user has a hospital assigned
    if (isAuthenticated && user && !user.hospital_id) {
      toast({
        title: "Hospital not assigned",
        description: "You need to be associated with a hospital to access payments.",
        variant: "destructive"
      });
      navigate('/dashboard');
    }
  }, [isAuthenticated, user, navigate]);

  // Redirect if not authenticated or loading
  if (isLoading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" />;
  }

  if (!user.hospital_id) {
    return <Navigate to="/dashboard/hospital" />;
  }

  return (
    <>
      <Helmet>
        <title>Payments Dashboard | BetaAfya</title>
      </Helmet>
      <PaymentDashboard />
    </>
  );
};

export default PaymentsDashboard;
