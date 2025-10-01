
import { supabase } from "@/lib/supabase";
import { toast } from "@/hooks/use-toast";

export interface PatientReferral {
  id: string;
  patient_id: string;
  referring_doctor: string;
  referring_hospital_id: string;
  receiving_hospital: string;
  referral_reason: string;
  urgency: string;
  referral_type: string;
  status: string;
  created_at: string;
  updated_at: string;
  specialty_needed: string;
  shared_medical_history: boolean;
  shared_prescriptions: boolean;
  shared_diagnostics: boolean;
  referral_notes?: string;
  additional_instructions?: string;
  patient_requirements?: string;
}

export const fetchPatientReferrals = async (patientId: string): Promise<PatientReferral[]> => {
  try {
    const { data, error } = await supabase
      .from('referrals')
      .select('*')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching patient referrals:', error);
      throw new Error(error.message);
    }
    
    return data || [];
  } catch (error) {
    console.error('Error in fetchPatientReferrals:', error);
    toast({
      title: "Failed to load referrals",
      description: error.message,
      variant: "destructive"
    });
    throw error;
  }
};

export const createPatientReferral = async (referralData: {
  patientId: string;
  referringDoctor: string;
  receivingHospital: string;
  referralReason: string;
  urgency: string;
  referralType: string;
  specialtyNeeded: string;
  sharedMedicalHistory: boolean;
  sharedPrescriptions: boolean;
  sharedDiagnostics: boolean;
  referralNotes?: string;
  additionalInstructions?: string;
  patientRequirements?: string;
}): Promise<PatientReferral> => {
  try {
    // Fix: Using parameter referralData directly
    const { data, error } = await supabase.rpc('create_patient_referral', {
      p_patient_id: referralData.patientId,
      p_referring_doctor: referralData.referringDoctor,
      p_receiving_hospital: referralData.receivingHospital,
      p_referral_reason: referralData.referralReason,
      p_urgency: referralData.urgency,
      p_referral_type: referralData.referralType,
      p_specialty_needed: referralData.specialtyNeeded,
      p_shared_medical_history: referralData.sharedMedicalHistory,
      p_shared_prescriptions: referralData.sharedPrescriptions,
      p_shared_diagnostics: referralData.sharedDiagnostics,
      p_referral_notes: referralData.referralNotes || null,
      p_additional_instructions: referralData.additionalInstructions || null,
      p_patient_requirements: referralData.patientRequirements || null
    });
    
    if (error) {
      console.error('Error creating patient referral:', error);
      throw new Error(error.message);
    }
    
    // Fetch the created referral
    const { data: createdReferral, error: referralError } = await supabase
      .from('referrals')
      .select('*')
      .eq('id', data)
      .single();
      
    if (referralError) {
      console.error('Error fetching created referral:', referralError);
      throw new Error(referralError.message);
    }
    
    return createdReferral;
  } catch (error) {
    console.error('Error in createPatientReferral:', error);
    toast({
      title: "Failed to create referral",
      description: error.message,
      variant: "destructive"
    });
    throw error;
  }
};

export const updateReferralStatus = async (
  referralId: string, 
  newStatus: string, 
  statusNotes?: string
): Promise<PatientReferral> => {
  try {
    const { data, error } = await supabase.rpc('update_referral_status', {
      referral_id: referralId,
      new_status: newStatus,
      status_notes: statusNotes || null
    });
    
    if (error) {
      console.error('Error updating referral status:', error);
      throw new Error(error.message);
    }
    
    // Fetch the updated referral
    const { data: referralData, error: referralError } = await supabase
      .from('referrals')
      .select('*')
      .eq('id', data)
      .single();
      
    if (referralError) {
      console.error('Error fetching updated referral:', referralError);
      throw new Error(referralError.message);
    }
    
    return referralData;
  } catch (error) {
    console.error('Error in updateReferralStatus:', error);
    toast({
      title: "Failed to update referral status",
      description: error.message,
      variant: "destructive"
    });
    throw error;
  }
};

export const fetchHospitalIncomingReferrals = async (hospitalName: string): Promise<PatientReferral[]> => {
  try {
    const { data, error } = await supabase.rpc('get_hospital_incoming_referrals', {
      hospital_name: hospitalName
    });
    
    if (error) {
      console.error('Error fetching hospital incoming referrals:', error);
      throw new Error(error.message);
    }
    
    return data || [];
  } catch (error) {
    console.error('Error in fetchHospitalIncomingReferrals:', error);
    toast({
      title: "Failed to load incoming referrals",
      description: error.message,
      variant: "destructive"
    });
    throw error;
  }
};

export const fetchHospitalOutgoingReferrals = async (hospitalId: string): Promise<PatientReferral[]> => {
  try {
    const { data, error } = await supabase.rpc('get_hospital_outgoing_referrals', {
      hospital_id: hospitalId
    });
    
    if (error) {
      console.error('Error fetching hospital outgoing referrals:', error);
      throw new Error(error.message);
    }
    
    return data || [];
  } catch (error) {
    console.error('Error in fetchHospitalOutgoingReferrals:', error);
    toast({
      title: "Failed to load outgoing referrals",
      description: error.message,
      variant: "destructive"
    });
    throw error;
  }
};
