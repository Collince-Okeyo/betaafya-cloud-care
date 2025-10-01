import { toast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { UserData } from '../types';

export const createNewUser = async (
  email: string, 
  password: string, 
  firstName: string, 
  lastName: string, 
  role: string, 
  hospitalId?: string
) => {
  try {
    // Validate role to ensure it's a valid enum value
    const validRoles = ['admin', 'doctor', 'nurse', 'receptionist', 'clinician', 'pharmacist', 'lab_technician', 'mortician', 'staff'];
    
    if (!validRoles.includes(role)) {
      throw new Error(`Invalid role: ${role}. Valid roles are: ${validRoles.join(', ')}`);
    }
    
    // Create user in Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
          role: role
        }
      }
    });

    if (error) {
      // Handle specific email already exists error
      if (error.message.includes('already registered') || error.message.includes('already exists')) {
        throw new Error('A user with this email address already exists. Please use a different email.');
      }
      throw error;
    }

    // If hospital ID is provided, update the profile using our security definer function
    if (hospitalId && data.user) {
      const { error: updateError } = await supabase.rpc(
        'update_user_hospital',
        {
          user_id: data.user.id,
          new_hospital_id: hospitalId
        }
      );

      if (updateError) throw updateError;
    }

    // Only show success toast if everything worked
    toast({
      title: 'User created',
      description: `${firstName} ${lastName} has been successfully added`,
    });
    
    return data;
  } catch (error: any) {
    let errorMessage = 'Failed to create user';
    
    // Handle specific error cases
    if (error.message) {
      if (error.message.includes('already registered') || error.message.includes('already exists')) {
        errorMessage = 'A user with this email address already exists. Please use a different email.';
      } else if (error.message.includes('Invalid email')) {
        errorMessage = 'Please enter a valid email address.';
      } else if (error.message.includes('Password')) {
        errorMessage = error.message;
      } else {
        errorMessage = error.message;
      }
    }
    
    toast({
      title: 'User creation failed',
      description: errorMessage,
      variant: 'destructive',
    });
    throw error;
  }
};

export const inviteStaff = async (
  firstName: string, 
  lastName: string, 
  email: string, 
  role: string, 
  hospitalId: string,
  adminId: string
) => {
  try {
    // Validate role to ensure it's a valid enum value
    const validRoles = ['admin', 'doctor', 'nurse', 'receptionist', 'clinical_officer', 'lab_technician', 'mortician', 'pharmacist'];
    
    if (!validRoles.includes(role)) {
      throw new Error(`Invalid role: ${role}. Valid roles are: ${validRoles.join(', ')}`);
    }
    
    const { data, error } = await supabase.functions.invoke('invite-user', {
      body: {
        firstName,
        lastName,
        email,
        role,
        hospitalId,
        adminId
      }
    });

    if (error) throw error;

    toast({
      title: 'Staff member invited',
      description: `${firstName} ${lastName} has been invited to join your hospital`,
    });

    return data;
  } catch (error: any) {
    toast({
      title: 'Failed to invite staff member',
      description: error.message || 'An error occurred',
      variant: 'destructive',
    });
    
    throw error;
  }
};
