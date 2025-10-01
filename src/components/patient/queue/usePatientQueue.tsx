
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { toast } from '@/hooks/use-toast';

export type QueuePatient = {
  id: string;
  patient_id: string;
  patient_name: string;
  status: 'waiting' | 'in_progress' | 'completed' | 'cancelled';
  reason: string;
  priority: 'normal' | 'urgent';
  check_in_time: string;
  notes?: string;
};

export type QueueFormValues = {
  patientId: string;
  patientName: string;
  reason: string;
  priority: 'normal' | 'urgent';
  notes?: string;
};

export const usePatientQueue = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  // Fetch queue patients using the secure RPC function
  const { data: queuePatients, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-queue'],
    queryFn: async () => {
      if (!user?.hospital_id) throw new Error('No hospital ID found');
      
      const { data, error } = await supabase
        .rpc('get_hospital_patient_queue', { 
          hospital_uuid: user.hospital_id 
        });
      
      if (error) throw error;
      return data as QueuePatient[];
    },
    enabled: !!user?.hospital_id,
  });

  // Add patient to queue using the secure RPC function
  const addToQueueMutation = useMutation({
    mutationFn: async (values: QueueFormValues) => {
      if (!user?.hospital_id) throw new Error('No hospital ID found');
      
      const { data, error } = await supabase
        .rpc('add_patient_to_queue', {
          patient_id: values.patientId,
          hospital_id: user.hospital_id,
          reason: values.reason,
          priority: values.priority,
          notes: values.notes
        });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Added to queue',
        description: 'Patient has been added to the queue',
      });
      setIsAddDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['patient-queue'] });
    },
    onError: (error) => {
      toast({
        title: 'Error adding to queue',
        description: (error as Error).message || 'Failed to add patient to queue',
        variant: 'destructive',
      });
    },
  });

  // Update queue status using the secure RPC function
  const updateQueueStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string, status: QueuePatient['status'] }) => {
      const { error } = await supabase
        .rpc('update_queue_status', {
          queue_id: id,
          new_status: status
        });
        
      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: 'Queue updated',
        description: 'Patient status has been updated',
      });
      queryClient.invalidateQueries({ queryKey: ['patient-queue'] });
    },
    onError: (error) => {
      toast({
        title: 'Error updating queue',
        description: (error as Error).message || 'Failed to update patient status',
        variant: 'destructive',
      });
    },
  });

  return {
    queuePatients,
    isLoading,
    error,
    refetch,
    addToQueueMutation,
    updateQueueStatusMutation,
    isAddDialogOpen,
    setIsAddDialogOpen
  };
};
