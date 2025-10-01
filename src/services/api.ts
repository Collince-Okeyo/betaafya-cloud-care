
import { supabase } from '@/lib/supabase';

export interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  contact_number: string;
  email: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  doctor_name: string;
  appointment_date: string;
  status: string;
  notes: string | null;
}

export interface Prescription {
  id: string;
  patient_id: string;
  doctor_id: string;
  doctor_name: string;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  status: string;
}

// API functions for the native app
export const getPatientAppointments = async (patientId: string) => {
  try {
    const { data, error } = await supabase
      .rpc('get_patient_appointments', { input_patient_id: patientId });
      
    if (error) throw error;
    return data as Appointment[];
  } catch (error) {
    console.error('Error fetching appointments:', error);
    throw error;
  }
};

export const getPatientPrescriptions = async (patientId: string) => {
  try {
    const { data, error } = await supabase
      .rpc('get_patient_prescriptions', { input_patient_id: patientId });
      
    if (error) throw error;
    return data as Prescription[];
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
    throw error;
  }
};

export const getPatientProfile = async (patientId: string) => {
  try {
    const { data, error } = await supabase
      .rpc('get_patient_by_id', { input_patient_id: patientId });
      
    if (error) throw error;
    return data as Patient;
  } catch (error) {
    console.error('Error fetching patient profile:', error);
    throw error;
  }
};
