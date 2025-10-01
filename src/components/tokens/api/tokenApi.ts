
import { supabase } from '@/lib/supabase';
import { Token } from '@/types/token';

// Fetch tokens for current user (either admin or hospital staff)
export const fetchUserTokens = async (): Promise<Token[]> => {
  const { data, error } = await supabase
    .from('tokens')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching tokens:', error);
    throw error;
  }

  return data || [];
};

// Create a new token for an admin
export const createAdminToken = async (
  amount: number, 
  validDays: number = 30,
  paymentId?: string,
  phoneNumber?: string
): Promise<Token> => {
  // First create token record
  const { data: tokenId, error } = await supabase.rpc('create_token', {
    p_admin_id: null, // Will be set to auth.uid() in the function
    p_hospital_id: null,
    p_amount: amount,
    p_valid_days: validDays,
    p_payment_id: paymentId || null
  });

  if (error) {
    console.error('Error creating admin token:', error);
    throw error;
  }

  // If phone number is provided, initiate M-Pesa payment
  if (phoneNumber) {
    const { data: userData } = await supabase.auth.getUser();
    
    try {
      const mpesaResponse = await supabase.functions.invoke('process-mpesa-payment', {
        body: {
          paymentId: tokenId,
          phoneNumber: phoneNumber,
          email: userData.user?.email,
          firstName: userData.user?.user_metadata?.first_name || '',
          lastName: userData.user?.user_metadata?.last_name || ''
        }
      });
      
      if (mpesaResponse.error) {
        throw new Error(`M-Pesa payment failed: ${mpesaResponse.error.message}`);
      }
      
      console.log('M-Pesa payment initiated:', mpesaResponse);
    } catch (mpesaError) {
      console.error('Error initiating M-Pesa payment:', mpesaError);
      // Continue even if M-Pesa fails, as we've already created the token
    }
  }

  // Fetch the newly created token
  const { data: tokenData, error: tokenError } = await supabase
    .from('tokens')
    .select('*')
    .eq('id', tokenId)
    .single();
    
  if (tokenError) throw tokenError;
  
  return tokenData;
};

// Create a new token for a hospital
export const createHospitalToken = async (
  hospitalId: string,
  amount: number, 
  validDays: number = 30,
  paymentId?: string,
  phoneNumber?: string
): Promise<Token> => {
  const { data, error } = await supabase.rpc('create_token', {
    p_admin_id: null,
    p_hospital_id: hospitalId,
    p_amount: amount,
    p_valid_days: validDays,
    p_payment_id: paymentId || null
  });

  if (error) {
    console.error('Error creating hospital token:', error);
    throw error;
  }

  // If phone number is provided, initiate M-Pesa payment
  if (phoneNumber) {
    const { data: userData } = await supabase.auth.getUser();
    
    try {
      const mpesaResponse = await supabase.functions.invoke('process-mpesa-payment', {
        body: {
          paymentId: data,
          phoneNumber: phoneNumber,
          email: userData.user?.email,
          firstName: userData.user?.user_metadata?.first_name || '',
          lastName: userData.user?.user_metadata?.last_name || ''
        }
      });
      
      if (mpesaResponse.error) {
        throw new Error(`M-Pesa payment failed: ${mpesaResponse.error.message}`);
      }
      
      console.log('M-Pesa payment initiated:', mpesaResponse);
    } catch (mpesaError) {
      console.error('Error initiating M-Pesa payment:', mpesaError);
      // Continue even if M-Pesa fails, as we've already created the token
    }
  }

  // Fetch the newly created token
  const { data: tokenData, error: tokenError } = await supabase
    .from('tokens')
    .select('*')
    .eq('id', data)
    .single();
    
  if (tokenError) throw tokenError;
  
  return tokenData;
};

// Update token status (e.g., revoke a token)
export const updateTokenStatus = async (
  tokenId: string,
  status: 'active' | 'revoked'
): Promise<void> => {
  const { error } = await supabase
    .from('tokens')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', tokenId);

  if (error) {
    console.error('Error updating token status:', error);
    throw error;
  }
};

// Force expire all expired tokens
export const forceExpireTokens = async (): Promise<void> => {
  const { error } = await supabase.rpc('expire_tokens');

  if (error) {
    console.error('Error expiring tokens:', error);
    throw error;
  }
};
