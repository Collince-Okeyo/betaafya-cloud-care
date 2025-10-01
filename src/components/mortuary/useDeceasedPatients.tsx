
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { toast } from '@/hooks/use-toast';
import { DeceasedPatient } from './types';

export const useDeceasedPatients = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch deceased patients
  const patientsQuery = useQuery({
    queryKey: ['deceased-patients', user?.hospital_id],
    queryFn: async () => {
      if (!user?.hospital_id) {
        console.log('No hospital ID found');
        return [];
      }
      
      const { data, error } = await supabase
        .from('deceased_patients')
        .select(`
          *,
          patients!inner(first_name, last_name, id_number, gender, date_of_birth)
        `)
        .eq('hospital_id', user.hospital_id)
        .order('created_at', { ascending: false });
        
      if (error) {
        console.error('Error fetching deceased patients:', error);
        throw error;
      }
      
      return (data || []).map(item => ({
        id: item.id,
        hospital_id: item.hospital_id,
        patient_id: item.patient_id,
        patient_name: `${item.patients.first_name} ${item.patients.last_name}`,
        date_of_death: item.date_of_death,
        cause_of_death: item.cause_of_death,
        body_location: item.body_location,
        status: item.status,
        released_to: item.released_to,
        release_date: item.release_date,
        notes: item.notes,
        created_at: item.created_at,
        updated_at: item.updated_at,
        // Additional fields from the join
        patient_id_number: item.patients.id_number,
        patient_gender: item.patients.gender,
        patient_date_of_birth: item.patients.date_of_birth,
        // Placeholder fields for extended functionality
        final_medical_records: null,
        autopsy_report: null,
        dna_collected: false,
        dna_storage_location: null,
        has_deceased_image: false,
        is_record_closed: false,
      })) as DeceasedPatient[];
    },
    enabled: !!user?.hospital_id,
  });

  // Update deceased patient status
  const updateDeceasedStatusMutation = useMutation({
    mutationFn: async (data: {
      patientId: string;
      status: string;
      releasedTo?: string;
      notes?: string;
    }) => {
      const updateData: any = {
        status: data.status,
        updated_at: new Date().toISOString(),
      };

      if (data.status === 'released') {
        updateData.released_to = data.releasedTo;
        updateData.release_date = new Date().toISOString();
      }

      if (data.notes) {
        updateData.notes = data.notes;
      }

      const { error } = await supabase
        .from('deceased_patients')
        .update(updateData)
        .eq('id', data.patientId);

      if (error) {
        console.error('Error updating deceased patient status:', error);
        throw error;
      }

      return data.patientId;
    },
    onSuccess: () => {
      toast({
        title: 'Status updated',
        description: 'The deceased patient status has been updated successfully',
      });
      
      // Invalidate and refetch queries
      queryClient.invalidateQueries({ queryKey: ['deceased-patients'] });
    },
    onError: (error) => {
      toast({
        title: 'Error updating status',
        description: (error as Error).message || 'Failed to update status',
        variant: 'destructive',
      });
    },
  });

  return {
    deceasedPatients: patientsQuery.data,
    isPatientsLoading: patientsQuery.isLoading,
    patientsError: patientsQuery.error,
    refetch: patientsQuery.refetch,
    updateDeceasedStatusMutation,
  };
};
