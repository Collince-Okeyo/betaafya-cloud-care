
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { toast } from '@/hooks/use-toast';
import { Diagnostic, DiagnosticFormValues } from './types';

export const useDiagnostics = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: diagnostics, isLoading, error } = useQuery({
    queryKey: ['diagnostics', patientId],
    queryFn: async () => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .rpc('get_patient_diagnostics', { 
          input_patient_id: patientId 
        });
        
      if (error) throw error;
      
      return data as Diagnostic[];
    },
    enabled: !!patientId && !!user,
  });

  const addDiagnosticMutation = useMutation({
    mutationFn: async (values: DiagnosticFormValues) => {
      if (!patientId) throw new Error('No patient ID provided');
      
      // The test_results field is now properly transformed by the zod schema
      // from a comma-separated string to a string array
      const { data, error } = await supabase
        .rpc('add_diagnostic', {
          input_patient_id: patientId,
          input_diagnosis: values.diagnosis,
          input_notes: values.notes || null,
          input_test_results: values.test_results, // This is already a string[] due to zod transformation
        });
        
      if (error) throw error;
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Diagnostic added',
        description: 'The diagnostic has been successfully added',
      });
      setIsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['diagnostics', patientId] });
    },
    onError: (error) => {
      toast({
        title: 'Error adding diagnostic',
        description: (error as Error).message || 'Failed to add diagnostic',
        variant: 'destructive',
      });
    },
  });

  return {
    diagnostics,
    isLoading,
    error,
    isDialogOpen,
    setIsDialogOpen,
    addDiagnosticMutation,
    queryClient,
    patientId,
    user
  };
};
