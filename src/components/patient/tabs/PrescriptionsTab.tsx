
import React from 'react';
import { PatientTabProps } from '../types';
import { usePrescriptions } from '../prescription/usePrescriptions';
import PrescriptionsList from '../prescription/PrescriptionsList';
import PrescriptionDialog from '../prescription/PrescriptionDialog';
import { Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const PrescriptionsTab: React.FC<PatientTabProps> = ({ patient }) => {
  const {
    prescriptions,
    isLoading,
    error,
    isDialogOpen,
    setIsDialogOpen,
    addPrescriptionMutation,
    user
  } = usePrescriptions();

  // Check if the current user is a doctor
  const isDoctor = user?.role === 'doctor';

  const handleAddPrescription = () => {
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="mt-2 text-muted-foreground">Loading prescriptions...</p>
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
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Prescriptions</h3>
        {isDoctor && (
          <Button onClick={handleAddPrescription}>
            Add Prescription
          </Button>
        )}
      </div>

      <PrescriptionsList 
        prescriptions={Array.isArray(prescriptions) ? prescriptions : []} 
        onAddPrescription={handleAddPrescription}
        showAddButton={isDoctor}
      />
      
      {isDoctor && (
        <PrescriptionDialog
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onSubmit={addPrescriptionMutation.mutate}
          isPending={addPrescriptionMutation.isPending}
        />
      )}
    </div>
  );
};

export default PrescriptionsTab;
