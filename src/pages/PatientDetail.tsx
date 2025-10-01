
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import PatientOverviewTab from '@/components/patient/tabs/PatientOverviewTab';
import PatientContactTab from '@/components/patient/tabs/PatientContactTab';
import PatientMedicalRecordsTab from '@/components/patient/tabs/PatientMedicalRecordsTab';
import AppointmentsTab from '@/components/patient/tabs/AppointmentsTab';
import PaymentsTab from '@/components/patient/payment/PaymentsTab';
import ReferralsTab from '@/components/patient/tabs/ReferralsTab';
import PatientEditForm from '@/components/PatientEditForm';
import { usePatientDetail } from '@/hooks/usePatientDetail';
import PatientDetailError from '@/components/patient/PatientDetailError';
import PatientNotFound from '@/components/patient/PatientNotFound';
import PatientPageHeader from '@/components/patient/PatientPageHeader';
import { useAuth } from '@/context/auth';

const PatientDetail: React.FC = () => {
  const { 
    patient, 
    isLoading, 
    error, 
    refetch, 
    isEditing,
    handleDelete,
    handleBackToList,
    handleEditToggle
  } = usePatientDetail();
  const { user } = useAuth();

  // Check if user is a doctor or admin
  const canEdit = user?.role === 'doctor' || user?.role === 'admin';
  const canDelete = user?.role === 'admin';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading patient details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <PatientDetailError 
        errorMessage={(error as Error).message} 
        onBackToList={handleBackToList}
        onRetry={refetch}
      />
    );
  }

  if (!patient) {
    return (
      <PatientNotFound onBackToList={handleBackToList} />
    );
  }

  if (isEditing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Edit Patient</h1>
          <Button variant="outline" onClick={handleEditToggle}>
            Cancel
          </Button>
        </div>
        
        <PatientEditForm 
          patient={patient} 
          onSaved={() => {
            handleEditToggle();
            refetch();
          }}
          onCancel={handleEditToggle}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PatientPageHeader 
        patient={patient}
        isEditing={isEditing}
        onBackToList={handleBackToList}
        onEditToggle={handleEditToggle}
        onDelete={handleDelete}
        canDelete={canDelete}
      />

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="contact">Contact</TabsTrigger>
          <TabsTrigger value="medical">Medical Records</TabsTrigger>
          <TabsTrigger value="appointments">Appointments</TabsTrigger>
          <TabsTrigger value="referrals">Referrals</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <PatientOverviewTab patient={patient} />
        </TabsContent>
        
        <TabsContent value="contact">
          <PatientContactTab patient={patient} />
        </TabsContent>
        
        <TabsContent value="medical">
          <PatientMedicalRecordsTab patient={patient} />
        </TabsContent>
        
        <TabsContent value="appointments">
          <AppointmentsTab />
        </TabsContent>
        
        <TabsContent value="referrals">
          <ReferralsTab patient={patient} />
        </TabsContent>
        
        <TabsContent value="payments">
          <PaymentsTab patient={patient} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PatientDetail;
