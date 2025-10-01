
import React, { useState } from 'react';
import { useAuth } from '@/context/auth';
import { Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useWardManagement } from '@/components/ward/useWardManagement';
import WardDashboardHeader from '@/components/ward/WardDashboardHeader';
import WardStatistics from '@/components/ward/WardStatistics';
import WardTabsSection from '@/components/ward/WardTabsSection';
import WardFormsContainer from '@/components/ward/WardFormsContainer';
import { AdmittedPatient } from '@/components/ward/types';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';

const WardsDashboard: React.FC = () => {
  const { user } = useAuth();
  const [isAddWardFormOpen, setIsAddWardFormOpen] = useState(false);
  const [isAdmissionFormOpen, setIsAdmissionFormOpen] = useState(false);
  const [isDischargeFormOpen, setIsDischargeFormOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<AdmittedPatient | null>(null);
  
  const {
    wards,
    isLoadingWards,
    wardsError,
    admittedPatients,
    isLoadingAdmittedPatients,
    admittedPatientsError,
    refetchWards,
    refetchAdmittedPatients,
    admitPatient,
    isAdmittingPatient,
    dischargePatient,
    isDischargingPatient,
    createWard,
    isCreatingWard
  } = useWardManagement();

  const handleOpenAddWardForm = () => {
    console.log("Opening Add Ward Form");
    setIsAddWardFormOpen(true);
  };
  
  const handleOpenAdmissionForm = () => {
    setIsAdmissionFormOpen(true);
  };

  const handleOpenDischargeForm = (patient: AdmittedPatient) => {
    setSelectedPatient(patient);
    setIsDischargeFormOpen(true);
  };

  const handleCreateWard = async (values: { name: string; capacity: number; wardType: string; description?: string }) => {
    console.log("Creating ward:", values);
    try {
      await createWard(values);
      
      setIsAddWardFormOpen(false);
      toast({
        title: "Success",
        description: `Ward "${values.name}" has been created successfully.`,
        variant: "default",
      });
      refetchWards();
    } catch (error) {
      console.error("Error creating ward:", error);
      toast({
        title: "Error",
        description: "Failed to create ward. Please try again.",
        variant: "destructive",
      });
    }
  };

  const isLoading = isLoadingWards || isLoadingAdmittedPatients;
  const error = wardsError || admittedPatientsError;

  if (isLoading) {
    return (
      <div className="py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="mt-2 text-muted-foreground">Loading ward management data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">{(error as Error).message}</p>
            <Button onClick={() => window.location.reload()}>
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <WardDashboardHeader 
        title="Ward Management" 
        description="Manage hospital wards, beds, and admitted patients" 
      />

      <WardStatistics 
        wards={wards} 
        admittedPatients={admittedPatients} 
      />

      <WardTabsSection 
        wards={wards || []}
        admittedPatients={admittedPatients || []}
        isLoadingWards={isLoadingWards}
        isLoadingAdmittedPatients={isLoadingAdmittedPatients}
        refetchWards={refetchWards}
        refetchAdmittedPatients={refetchAdmittedPatients}
        onOpenAddWardForm={handleOpenAddWardForm}
        onOpenAdmissionForm={handleOpenAdmissionForm}
        onOpenDischargeForm={handleOpenDischargeForm}
      />
      
      <WardFormsContainer 
        isAddWardFormOpen={isAddWardFormOpen}
        isAdmissionFormOpen={isAdmissionFormOpen}
        isDischargeFormOpen={isDischargeFormOpen}
        onCloseAddWardForm={() => setIsAddWardFormOpen(false)}
        onCloseAdmissionForm={() => setIsAdmissionFormOpen(false)}
        onCloseDischargeForm={() => setIsDischargeFormOpen(false)}
        wards={wards || []}
        admittedPatients={admittedPatients || []}
        selectedPatient={selectedPatient}
        onCreateWard={handleCreateWard}
        onAdmitPatient={admitPatient}
        onDischargePatient={dischargePatient}
        isCreatingWard={isCreatingWard}
        isAdmittingPatient={isAdmittingPatient}
        isDischargingPatient={isDischargingPatient}
      />
    </div>
  );
};

export default WardsDashboard;
