
import { supabase } from '@/lib/supabase';
import { Payment } from '../types';

// Fetch payments for a specific patient
export const fetchPatientPayments = async (patientId: string): Promise<Payment[]> => {
  const { data, error } = await supabase
    .rpc('get_patient_payments', { input_patient_id: patientId });
    
  if (error) {
    console.error('Error fetching payments:', error);
    throw error;
  }
  
  return data || [];
};

// Fetch payments for the hospital
export const fetchHospitalPayments = async (): Promise<Payment[]> => {
  const { data, error } = await supabase
    .rpc('get_hospital_payments');
    
  if (error) {
    console.error('Error fetching hospital payments:', error);
    throw error;
  }
  
  return data || [];
};

// Create a new payment for a patient
export const createPatientPayment = async (
  patientId: string, 
  paymentData: { 
    amount: number; 
    description?: string; 
    paymentMethod: string;
    phoneNumber?: string;
  }
): Promise<Payment> => {
  // Check if phone number is provided for mpesa payments
  if (paymentData.paymentMethod === 'mpesa' && !paymentData.phoneNumber) {
    throw new Error('Phone number is required for M-Pesa payments');
  }

  // Fixed function call structure based on the actual RPC function definition
  const { data, error } = await supabase
    .rpc('create_patient_payment', {
      p_patient_id: patientId,
      p_amount: paymentData.amount,
      p_description: paymentData.description || null,
      p_payment_method: paymentData.paymentMethod
    });
    
  if (error) {
    console.error('Error creating payment:', error);
    throw error;
  }
  
  return data;
};

// Check payment status for M-Pesa payments
export const checkPaymentStatus = async (
  paymentId: string,
  checkoutRequestId: string
): Promise<Payment> => {
  const { data, error } = await supabase
    .rpc('check_mpesa_payment_status', {
      payment_id: paymentId,
      checkout_request_id: checkoutRequestId
    });
    
  if (error) {
    console.error('Error checking payment status:', error);
    throw error;
  }
  
  return data;
};
