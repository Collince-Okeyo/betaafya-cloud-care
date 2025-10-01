
import React from 'react';
import { PatientTabProps } from '../types';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DiagnosticsTab from './DiagnosticsTab';
import PrescriptionsTab from './PrescriptionsTab';

const PatientMedicalRecordsTab: React.FC<PatientTabProps> = ({ patient }) => {
  const patientWithDefaults = {
    ...patient,
    id_number: patient.id_number ?? null,  // Ensure id_number exists
    allergies: patient.allergies || [],     // Ensure allergies is an array
  };
  
  return (
    <Tabs defaultValue="diagnostics" className="w-full">
      <TabsList className="mb-4">
        <TabsTrigger value="diagnostics">Diagnostics</TabsTrigger>
        <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
      </TabsList>
      
      <TabsContent value="diagnostics">
        <DiagnosticsTab patient={patientWithDefaults} />
      </TabsContent>
      
      <TabsContent value="prescriptions">
        <PrescriptionsTab patient={patientWithDefaults} />
      </TabsContent>
    </Tabs>
  );
};

export default PatientMedicalRecordsTab;
