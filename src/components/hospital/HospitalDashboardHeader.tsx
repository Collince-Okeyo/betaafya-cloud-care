import React from 'react';
import HospitalEditDialog from '@/components/HospitalEditDialog';
import { Hospital } from '@/components/hospital/HospitalTypes';

interface HospitalDashboardHeaderProps {
  hospital: Hospital;
  onUpdate: () => void;
}

const HospitalDashboardHeader: React.FC<HospitalDashboardHeaderProps> = ({ hospital, onUpdate }) => {
  console.log('Rendering HospitalDashboardHeader with hospital:', hospital);
  
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <h1 className="text-2xl sm:text-3xl font-bold">Hospital Management</h1>
      <HospitalEditDialog hospital={hospital} onUpdate={onUpdate} />
    </div>
  );
};

export default HospitalDashboardHeader;
