import { toast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { TokenService } from '@/services/TokenService';

export const loginUser = async (email: string, password: string) => {
  try {
    console.log('Login attempt with:', email);
    const response = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (response.error) {
      console.error('Supabase auth error:', response.error);
      throw response.error;
    }

    console.log('Login successful, user:', response.data.user?.id);
    
    // After successful authentication, check if the user's hospital has a valid token
    if (response.data.user) {
      try {
        // Get user profile to determine if they are hospital staff
        const { data: userData, error: userError } = await supabase
          .rpc('get_user_profile_safely', { user_id: response.data.user.id });
          
        if (userError || !userData) {
          console.error('Error fetching user profile:', userError);
          throw new Error('Failed to fetch user profile');
        }
        
        const isAdmin = userData.role === 'admin';
        const hospitalId = userData.hospital_id;
        
        // Only check tokens for non-admin users with a hospital
        if (!isAdmin && hospitalId) {
          console.log('Checking token validity for hospital:', hospitalId);
          const hasValidToken = await TokenService.hasValidToken();
          
          if (!hasValidToken) {
            console.log('No valid token found for hospital, logging out user');
            // Sign out the user since they don't have a valid token
            await supabase.auth.signOut();
            
            toast({
              title: 'Access Denied',
              description: 'Your hospital does not have a valid subscription token. Please contact your hospital administrator.',
              variant: 'destructive',
              duration: 7000,
            });
            
            throw new Error('Hospital subscription token is invalid or expired');
          }
        }
      } catch (tokenError) {
        console.error('Token validation error:', tokenError);
        // If token validation fails, sign out the user
        await supabase.auth.signOut();
        throw tokenError;
      }
    }
    
    // Success toast
    toast({
      title: "Login successful",
      description: "Welcome to BetaAfya",
    });
    
    return response.data;
  } catch (error: any) {
    console.error('Login error in function:', error);
    let errorMessage = 'Invalid email or password';
    if (error.message) {
      errorMessage = error.message;
    }
    
    toast({
      title: 'Login failed',
      description: errorMessage,
      variant: 'destructive',
    });
    
    throw error;
  }
};

export const logoutUser = async () => {
  try {
    await supabase.auth.signOut();
    toast({
      title: 'Logged out',
      description: 'You have been logged out successfully',
    });
    return true;
  } catch (error) {
    console.error('Logout error:', error);
    toast({
      title: 'Error',
      description: 'Failed to log out',
      variant: 'destructive',
    });
    throw error;
  }
};

export const resetPassword = async (email: string) => {
  try {
    const appUrl = import.meta.env.VITE_APP_URL || window.location.origin;
    console.log('App URL:', appUrl);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${appUrl}/reset-password`,
    });

    if (error) throw error;

    toast({
      title: 'Password reset email sent',
      description: 'Check your email for a password reset link',
    });
    
    return true;
  } catch (error: any) {
    toast({
      title: 'Password reset failed',
      description: error.message || 'Failed to send password reset email',
      variant: 'destructive',
    });
    
    throw error;
  }
};
