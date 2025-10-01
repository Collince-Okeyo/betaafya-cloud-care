
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/context/auth';
import { fetchPatientPayments, createPatientPayment, checkPaymentStatus } from '../api/paymentApi';
import { Payment, PaymentFormValues } from '../types';

export const usePatientPayments = (patientId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);

  // Fetch payments for the patient
  const { data: payments, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-payments', patientId],
    queryFn: async () => {
      if (!patientId) {
        console.log('No patient ID provided for payments');
        return [];
      }
      
      return fetchPatientPayments(patientId);
    },
    enabled: !!patientId && !!user?.hospital_id,
  });

  // Create payment mutation
  const createPaymentMutation = useMutation({
    mutationFn: async (paymentData: PaymentFormValues & { phoneNumber: string }) => {
      if (!patientId) throw new Error('No patient ID provided');
      
      return createPatientPayment(patientId, {
        amount: paymentData.amount,
        description: paymentData.description,
        paymentMethod: paymentData.payment_method,
        phoneNumber: paymentData.phoneNumber
      });
    },
    onSuccess: () => {
      toast({
        title: 'Payment created',
        description: 'The payment has been successfully created',
        variant: 'default',
      });
      setIsPaymentDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['patient-payments', patientId] });
    },
    onError: (error) => {
      toast({
        title: 'Error creating payment',
        description: (error as Error).message || 'Failed to create payment',
        variant: 'destructive',
      });
    },
  });

  // Check payment status mutation
  const checkPaymentStatusMutation = useMutation({
    mutationFn: async ({ paymentId, checkoutRequestId }: { paymentId: string; checkoutRequestId: string }) => {
      return checkPaymentStatus(paymentId, checkoutRequestId);
    },
    onSuccess: () => {
      toast({
        title: 'Payment status updated',
        description: 'The payment status has been checked and updated',
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: ['patient-payments', patientId] });
    },
    onError: (error) => {
      toast({
        title: 'Error checking payment status',
        description: (error as Error).message || 'Failed to check payment status',
        variant: 'destructive',
      });
    },
  });

  const createPayment = async (data: PaymentFormValues & { phoneNumber: string }) => {
    createPaymentMutation.mutate(data);
  };

  return {
    payments,
    isLoading,
    error,
    refetch,
    isPaymentDialogOpen,
    setIsPaymentDialogOpen,
    createPayment,
    isCreatingPayment: createPaymentMutation.isPending,
    checkPaymentStatus: checkPaymentStatusMutation.mutate,
    isCheckingPayment: checkPaymentStatusMutation.isPending,
  };
};
