
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/auth';
import { supabase } from '@/lib/supabase';
import { toast } from '@/components/ui/use-toast';
import { Patient } from '@/components/patient/types';

// Create a default empty patient object that satisfies the Patient interface
const createEmptyPatient = (): Patient => ({
  id: '',
  hospital_id: '',
  first_name: '',
  last_name: '',
  date_of_birth: null,
  gender: null,
  contact_number: null,
  email: null,
  address: null,
  emergency_contact_name: null,
  emergency_contact_number: null,
  insurance_provider: null,
  insurance_policy_number: null,
  blood_type: null,
  allergies: [],
  created_at: '',
  updated_at: '',
  created_by: '',
  id_number: null,
});

export const usePatientDetail = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  
  // Fetch patient details
  const { data: patient, isLoading, error, refetch } = useQuery({
    queryKey: ['patient', patientId],
    queryFn: async () => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .rpc('get_patient_by_id', { 
          input_patient_id: patientId 
        });
        
      if (error) {
        console.error('Error fetching patient:', error);
        throw error;
      }
      
      if (!data || data.length === 0) {
        throw new Error('Patient not found');
      }
      
      // Ensure allergies is always an array even if null/undefined in the database
      const patientData = data[0] as Patient;
      if (!patientData.allergies) {
        patientData.allergies = [];
      }
      
      return patientData;
    },
    enabled: !!patientId && !!user,
  });

  // Delete patient mutation
  const deletePatientMutation = useMutation({
    mutationFn: async () => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { error } = await supabase
        .from('patients')
        .delete()
        .eq('id', patientId);
        
      if (error) {
        console.error('Error deleting patient:', error);
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: 'Patient deleted',
        description: 'The patient record has been successfully deleted',
      });
      navigate('/dashboard/patients');
    },
    onError: (error) => {
      toast({
        title: 'Error deleting patient',
        description: (error as Error).message || 'Failed to delete patient',
        variant: 'destructive',
      });
    },
  });

  const handleDelete = () => {
    // In a real app, add a confirmation dialog here
    if (window.confirm('Are you sure you want to delete this patient? This action cannot be undone.')) {
      deletePatientMutation.mutate();
    }
  };

  const handleBackToList = () => {
    navigate('/dashboard/patients');
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  return {
    patient: patient || createEmptyPatient(), // Provide a properly typed empty patient object if undefined
    isLoading,
    error,
    refetch,
    isEditing,
    handleDelete,
    handleBackToList,
    handleEditToggle,
    queryClient,
    user,
    patientId
  };
};
