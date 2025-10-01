import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { toast } from '@/hooks/use-toast';
import { 
  Ward, 
  Bed, 
  AdmittedPatient, 
  ProgressNote, 
  TestRequest,
  PatientVitalSigns,
  AdmissionFormValues,
  ProgressNoteFormValues,
  VitalSignsFormValues,
  TestRequestFormValues
} from './types';

export const useWardManagement = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedWard, setSelectedWard] = useState<Ward | null>(null);
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);
  const [selectedAdmission, setSelectedAdmission] = useState<AdmittedPatient | null>(null);
  
  // Fetch wards for the hospital
  const wardsQuery = useQuery({
    queryKey: ['hospital-wards'],
    queryFn: async () => {
      if (!user?.hospital_id) {
        console.log('No hospital ID found');
        return [];
      }
      
      const { data, error } = await supabase
        .rpc('get_hospital_wards', { 
          hospital_uuid: user.hospital_id 
        });
        
      if (error) {
        console.error('Error fetching wards:', error);
        throw error;
      }
      
      return data as Ward[];
    },
    enabled: !!user?.hospital_id,
  });

  // Fetch beds for a specific ward
  const useBeds = (wardId?: string) => useQuery({
    queryKey: ['ward-beds', wardId],
    queryFn: async () => {
      if (!wardId) {
        return [];
      }
      
      const { data, error } = await supabase
        .rpc('get_ward_beds', { 
          ward_uuid: wardId 
        });
        
      if (error) {
        console.error('Error fetching beds:', error);
        throw error;
      }
      
      return data as Bed[];
    },
    enabled: !!wardId,
  });

  // Fetch all admitted patients
  const admittedPatientsQuery = useQuery({
    queryKey: ['admitted-patients'],
    queryFn: async () => {
      if (!user?.hospital_id) {
        console.log('No hospital ID found');
        return [];
      }
      
      const { data, error } = await supabase
        .rpc('get_hospital_admitted_patients', { 
          hospital_uuid: user.hospital_id 
        });
        
      if (error) {
        console.error('Error fetching admitted patients:', error);
        throw error;
      }
      
      return data as AdmittedPatient[];
    },
    enabled: !!user?.hospital_id,
  });

  // Create ward mutation
  const createWardMutation = useMutation({
    mutationFn: async (values: { 
      name: string; 
      capacity: number; 
      wardType: string; 
      description?: string;
    }) => {
      if (!user?.hospital_id) {
        throw new Error('No hospital ID found for your account');
      }

      // First create the ward
      const { data: wardData, error: wardError } = await supabase
        .from('wards')
        .insert({
          hospital_id: user.hospital_id,
          name: values.name,
          capacity: values.capacity,
          ward_type: values.wardType,
          description: values.description || null,
        })
        .select()
        .single();
      
      if (wardError) throw wardError;
      
      // Then create the beds for the ward
      const bedInserts = Array.from({ length: values.capacity }, (_, i) => ({
        ward_id: wardData.id,
        name: `Bed ${i + 1}`,
        status: 'available',
      }));
      
      const { error: bedsError } = await supabase
        .from('ward_beds')
        .insert(bedInserts);
      
      if (bedsError) throw bedsError;
      
      return wardData;
    },
    onSuccess: () => {
      toast({
        title: 'Ward Created',
        description: 'The ward has been successfully created',
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['hospital-wards'] });
    },
    onError: (error) => {
      toast({
        title: 'Error Creating Ward',
        description: (error as Error).message || 'Failed to create ward',
        variant: 'destructive',
      });
    },
  });

  // Fetch admitted patients for a specific ward
  const useWardPatients = (wardId?: string) => useQuery({
    queryKey: ['ward-patients', wardId],
    queryFn: async () => {
      if (!wardId) {
        return [];
      }
      
      const { data, error } = await supabase
        .rpc('get_ward_admitted_patients', { 
          ward_uuid: wardId 
        });
        
      if (error) {
        console.error('Error fetching ward patients:', error);
        throw error;
      }
      
      return data as AdmittedPatient[];
    },
    enabled: !!wardId,
  });

  // Fetch progress notes for a specific admission
  const useProgressNotes = (admissionId?: string) => useQuery({
    queryKey: ['admission-progress-notes', admissionId],
    queryFn: async () => {
      if (!admissionId) {
        return [];
      }
      
      const { data, error } = await supabase
        .rpc('get_admission_progress_notes', { 
          admission_uuid: admissionId 
        });
        
      if (error) {
        console.error('Error fetching progress notes:', error);
        throw error;
      }
      
      return data as ProgressNote[];
    },
    enabled: !!admissionId,
  });

  // Fetch vital signs for a specific admission
  const useVitalSigns = (admissionId?: string) => useQuery({
    queryKey: ['admission-vitals', admissionId],
    queryFn: async () => {
      if (!admissionId) {
        return [];
      }
      
      const { data, error } = await supabase
        .rpc('get_admission_vital_signs', { 
          admission_uuid: admissionId 
        });
        
      if (error) {
        console.error('Error fetching vital signs:', error);
        throw error;
      }
      
      return data as PatientVitalSigns[];
    },
    enabled: !!admissionId,
  });

  // Fetch test requests for a specific admission
  const useTestRequests = (admissionId?: string) => useQuery({
    queryKey: ['admission-test-requests', admissionId],
    queryFn: async () => {
      if (!admissionId) {
        return [];
      }
      
      const { data, error } = await supabase
        .rpc('get_admission_test_requests', { 
          admission_uuid: admissionId 
        });
        
      if (error) {
        console.error('Error fetching test requests:', error);
        throw error;
      }
      
      return data as TestRequest[];
    },
    enabled: !!admissionId,
  });

  // Admit patient mutation
  const admitPatientMutation = useMutation({
    mutationFn: async (values: AdmissionFormValues) => {
      const { data, error } = await supabase
        .rpc('admit_patient', {
          p_patient_id: values.patientId,
          p_ward_id: values.wardId,
          p_bed_id: values.bedId,
          p_admitted_by: values.admittedBy,
          p_admission_date: values.admissionDate,
          p_expected_discharge_date: values.expectedDischargeDate || null,
          p_reason_for_admission: values.reasonForAdmission,
          p_diagnosis: values.diagnosis || null,
          p_initial_notes: values.initialNotes || null
        });
        
      if (error) {
        console.error('Error admitting patient:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Patient admitted',
        description: 'The patient has been successfully admitted',
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['admitted-patients'] });
      queryClient.invalidateQueries({ queryKey: ['ward-patients'] });
      queryClient.invalidateQueries({ queryKey: ['ward-beds'] });
    },
    onError: (error) => {
      toast({
        title: 'Error admitting patient',
        description: (error as Error).message || 'Failed to admit patient',
        variant: 'destructive',
      });
    },
  });

  // Add progress note mutation
  const addProgressNoteMutation = useMutation({
    mutationFn: async (values: ProgressNoteFormValues) => {
      const { data, error } = await supabase
        .rpc('add_progress_note', {
          p_admission_id: values.admissionId,
          p_patient_id: values.patientId,
          p_note_content: values.noteContent,
          p_note_type: values.noteType
        });
        
      if (error) {
        console.error('Error adding progress note:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: (_, variables) => {
      toast({
        title: 'Progress note added',
        description: 'The progress note has been recorded',
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['admission-progress-notes', variables.admissionId] });
    },
    onError: (error) => {
      toast({
        title: 'Error adding note',
        description: (error as Error).message || 'Failed to add progress note',
        variant: 'destructive',
      });
    },
  });

  // Record vital signs mutation
  const recordVitalSignsMutation = useMutation({
    mutationFn: async (values: VitalSignsFormValues) => {
      const { data, error } = await supabase
        .rpc('record_vital_signs', {
          p_admission_id: values.admissionId,
          p_patient_id: values.patientId,
          p_temperature: values.temperature || null,
          p_pulse_rate: values.pulseRate || null,
          p_respiratory_rate: values.respiratoryRate || null,
          p_blood_pressure: values.bloodPressure || null,
          p_oxygen_saturation: values.oxygenSaturation || null,
          p_weight: values.weight || null,
          p_height: values.height || null
        });
        
      if (error) {
        console.error('Error recording vital signs:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: (_, variables) => {
      toast({
        title: 'Vital signs recorded',
        description: 'The patient vital signs have been recorded',
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['admission-vitals', variables.admissionId] });
    },
    onError: (error) => {
      toast({
        title: 'Error recording vitals',
        description: (error as Error).message || 'Failed to record vital signs',
        variant: 'destructive',
      });
    },
  });

  // Request test mutation
  const requestTestMutation = useMutation({
    mutationFn: async (values: TestRequestFormValues) => {
      const { data, error } = await supabase
        .rpc('request_test', {
          p_admission_id: values.admissionId,
          p_patient_id: values.patientId,
          p_test_type: values.testType,
          p_urgency: values.urgency,
          p_request_notes: values.requestNotes || null
        });
        
      if (error) {
        console.error('Error requesting test:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: (_, variables) => {
      toast({
        title: 'Test requested',
        description: 'The test has been successfully requested',
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['admission-test-requests', variables.admissionId] });
    },
    onError: (error) => {
      toast({
        title: 'Error requesting test',
        description: (error as Error).message || 'Failed to request test',
        variant: 'destructive',
      });
    },
  });

  // Discharge patient mutation
  const dischargePatientMutation = useMutation({
    mutationFn: async ({ admissionId, dischargeNotes }: { admissionId: string; dischargeNotes?: string }) => {
      const { data, error } = await supabase
        .rpc('discharge_patient', {
          p_admission_id: admissionId,
          p_discharge_notes: dischargeNotes || null
        });
        
      if (error) {
        console.error('Error discharging patient:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Patient discharged',
        description: 'The patient has been successfully discharged',
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['admitted-patients'] });
      queryClient.invalidateQueries({ queryKey: ['ward-patients'] });
      queryClient.invalidateQueries({ queryKey: ['ward-beds'] });
    },
    onError: (error) => {
      toast({
        title: 'Error discharging patient',
        description: (error as Error).message || 'Failed to discharge patient',
        variant: 'destructive',
      });
    },
  });

  // Transfer patient mutation
  const transferPatientMutation = useMutation({
    mutationFn: async ({ 
      admissionId, 
      newWardId, 
      newBedId,
      transferReason 
    }: { 
      admissionId: string; 
      newWardId: string;
      newBedId: string;
      transferReason: string;
    }) => {
      const { data, error } = await supabase
        .rpc('transfer_patient', {
          p_admission_id: admissionId,
          p_new_ward_id: newWardId,
          p_new_bed_id: newBedId,
          p_transfer_reason: transferReason
        });
        
      if (error) {
        console.error('Error transferring patient:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Patient transferred',
        description: 'The patient has been successfully transferred to the new ward',
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['admitted-patients'] });
      queryClient.invalidateQueries({ queryKey: ['ward-patients'] });
      queryClient.invalidateQueries({ queryKey: ['ward-beds'] });
    },
    onError: (error) => {
      toast({
        title: 'Error transferring patient',
        description: (error as Error).message || 'Failed to transfer patient',
        variant: 'destructive',
      });
    },
  });

  // Update test result mutation
  const updateTestResultMutation = useMutation({
    mutationFn: async ({ 
      testId, 
      results 
    }: { 
      testId: string; 
      results: string;
    }) => {
      const { data, error } = await supabase
        .rpc('update_test_results', {
          p_test_id: testId,
          p_results: results
        });
        
      if (error) {
        console.error('Error updating test results:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Results updated',
        description: 'The test results have been successfully recorded',
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['admission-test-requests'] });
    },
    onError: (error) => {
      toast({
        title: 'Error updating results',
        description: (error as Error).message || 'Failed to update test results',
        variant: 'destructive',
      });
    },
  });

  return {
    // Queries
    wards: wardsQuery.data || [],
    isLoadingWards: wardsQuery.isLoading,
    wardsError: wardsQuery.error,
    
    admittedPatients: admittedPatientsQuery.data || [],
    isLoadingAdmittedPatients: admittedPatientsQuery.isLoading,
    admittedPatientsError: admittedPatientsQuery.error,
    
    // Custom hooks
    useBeds,
    useWardPatients,
    useProgressNotes,
    useVitalSigns,
    useTestRequests,
    
    // Mutations
    createWard: (values: { name: string; capacity: number; wardType: string; description?: string }) => 
      createWardMutation.mutate(values),
    isCreatingWard: createWardMutation.isPending,
    
    admitPatient: (values: AdmissionFormValues) => admitPatientMutation.mutate(values),
    isAdmittingPatient: admitPatientMutation.isPending,
    
    addProgressNote: (values: ProgressNoteFormValues) => addProgressNoteMutation.mutate(values),
    isAddingNote: addProgressNoteMutation.isPending,
    
    recordVitalSigns: (values: VitalSignsFormValues) => recordVitalSignsMutation.mutate(values),
    isRecordingVitals: recordVitalSignsMutation.isPending,
    
    requestTest: (values: TestRequestFormValues) => requestTestMutation.mutate(values),
    isRequestingTest: requestTestMutation.isPending,
    
    dischargePatient: (admissionId: string, dischargeNotes?: string) => 
      dischargePatientMutation.mutate({ admissionId, dischargeNotes }),
    isDischargingPatient: dischargePatientMutation.isPending,
    
    transferPatient: (admissionId: string, newWardId: string, newBedId: string, transferReason: string) =>
      transferPatientMutation.mutate({ admissionId, newWardId, newBedId, transferReason }),
    isTransferringPatient: transferPatientMutation.isPending,
    
    updateTestResult: (testId: string, results: string) =>
      updateTestResultMutation.mutate({ testId, results }),
    isUpdatingTestResult: updateTestResultMutation.isPending,
    
    // State
    selectedWard,
    setSelectedWard,
    selectedBed,
    setSelectedBed,
    selectedAdmission,
    setSelectedAdmission,
    
    // Refresh
    refetchWards: wardsQuery.refetch,
    refetchAdmittedPatients: admittedPatientsQuery.refetch,
  };
};
