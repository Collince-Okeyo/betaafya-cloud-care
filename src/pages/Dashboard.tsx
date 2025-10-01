
import React from 'react';
import { useAuth } from '@/context/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, UserPlus, CreditCard, Users, ArrowLeftRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import ReferralSetup from '@/components/referral/ReferralSetup';
import TokenStatus from '@/components/tokens/TokenStatus';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const hasHospital = !!user?.hospital_id;
  const isAdmin = user?.role === 'admin';
  const isDoctor = user?.role === 'doctor';
  const canManageReferrals = isAdmin || isDoctor;
  const canManageWards = isAdmin || isDoctor;
  
  // If not admin, redirect to appropriate dashboard
  React.useEffect(() => {
    if (!isAdmin) {
      if (isDoctor || user?.role === 'nurse') {
        navigate('/dashboard/patients');
      } else if (user?.role === 'pharmacist') {
        navigate('/dashboard/pharmacy');
      } else if (user?.role === 'receptionist') {
        navigate('/dashboard/queue');
      } else if (user?.role === 'mortician') {
        navigate('/dashboard/mortuary');
      } else if (user?.role === 'accountant') {
        navigate('/dashboard/billing');
      }
    }
  }, [user?.role, isAdmin, navigate, isDoctor]);
  
  if (!isAdmin) {
    return null; // Return null while redirecting
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Overview Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome {user?.name}, here's an overview of your system
        </p>
      </div>
      
      {!hasHospital && (
        <Card className="border-dashed border-2 border-orange-300 bg-orange-50 dark:bg-transparent">
          <CardHeader className="pb-2">
            <CardTitle className="text-orange-700">Hospital Setup Required</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-orange-700 mb-4">
              You need to register a hospital before you can use the full features of the system.
            </p>
            <Button onClick={() => navigate('/dashboard/hospital')}>
              Set Up Hospital
            </Button>
          </CardContent>
        </Card>
      )}

      {hasHospital && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
          <TokenStatus />
          {canManageReferrals && <ReferralSetup />}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Quick Actions
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button 
              variant="outline" 
              className="w-full justify-start" 
              onClick={() => hasHospital ? navigate('/dashboard/patients') : navigate('/dashboard/hospital')}
              disabled={!hasHospital}
            >
              <UserPlus className="mr-2 h-4 w-4" />
              Add Patient
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              User Management
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button 
              variant="outline" 
              className="w-full justify-start" 
              onClick={() => navigate('/dashboard/users')}
            >
              <UserPlus className="mr-2 h-4 w-4" />
              Manage Users
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Payments
            </CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button 
              variant="outline" 
              className="w-full justify-start" 
              onClick={() => navigate('/dashboard/payments')}
            >
              <CreditCard className="mr-2 h-4 w-4" />
              Payment Dashboard
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Referrals
            </CardTitle>
            <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button 
              variant="outline" 
              className="w-full justify-start" 
              onClick={() => navigate('/dashboard/referrals')}
            >
              <ArrowLeftRight className="mr-2 h-4 w-4" />
              Manage Referrals
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
