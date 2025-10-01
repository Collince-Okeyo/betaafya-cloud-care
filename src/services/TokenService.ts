import { supabase } from '@/lib/supabase';
import { Token, TokenCreationParams, TokenStatus } from '@/types/token';
import { toast } from '@/hooks/use-toast';

export class TokenService {
  /**
   * Fetch tokens for the current user, either as an admin or for their hospital
   */
  static async getTokens(): Promise<Token[]> {
    try {
      const { data, error } = await supabase
        .from('tokens')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error fetching tokens:', error);
      toast({
        title: 'Failed to fetch tokens',
        description: error.message || 'Please try again later',
        variant: 'destructive',
      });
      return [];
    }
  }

  /**
   * Create a new token
   */
  static async createToken(params: TokenCreationParams): Promise<Token | null> {
    try {
      // Call the create_token function
      const { data, error } = await supabase
        .rpc('create_token', {
          p_admin_id: params.adminId || null,
          p_hospital_id: params.hospitalId || null,
          p_amount: params.amount,
          p_valid_days: params.validDays || 30,
          p_payment_id: params.paymentId || null,
        });

      if (error) throw error;
      
      // If successful, fetch the created token
      if (data) {
        const { data: tokenData, error: tokenError } = await supabase
          .from('tokens')
          .select('*')
          .eq('id', data)
          .single();
          
        if (tokenError) throw tokenError;
        
        toast({
          title: 'Token created successfully',
          description: `A new token for ${params.amount} credits has been created.`,
        });
        
        return tokenData;
      }
      return null;
    } catch (error: any) {
      console.error('Error creating token:', error);
      toast({
        title: 'Failed to create token',
        description: error.message || 'Please try again later',
        variant: 'destructive',
      });
      return null;
    }
  }

  /**
   * Update token status
   */
  static async updateTokenStatus(tokenId: string, status: TokenStatus): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('tokens')
        .update({ 
          status, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', tokenId);

      if (error) throw error;
      
      toast({
        title: 'Token status updated',
        description: `Token status has been updated to ${status}.`,
      });
      
      return true;
    } catch (error: any) {
      console.error('Error updating token status:', error);
      toast({
        title: 'Failed to update token status',
        description: error.message || 'Please try again later',
        variant: 'destructive',
      });
      return false;
    }
  }

  /**
   * Check and update expired tokens
   * This method can be called when admins log in or manually
   */
  static async checkAndUpdateExpiredTokens(): Promise<{ expiredCount: number; success: boolean }> {
    try {
      console.log('Checking for expired tokens...');
      
      const { data, error } = await supabase.functions.invoke('expire-tokens');
      
      if (error) {
        console.error('Error calling expire-tokens function:', error);
        throw error;
      }
      
      if (data?.success) {
        const expiredCount = data.expiredCount || 0;
        console.log(`Successfully processed ${expiredCount} expired tokens`);
        
        if (expiredCount > 0) {
          toast({
            title: 'Tokens Updated',
            description: `${expiredCount} expired token(s) have been updated.`,
          });
        }
        
        return { expiredCount, success: true };
      } else {
        throw new Error(data?.message || 'Failed to process expired tokens');
      }
    } catch (error: any) {
      console.error('Error checking expired tokens:', error);
      toast({
        title: 'Token Update Failed',
        description: 'Failed to check and update expired tokens.',
        variant: 'destructive',
      });
      return { expiredCount: 0, success: false };
    }
  }

  /**
   * Check if the user has a valid token
   */
  static async hasValidToken(): Promise<boolean> {
    try {
      // First get the user's hospital or admin id
      const { data: profileData, error: profileError } = await supabase.auth.getUser();
      
      if (profileError || !profileData.user) throw profileError || new Error('User not found');
      
      const userId = profileData.user.id;
      
      // Get the user's profile to determine if they are an admin or hospital user
      const { data: userData, error: userError } = await supabase
        .rpc('get_user_profile_safely', { user_id: userId });
        
      if (userError || !userData) throw userError || new Error('User profile not found');
      
      const isAdmin = userData.role === 'admin';
      const hospitalId = userData.hospital_id;
      console.log('User Data:',userData);
      console.log('Is Admin:',isAdmin);
      console.log('Hospital ID:',hospitalId);
      // If admin, check for admin tokens
      if (isAdmin) {
        const { data: adminTokens, error: adminTokenError } = await supabase
          .from('tokens')
          .select('*')
          .eq('admin_id', userId)
          .eq('status', 'active')
          .gt('valid_to', new Date().toISOString())
          .order('valid_to', { ascending: false })
          .limit(1);
          
        if (adminTokenError) throw adminTokenError;
        
        // Admin has valid token
        if (adminTokens && adminTokens.length > 0) {
          return true;
        }
      }
      
      // If hospital is set, check for hospital tokens
      if (hospitalId) {
        const { data: hospitalTokens, error: hospitalTokenError } = await supabase
          .from('tokens')
          .select('*')
          .eq('hospital_id', hospitalId)
          .eq('status', 'active')
          .gt('valid_to', new Date().toISOString())
          .order('valid_to', { ascending: false })
          .limit(1);
          
        if (hospitalTokenError) throw hospitalTokenError;
        
        // Hospital has valid token
        if (hospitalTokens && hospitalTokens.length > 0) {
          return true;
        }
      }
      
      // No valid tokens found
      return false;
    } catch (error) {
      console.error('Error checking token validity:', error);
      return false;
    }
  }
  
  /**
   * Get the latest token for a user
   */
  static async getLatestToken(): Promise<Token | null> {
    try {
      // First get the user's hospital or admin id
      const { data: profileData, error: profileError } = await supabase.auth.getUser();
      
      if (profileError || !profileData.user) throw profileError || new Error('User not found');
      
      const userId = profileData.user.id;
      
      // Get the user's profile to determine if they are an admin or hospital user
      const { data: userData, error: userError } = await supabase
        .rpc('get_user_profile_safely', { user_id: userId });
        
      if (userError || !userData) throw userError || new Error('User profile not found');
      
      const isAdmin = userData.role === 'admin';
      const hospitalId = userData.hospital_id;
      
      // If admin, check for admin tokens
      if (isAdmin) {
        const { data: adminTokens, error: adminTokenError } = await supabase
          .from('tokens')
          .select('*')
          .eq('admin_id', userId)
          .order('valid_to', { ascending: false })
          .limit(1);
          
        if (adminTokenError) throw adminTokenError;
        
        // Admin has token
        if (adminTokens && adminTokens.length > 0) {
          return adminTokens[0];
        }
      }
      
      // If hospital is set, check for hospital tokens
      if (hospitalId) {
        const { data: hospitalTokens, error: hospitalTokenError } = await supabase
          .from('tokens')
          .select('*')
          .eq('hospital_id', hospitalId)
          .order('valid_to', { ascending: false })
          .limit(1);
          
        if (hospitalTokenError) throw hospitalTokenError;
        
        // Hospital has token
        if (hospitalTokens && hospitalTokens.length > 0) {
          return hospitalTokens[0];
        }
      }
      
      // No tokens found
      return null;
    } catch (error) {
      console.error('Error fetching latest token:', error);
      return null;
    }
  }

  /**
   * Get tokens that are expiring soon (within specified days)
   */
  static async getExpiringSoonTokens(days: number = 7): Promise<Token[]> {
    try {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + days);
      
      const { data, error } = await supabase
        .from('tokens')
        .select('*')
        .eq('status', 'active')
        .lte('valid_to', futureDate.toISOString())
        .gt('valid_to', new Date().toISOString())
        .order('valid_to', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error fetching expiring tokens:', error);
      return [];
    }
  }

  /**
   * Get expired tokens that haven't been marked as expired yet
   */
  static async getOverdueTokens(): Promise<Token[]> {
    try {
      const { data, error } = await supabase
        .from('tokens')
        .select('*')
        .eq('status', 'active')
        .lte('valid_to', new Date().toISOString())
        .order('valid_to', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error: any) {
      console.error('Error fetching overdue tokens:', error);
      return [];
    }
  }
}
