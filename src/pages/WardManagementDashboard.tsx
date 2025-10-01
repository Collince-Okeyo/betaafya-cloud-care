
import React from 'react';
import WardManagement from '@/components/ward/WardManagement';

const WardManagementDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Ward Management</h1>
        <p className="text-muted-foreground">
          Manage hospital wards, beds, and patient occupancy
        </p>
      </div>
      
      <WardManagement />
    </div>
  );
};

export default WardManagementDashboard;
