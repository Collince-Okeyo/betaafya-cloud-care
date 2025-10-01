import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { toast } from '@/hooks/use-toast';

export interface Referral {
  id: string;
  patient_id: string;
  patient_name: string;
  referring_doctor: string;
  referring_hospital_id: string;
  receiving_hospital: string;
  referral_reason: string;
  urgency: 'routine' | 'urgent' | 'emergency';
  referral_type: 'consultation' | 'treatment' | 'diagnostics' | 'transfer';
  referral_notes: string | null;
  specialty_needed: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  shared_medical_history: boolean;
  shared_prescriptions: boolean;
  shared_diagnostics: boolean;
  additional_instructions: string | null;
  patient_requirements: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReferralFormValues {
  patientId?: string;
  referringDoctor: string;
  referralReason: string;
  urgency: 'routine' | 'urgent' | 'emergency';
  referralType: 'consultation' | 'treatment' | 'diagnostics' | 'transfer';
  referralNotes?: string;
  specialtyNeeded: string;
  preferredHospital: string;
  shareMedicalHistory: boolean;
  sharePrescriptions: boolean;
  shareDiagnostics: boolean;
  additionalInstructions?: string;
  patientRequirements?: string;
}

export const useReferrals = (patientId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isReferralDialogOpen, setIsReferralDialogOpen] = useState(false);
  
  // Fetch referrals for patient
  const patientReferralsQuery = useQuery({
    queryKey: ['patient-referrals', patientId],
    queryFn: async () => {
      if (!patientId) {
        console.log('No patient ID provided for referrals');
        return [];
      }
      
      const { data, error } = await supabase
        .rpc('get_patient_referrals', { 
          input_patient_id: patientId 
        });
        
      if (error) {
        console.error('Error fetching referrals:', error);
        throw error;
      }
      
      return data as Referral[];
    },
    enabled: !!patientId && !!user?.hospital_id,
  });

  // Fetch incoming referrals for hospital
  const incomingReferralsQuery = useQuery({
    queryKey: ['incoming-referrals'],
    queryFn: async () => {
      if (!user?.hospital_id) {
        console.log('No hospital ID found');
        return [];
      }
      
      // Get hospital name first
      const { data: hospitalData, error: hospitalError } = await supabase
        .from('hospitals')
        .select('name')
        .eq('id', user.hospital_id)
        .single();
        
      if (hospitalError) {
        console.error('Error fetching hospital name:', hospitalError);
        throw hospitalError;
      }
      
      const { data, error } = await supabase
        .rpc('get_hospital_incoming_referrals', { 
          hospital_name: hospitalData.name
        });
        
      if (error) {
        console.error('Error fetching incoming referrals:', error);
        throw error;
      }
      
      return data as Referral[];
    },
    enabled: !!user?.hospital_id,
  });

  // Fetch outgoing referrals for hospital
  const outgoingReferralsQuery = useQuery({
    queryKey: ['outgoing-referrals'],
    queryFn: async () => {
      if (!user?.hospital_id) {
        console.log('No hospital ID found');
        return [];
      }
      
      const { data, error } = await supabase
        .rpc('get_hospital_outgoing_referrals', { 
          hospital_id: user.hospital_id 
        });
        
      if (error) {
        console.error('Error fetching outgoing referrals:', error);
        throw error;
      }
      
      return data as Referral[];
    },
    enabled: !!user?.hospital_id,
  });

  // Create referral mutation
  const createReferralMutation = useMutation({
    mutationFn: async (formData: ReferralFormValues) => {
      // Check if patientId is provided either from form data or the hook parameter
      const referralPatientId = formData.patientId || patientId;
      
      if (!referralPatientId) {
        throw new Error('Patient ID is required to create a referral');
      }

      if (!user?.hospital_id) {
        throw new Error('Hospital ID is required to create a referral');
      }

      // Call the function with the correct parameter order
      const { data, error } = await supabase
        .rpc('create_patient_referral', {
          p_patient_id: referralPatientId,
          p_referring_doctor: formData.referringDoctor,
          p_receiving_hospital: formData.preferredHospital,
          p_referral_reason: formData.referralReason,
          p_urgency: formData.urgency,
          p_referral_type: formData.referralType,
          p_referral_notes: formData.referralNotes || null,
          p_specialty_needed: formData.specialtyNeeded || null,
          p_shared_medical_history: formData.shareMedicalHistory,
          p_shared_prescriptions: formData.sharePrescriptions,
          p_shared_diagnostics: formData.shareDiagnostics,
          p_additional_instructions: formData.additionalInstructions || null,
          p_patient_requirements: formData.patientRequirements || null
        });
        
      if (error) {
        console.error('Error creating referral:', error);
        throw error;
      }
      
      // Get patient name for email
      const { data: patientData, error: patientError } = await supabase
        .from('patients')
        .select('first_name, last_name')
        .eq('id', referralPatientId)
        .single();
        
      if (patientError) {
        console.error('Error fetching patient data:', patientError);
      }
      
      // Get hospital names for email
      const { data: referringHospital, error: referringHospitalError } = await supabase
        .from('hospitals')
        .select('name')
        .eq('id', user.hospital_id)
        .single();
        
      if (referringHospitalError) {
        console.error('Error fetching referring hospital:', referringHospitalError);
      }
      
      // Send email notification
      if (patientData && referringHospital) {
        try {
          const { error: emailError } = await supabase.functions.invoke('send-referral-notification', {
            body: {
              referralId: data,
              patientName: `${patientData.first_name} ${patientData.last_name}`,
              referringDoctor: formData.referringDoctor,
              referringHospitalName: referringHospital.name,
              receivingHospitalName: formData.preferredHospital,
              referralReason: formData.referralReason,
              urgency: formData.urgency,
              specialtyNeeded: formData.specialtyNeeded || 'General'
            }
          });
          
          if (emailError) {
            console.error('Error sending referral notification email:', emailError);
            // Don't throw error here - referral was created successfully
          }
        } catch (emailError) {
          console.error('Failed to send referral notification:', emailError);
          // Don't throw error here - referral was created successfully
        }
      }
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Referral created',
        description: 'The patient referral has been successfully created and notifications sent',
      });
      setIsReferralDialogOpen(false);
      
      // Invalidate relevant queries
      const referralPatientId = patientId;
      if (referralPatientId) {
        queryClient.invalidateQueries({ queryKey: ['patient-referrals', referralPatientId] });
      }
      queryClient.invalidateQueries({ queryKey: ['outgoing-referrals'] });
    },
    onError: (error) => {
      toast({
        title: 'Error creating referral',
        description: (error as Error).message || 'Failed to create referral',
        variant: 'destructive',
      });
    },
  });

  // Update referral mutation
  const updateReferralMutation = useMutation({
    mutationFn: async (formData: ReferralFormValues & { referralId: string }) => {
      const { referralId, ...updateData } = formData;
      
      if (!user?.hospital_id) {
        throw new Error('Hospital ID is required to update a referral');
      }

      const { data, error } = await supabase
        .rpc('update_referral', {
          p_referral_id: referralId,
          p_referring_doctor: updateData.referringDoctor,
          p_receiving_hospital: updateData.preferredHospital,
          p_referral_reason: updateData.referralReason,
          p_urgency: updateData.urgency,
          p_referral_type: updateData.referralType,
          p_referral_notes: updateData.referralNotes || null,
          p_specialty_needed: updateData.specialtyNeeded,
          p_shared_medical_history: updateData.shareMedicalHistory,
          p_shared_prescriptions: updateData.sharePrescriptions,
          p_shared_diagnostics: updateData.shareDiagnostics,
          p_additional_instructions: updateData.additionalInstructions || null,
          p_patient_requirements: updateData.patientRequirements || null
        });
        
      if (error) {
        console.error('Error updating referral:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Referral updated',
        description: 'The patient referral has been successfully updated',
      });
      
      // Invalidate relevant queries
      if (patientId) {
        queryClient.invalidateQueries({ queryKey: ['patient-referrals', patientId] });
      }
      queryClient.invalidateQueries({ queryKey: ['incoming-referrals'] });
      queryClient.invalidateQueries({ queryKey: ['outgoing-referrals'] });
    },
    onError: (error) => {
      toast({
        title: 'Error updating referral',
        description: (error as Error).message || 'Failed to update referral',
        variant: 'destructive',
      });
    },
  });

  // Delete referral mutation
  const deleteReferralMutation = useMutation({
    mutationFn: async (referralId: string) => {
      const { error } = await supabase
        .from('referrals')
        .delete()
        .eq('id', referralId);
        
      if (error) {
        console.error('Error deleting referral:', error);
        throw error;
      }
      
      return referralId;
    },
    onSuccess: () => {
      toast({
        title: 'Referral deleted',
        description: 'The patient referral has been successfully deleted',
      });
      
      // Invalidate relevant queries
      if (patientId) {
        queryClient.invalidateQueries({ queryKey: ['patient-referrals', patientId] });
      }
      queryClient.invalidateQueries({ queryKey: ['incoming-referrals'] });
      queryClient.invalidateQueries({ queryKey: ['outgoing-referrals'] });
    },
    onError: (error) => {
      toast({
        title: 'Error deleting referral',
        description: (error as Error).message || 'Failed to delete referral',
        variant: 'destructive',
      });
    },
  });

  // Update referral status mutation
  const updateReferralStatusMutation = useMutation({
    mutationFn: async ({ referralId, status, notes }: { referralId: string; status: string; notes?: string }) => {
      const { data, error } = await supabase
        .rpc('update_referral_status', {
          referral_id: referralId,
          new_status: status,
          status_notes: notes || null
        });
        
      if (error) {
        console.error('Error updating referral status:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Status updated',
        description: 'The referral status has been updated',
      });
      
      // Invalidate relevant queries
      if (patientId) {
        queryClient.invalidateQueries({ queryKey: ['patient-referrals', patientId] });
      }
      queryClient.invalidateQueries({ queryKey: ['incoming-referrals'] });
      queryClient.invalidateQueries({ queryKey: ['outgoing-referrals'] });
    },
    onError: (error) => {
      toast({
        title: 'Error updating status',
        description: (error as Error).message || 'Failed to update referral status',
        variant: 'destructive',
      });
    },
  });

  const createReferral = (values: ReferralFormValues) => {
    // Check if patientId is provided either in the values or as a parameter
    const referralPatientId = values.patientId || patientId;
    
    if (!referralPatientId) {
      toast({
        title: 'Error',
        description: 'Please select a patient to create a referral',
        variant: 'destructive',
      });
      return;
    }
    
    createReferralMutation.mutate({
      ...values,
      patientId: referralPatientId,
    });
  };

  const updateReferral = (values: ReferralFormValues & { referralId: string }) => {
    updateReferralMutation.mutate(values);
  };

  const deleteReferral = (referralId: string) => {
    deleteReferralMutation.mutate(referralId);
  };

  const updateReferralStatus = (referralId: string, status: string, notes?: string) => {
    updateReferralStatusMutation.mutate({ referralId, status, notes });
  };

  return {
    // Patient-specific referrals
    patientReferrals: patientReferralsQuery.data || [],
    isLoadingPatientReferrals: patientReferralsQuery.isLoading,
    patientReferralsError: patientReferralsQuery.error,
    refetchPatientReferrals: patientReferralsQuery.refetch,
    
    // Hospital-level referrals
    incomingReferrals: incomingReferralsQuery.data || [],
    isLoadingIncomingReferrals: incomingReferralsQuery.isLoading,
    incomingReferralsError: incomingReferralsQuery.error,
    refetchIncomingReferrals: incomingReferralsQuery.refetch,
    
    outgoingReferrals: outgoingReferralsQuery.data || [],
    isLoadingOutgoingReferrals: outgoingReferralsQuery.isLoading,
    outgoingReferralsError: outgoingReferralsQuery.error,
    refetchOutgoingReferrals: outgoingReferralsQuery.refetch,
    
    // Mutations
    createReferral,
    isCreatingReferral: createReferralMutation.isPending,
    updateReferral,
    isUpdatingReferral: updateReferralMutation.isPending,
    deleteReferral,
    isDeletingReferral: deleteReferralMutation.isPending,
    updateReferralStatus,
    isUpdatingStatus: updateReferralStatusMutation.isPending,
    
    // UI state
    isReferralDialogOpen,
    setIsReferralDialogOpen,
  };
};
