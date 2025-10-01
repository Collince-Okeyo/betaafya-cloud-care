
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { toast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import RecordDeceasedForm from './RecordDeceasedForm';
import { DeceasedFormValues } from './RecordDeceasedForm';

interface RecordDeceasedDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const RecordDeceasedDialog: React.FC<RecordDeceasedDialogProps> = ({
  isOpen,
  onOpenChange,
}) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [patients, setPatients] = useState<Array<{ id: string; name: string }>>([]);
  const [isLoadingPatients, setIsLoadingPatients] = useState(false);
  
  // Fetch patients for the hospital
  useEffect(() => {
    const loadPatients = async () => {
      if (!user?.hospital_id || !isOpen) return;
      
      setIsLoadingPatients(true);
      try {
        const { data, error } = await supabase
          .rpc('get_hospital_patients', { 
            input_hospital_id: user.hospital_id 
          });
        
        if (error) throw error;
        
        const formattedPatients = data.map(patient => ({
          id: patient.id,
          name: `${patient.first_name} ${patient.last_name}`
        }));
        
        setPatients(formattedPatients);
      } catch (error) {
        console.error('Error loading patients:', error);
        toast({
          title: 'Error loading patients',
          description: (error as Error).message || 'Could not load patients list',
          variant: 'destructive',
        });
      } finally {
        setIsLoadingPatients(false);
      }
    };
    
    loadPatients();
  }, [user?.hospital_id, isOpen]);
  
  // Handle recording a deceased patient
  const recordDeceasedMutation = useMutation({
    mutationFn: async (values: DeceasedFormValues) => {
      if (!user?.hospital_id) throw new Error('No hospital ID found');
      
      const { data, error } = await supabase
        .rpc('record_deceased_patient', {
          patient_id: values.patientId,
          hospital_id: user.hospital_id,
          cause_of_death: values.causeOfDeath,
          date_of_death: values.dateOfDeath.toISOString(),
          body_location: values.bodyLocation,
          notes: values.notes || null
        });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Deceased recorded',
        description: 'The patient has been recorded as deceased and transferred to the morgue',
      });
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ['deceased-patients'] });
    },
    onError: (error) => {
      toast({
        title: 'Error recording deceased',
        description: (error as Error).message || 'Failed to record deceased patient',
        variant: 'destructive',
      });
    }
  });
  
  const handleSubmit = (values: DeceasedFormValues) => {
    recordDeceasedMutation.mutate(values);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Record Deceased Patient</DialogTitle>
          <DialogDescription>
            Enter details of the deceased patient to be recorded in the morgue.
          </DialogDescription>
        </DialogHeader>
        
        {isLoadingPatients ? (
          <div className="flex justify-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : (
          <RecordDeceasedForm
            patients={patients}
            onSubmit={handleSubmit}
            isPending={recordDeceasedMutation.isPending}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RecordDeceasedDialog;
