
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, Bed, Users, ListChecks } from 'lucide-react';
import { Ward, AdmittedPatient } from './types';

interface WardStatisticsProps {
  wards: Ward[];
  admittedPatients: AdmittedPatient[];
}

const WardStatistics: React.FC<WardStatisticsProps> = ({ 
  wards, 
  admittedPatients 
}) => {
  const availableBeds = wards.reduce((total, ward) => 
    total + (ward.capacity - ward.current_occupancy), 0);
  
  const occupancyRate = wards.length 
    ? Math.round((admittedPatients.length / 
        wards.reduce((total, ward) => total + ward.capacity, 0)) * 100)
    : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-lg flex items-center">
            <Building className="mr-2 h-5 w-5 text-primary" />
            Total Wards
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{wards.length}</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-lg flex items-center">
            <Bed className="mr-2 h-5 w-5 text-primary" />
            Available Beds
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{availableBeds}</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-lg flex items-center">
            <Users className="mr-2 h-5 w-5 text-primary" />
            Admitted Patients
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{admittedPatients.length}</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-lg flex items-center">
            <ListChecks className="mr-2 h-5 w-5 text-primary" />
            Occupancy Rate
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{occupancyRate}%</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default WardStatistics;
