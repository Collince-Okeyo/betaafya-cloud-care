
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { toast } from '@/hooks/use-toast';
import { 
  DeceasedPatient, 
  DeceasedStatistics, 
  StatusUpdateValues,
  AutopsyReportValues,
  FinalMedicalRecordValues,
  DNACollectionValues,
  DeceasedImageValues,
  DNAMatchRequest
} from './types';

export const useMortuaryManagement = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [isViewDetailsDialogOpen, setIsViewDetailsDialogOpen] = useState(false);
  const [isAutopsyDialogOpen, setIsAutopsyDialogOpen] = useState(false);
  const [isMedicalRecordDialogOpen, setIsMedicalRecordDialogOpen] = useState(false);
  const [isDNACollectionDialogOpen, setIsDNACollectionDialogOpen] = useState(false);
  const [isDeceasedImageDialogOpen, setIsDeceasedImageDialogOpen] = useState(false);
  const [isDNAMatchingDialogOpen, setIsDNAMatchingDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<DeceasedPatient | null>(null);
  
  // Fetch deceased patients
  const { data: deceasedPatients, isLoading: isPatientsLoading, error: patientsError, refetch } = useQuery({
    queryKey: ['deceased-patients'],
    queryFn: async () => {
      if (!user?.hospital_id) throw new Error('No hospital ID found');
      
      const { data, error } = await supabase
        .rpc('get_hospital_deceased_patients', { 
          hospital_uuid: user.hospital_id 
        });
      
      if (error) throw error;
      return data as DeceasedPatient[];
    },
    enabled: !!user?.hospital_id,
  });

  // Fetch deceased statistics
  const { data: deceasedStats, isLoading: isStatsLoading, error: statsError } = useQuery({
    queryKey: ['deceased-statistics'],
    queryFn: async () => {
      if (!user?.hospital_id) throw new Error('No hospital ID found');
      
      const { data, error } = await supabase
        .rpc('get_deceased_statistics', { 
          hospital_uuid: user.hospital_id 
        });
      
      if (error) throw error;
      return data[0] as DeceasedStatistics;
    },
    enabled: !!user?.hospital_id,
  });

  // Update deceased status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async (values: StatusUpdateValues) => {
      console.log('Updating status with values:', values);
      
      const { data, error } = await supabase
        .rpc('update_deceased_status', {
          deceased_id: values.deceasedId,
          new_status: values.status,
          released_to: values.releasedTo || null,
          release_notes: values.releaseNotes || null,
          close_record: values.closeRecord || false
        });
        
      if (error) {
        console.error('Error in update_deceased_status:', error);
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Status updated',
        description: 'Deceased patient status has been updated',
      });
      setIsUpdateDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['deceased-patients'] });
      queryClient.invalidateQueries({ queryKey: ['deceased-statistics'] });
    },
    onError: (error) => {
      toast({
        title: 'Error updating status',
        description: (error as Error).message || 'Failed to update status',
        variant: 'destructive',
      });
    },
  });

  // Add autopsy report mutation
  const addAutopsyReportMutation = useMutation({
    mutationFn: async (values: AutopsyReportValues) => {
      const { data, error } = await supabase
        .rpc('add_autopsy_report', {
          deceased_id: values.deceasedId,
          report_content: values.report,
          findings: values.findings,
          performed_by: values.performedBy,
          performed_date: values.performedDate
        });
        
      if (error) {
        console.error('Error in add_autopsy_report:', error);
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Autopsy report added',
        description: 'The autopsy report has been successfully recorded',
      });
      setIsAutopsyDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['deceased-patients'] });
    },
    onError: (error) => {
      toast({
        title: 'Error adding autopsy report',
        description: (error as Error).message || 'Failed to add autopsy report',
        variant: 'destructive',
      });
    },
  });

  // Add final medical record mutation
  const addMedicalRecordMutation = useMutation({
    mutationFn: async (values: FinalMedicalRecordValues) => {
      const { data, error } = await supabase
        .rpc('add_final_medical_record', {
          deceased_id: values.deceasedId,
          record_content: values.records,
          recorded_by: values.recordedBy,
          record_date: values.recordDate
        });
        
      if (error) {
        console.error('Error in add_final_medical_record:', error);
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Medical record added',
        description: 'The final medical record has been saved',
      });
      setIsMedicalRecordDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['deceased-patients'] });
    },
    onError: (error) => {
      toast({
        title: 'Error adding medical record',
        description: (error as Error).message || 'Failed to add medical record',
        variant: 'destructive',
      });
    },
  });

  // Record DNA collection mutation
  const recordDNACollectionMutation = useMutation({
    mutationFn: async (values: DNACollectionValues) => {
      const { data, error } = await supabase
        .rpc('record_dna_collection', {
          deceased_id: values.deceasedId,
          collected_by: values.collectedBy,
          storage_location: values.storageLocation,
          collection_date: values.collectionDate,
          collection_notes: values.notes || null
        });
        
      if (error) {
        console.error('Error in record_dna_collection:', error);
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'DNA collection recorded',
        description: 'The DNA collection has been successfully recorded',
      });
      setIsDNACollectionDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['deceased-patients'] });
    },
    onError: (error) => {
      toast({
        title: 'Error recording DNA collection',
        description: (error as Error).message || 'Failed to record DNA collection',
        variant: 'destructive',
      });
    },
  });

  // Store deceased image mutation
  const storeDeceasedImageMutation = useMutation({
    mutationFn: async (values: DeceasedImageValues) => {
      // First upload image to storage
      const fileName = `deceased_images/${values.deceasedId}_${Date.now()}.${values.image.name.split('.').pop()}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('mortuary')
        .upload(fileName, values.image, {
          cacheControl: '3600',
          upsert: false
        });
        
      if (uploadError) {
        console.error('Error uploading image:', uploadError);
        throw uploadError;
      }
      
      // Then record in database
      const { data, error } = await supabase
        .rpc('record_deceased_image', {
          deceased_id: values.deceasedId,
          image_path: uploadData.path,
          taken_by: values.takenBy,
          notes: values.notes || null
        });
        
      if (error) {
        console.error('Error in record_deceased_image:', error);
        throw error;
      }
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Image stored',
        description: 'The deceased image has been securely stored',
      });
      setIsDeceasedImageDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['deceased-patients'] });
    },
    onError: (error) => {
      toast({
        title: 'Error storing image',
        description: (error as Error).message || 'Failed to store image',
        variant: 'destructive',
      });
    },
  });

  // Submit DNA matching request mutation
  const submitDNAMatchRequestMutation = useMutation({
    mutationFn: async (values: DNAMatchRequest) => {
      const { data, error } = await supabase
        .rpc('submit_dna_match_request', {
          sample_id: values.sampleId,
          family_name: values.familyName,
          contact_info: values.contactInformation,
          relationship: values.relationship,
          sample_date: values.sampleCollectionDate,
          request_notes: values.notes || null
        });
        
      if (error) {
        console.error('Error in submit_dna_match_request:', error);
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Request submitted',
        description: 'The DNA matching request has been submitted for processing',
      });
      setIsDNAMatchingDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: 'Error submitting request',
        description: (error as Error).message || 'Failed to submit DNA matching request',
        variant: 'destructive',
      });
    },
  });

  const handleStatusUpdate = (patient: DeceasedPatient) => {
    setSelectedPatient(patient);
    setIsUpdateDialogOpen(true);
  };
  
  const handleViewDetails = (patient: DeceasedPatient) => {
    setSelectedPatient(patient);
    setIsViewDetailsDialogOpen(true);
  };
  
  const handleAutopsyReport = (deceasedId: string) => {
    setIsAutopsyDialogOpen(true);
  };
  
  const handleFinalMedicalRecord = (deceasedId: string) => {
    setIsMedicalRecordDialogOpen(true);
  };
  
  const handleDNACollection = (deceasedId: string) => {
    setIsDNACollectionDialogOpen(true);
  };
  
  const handleDeceasedImage = (deceasedId: string) => {
    setIsDeceasedImageDialogOpen(true);
  };
  
  const handleDNAMatchingRequest = () => {
    setIsDNAMatchingDialogOpen(true);
  };

  return {
    deceasedPatients,
    deceasedStats,
    isPatientsLoading,
    isStatsLoading,
    patientsError,
    statsError,
    refetch,
    updateStatusMutation,
    addAutopsyReportMutation,
    addMedicalRecordMutation,
    recordDNACollectionMutation,
    storeDeceasedImageMutation,
    submitDNAMatchRequestMutation,
    isUpdateDialogOpen,
    setIsUpdateDialogOpen,
    isViewDetailsDialogOpen,
    setIsViewDetailsDialogOpen,
    isAutopsyDialogOpen,
    setIsAutopsyDialogOpen,
    isMedicalRecordDialogOpen,
    setIsMedicalRecordDialogOpen,
    isDNACollectionDialogOpen,
    setIsDNACollectionDialogOpen,
    isDeceasedImageDialogOpen,
    setIsDeceasedImageDialogOpen,
    isDNAMatchingDialogOpen,
    setIsDNAMatchingDialogOpen,
    selectedPatient,
    setSelectedPatient,
    handleStatusUpdate,
    handleViewDetails,
    handleAutopsyReport,
    handleFinalMedicalRecord,
    handleDNACollection,
    handleDeceasedImage,
    handleDNAMatchingRequest
  };
};
