import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { toast } from '@/components/ui/use-toast';

export interface Token {
  id: string;
  admin_id: string | null;
  hospital_id: string | null;
  amount: number;
  valid_from: string;
  valid_to: string;
  created_at: string;
  updated_at: string;
  status: 'active' | 'expired' | 'revoked';
  payment_id?: string;
}

export interface CreateAdminTokenParams {
  amount: number;
  validDays: number;
  phoneNumber: string;
}

export interface CreateHospitalTokenParams {
  hospitalId: string;
  amount: number;
  validDays: number;
  phoneNumber: string;
}

export const useTokens = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isCreatingToken, setIsCreatingToken] = useState(false);
  
  // Check if user is an admin
  const isAdmin = user?.role === 'admin';
  
  // Query tokens
  const { data = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['tokens', user?.hospital_id],
    queryFn: async () => {
      if (!user) {
        return [];
      }
      
      let query = supabase
        .from('tokens')
        .select('*');
        
      // For non-admin users, only show tokens for their hospital
      if (user.hospital_id && !isAdmin) {
        query = query.eq('hospital_id', user.hospital_id);
      } 
      // For admin users, show tokens for their hospital
      else if (isAdmin && user.hospital_id) {
        query = query.eq('hospital_id', user.hospital_id);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });
      
      if (error) throw error;
      
      return data as Token[];
    },
    enabled: !!user,
  });
  
  // Group tokens by status
  const activeTokens = data.filter(token => token.status === 'active');
  const expiredTokens = data.filter(token => token.status === 'expired');
  const revokedTokens = data.filter(token => token.status === 'revoked');
  
  // Create admin token mutation
  const createAdminTokenMutation = useMutation({
    mutationFn: async ({ amount, validDays, phoneNumber }: CreateAdminTokenParams) => {
      setIsCreatingToken(true);
      
      if (!user?.id) {
        throw new Error('User not authenticated');
      }
      
      // First initiate mpesa payment
      const { data: paymentData, error: paymentError } = await supabase.functions.invoke('mpesa-stk-push', {
        body: {
          phoneNumber,
          amount,
          description: `Token for ${validDays} days`,
        }
      });
      
      if (paymentError) throw paymentError;
      
      const { data, error } = await supabase.rpc('create_token', {
        p_admin_id: user.id,
        p_hospital_id: null,
        p_amount: amount,
        p_valid_days: validDays,
      });
      
      if (error) throw error;
      
      return data;
    },
    onSuccess: () => {
      setIsCreatingToken(false);
      queryClient.invalidateQueries({ queryKey: ['tokens'] });
      toast({
        title: 'Token Created',
        description: 'The token has been created successfully. Check your phone for M-Pesa payment request.',
      });
    },
    onError: (error) => {
      setIsCreatingToken(false);
      toast({
        title: 'Error',
        description: `Failed to create token: ${error instanceof Error ? error.message : String(error)}`,
        variant: 'destructive',
      });
    },
  });
  
  // Create hospital token mutation
  const createHospitalTokenMutation = useMutation({
    mutationFn: async ({ hospitalId, amount, validDays, phoneNumber }: CreateHospitalTokenParams) => {
      setIsCreatingToken(true);
      
      // First initiate mpesa payment
      const { data: paymentData, error: paymentError } = await supabase.functions.invoke('mpesa-stk-push', {
        body: {
          phoneNumber,
          amount,
          description: `Hospital token for ${validDays} days`,
        }
      });
      
      if (paymentError) throw paymentError;
      
      const { data, error } = await supabase.rpc('create_token', {
        p_admin_id: null,
        p_hospital_id: hospitalId,
        p_amount: amount,
        p_valid_days: validDays,
      });
      
      if (error) throw error;
      
      return data;
    },
    onSuccess: () => {
      setIsCreatingToken(false);
      queryClient.invalidateQueries({ queryKey: ['tokens'] });
      toast({
        title: 'Token Created',
        description: 'The token has been created successfully. Check your phone for M-Pesa payment request.',
      });
    },
    onError: (error) => {
      setIsCreatingToken(false);
      toast({
        title: 'Error',
        description: `Failed to create token: ${error instanceof Error ? error.message : String(error)}`,
        variant: 'destructive',
      });
    },
  });
  
  // Update token status mutation
  const updateTokenStatusMutation = useMutation({
    mutationFn: async ({ tokenId, status }: { tokenId: string, status: 'active' | 'expired' | 'revoked' }) => {
      const { data, error } = await supabase
        .from('tokens')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', tokenId)
        .select()
        .single();
      
      if (error) throw error;
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tokens'] });
      toast({
        title: 'Token Updated',
        description: 'The token status has been updated.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to update token: ${error instanceof Error ? error.message : String(error)}`,
        variant: 'destructive',
      });
    },
  });
  
  // Expire outdated tokens mutation
  const expireTokensMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc('expire_tokens');
      
      if (error) throw error;
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tokens'] });
      toast({
        title: 'Tokens Updated',
        description: 'Outdated tokens have been expired.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to expire tokens: ${error instanceof Error ? error.message : String(error)}`,
        variant: 'destructive',
      });
    },
  });
  
  // Helper functions for creating tokens
  const createAdminToken = (params: CreateAdminTokenParams) => 
    createAdminTokenMutation.mutate(params);
  
  const createHospitalToken = (params: CreateHospitalTokenParams) => 
    createHospitalTokenMutation.mutate(params);
  
  const updateTokenStatus = ({ tokenId, status }: { tokenId: string, status: 'active' | 'expired' | 'revoked' }) => 
    updateTokenStatusMutation.mutate({ tokenId, status });
  
  const expireTokens = () => expireTokensMutation.mutate();
  
  return {
    tokens: data,
    activeTokens,
    expiredTokens,
    revokedTokens,
    isLoading,
    isError,
    error,
    refetch,
    isCreatingToken,
    isAdmin,
    createAdminToken,
    createHospitalToken,
    updateTokenStatus,
    expireTokens
  };
};
