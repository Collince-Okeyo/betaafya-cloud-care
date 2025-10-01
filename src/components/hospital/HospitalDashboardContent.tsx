import React from 'react';
import { TabsContent } from '@/components/ui/tabs';
import { Building2, Users, CreditCard, BarChart4 } from 'lucide-react';
import HospitalStatistics from '@/components/HospitalStatistics';
import UserManagement from '@/components/UserManagement';
import { Hospital } from './HospitalTypes';
import PaymentDashboard from '@/components/payment/PaymentDashboard';
import PaymentStatistics from '@/components/payment/PaymentStatistics';
import HospitalOverview from './HospitalOverview';
import ReferralSetup from '@/components/referral/ReferralSetup';

interface HospitalDashboardContentProps {
  hospital: Hospital;
  user: any;
}

const HospitalDashboardContent: React.FC<HospitalDashboardContentProps> = ({ hospital, user }) => {
  return (
    <>
      <TabsContent value="overview" className="space-y-6">
        <HospitalOverview hospital={hospital} user={user} />
        <HospitalStatistics hospitalId={hospital.id} />
      </TabsContent>
      
      <TabsContent value="staff" className="space-y-6">
        <UserManagement />
      </TabsContent>

      <TabsContent value="referrals" className="space-y-6">
        <div className="grid grid-cols-1 gap-6">
          <ReferralSetup />
        </div>
      </TabsContent>

      <TabsContent value="payments" className="space-y-6">
        <PaymentDashboard />
      </TabsContent>

      <TabsContent value="financial" className="space-y-6">
        <PaymentStatistics />
      </TabsContent>
    </>
  );
};

export default HospitalDashboardContent;
