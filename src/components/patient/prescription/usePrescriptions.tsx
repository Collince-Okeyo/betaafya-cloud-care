
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { toast } from '@/hooks/use-toast';
import { Prescription, PrescriptionFormValues } from './types';

export const usePrescriptions = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: prescriptions, isLoading, error } = useQuery({
    queryKey: ['prescriptions', patientId],
    queryFn: async () => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .rpc('get_patient_prescriptions', { 
          input_patient_id: patientId 
        });
        
      if (error) throw error;
      
      return data as Prescription[];
    },
    enabled: !!patientId && !!user,
  });

  const addPrescriptionMutation = useMutation({
    mutationFn: async (values: PrescriptionFormValues) => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .rpc('add_prescription', {
          input_patient_id: patientId,
          input_medication_name: values.medication_name,
          input_dosage: values.dosage,
          input_frequency: values.frequency,
          input_duration: values.duration || null,
          input_instructions: values.instructions || null
        });
        
      if (error) throw error;
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Prescription added',
        description: 'The prescription has been successfully added',
      });
      setIsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['prescriptions', patientId] });
    },
    onError: (error) => {
      toast({
        title: 'Error adding prescription',
        description: (error as Error).message || 'Failed to add prescription',
        variant: 'destructive',
      });
    },
  });

  return {
    prescriptions,
    isLoading,
    error,
    isDialogOpen,
    setIsDialogOpen,
    addPrescriptionMutation,
    queryClient,
    patientId,
    user
  };
};
