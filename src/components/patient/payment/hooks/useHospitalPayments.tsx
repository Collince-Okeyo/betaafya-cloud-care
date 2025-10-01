
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/auth';
import { fetchHospitalPayments } from '../api/paymentApi';

export const useHospitalPayments = () => {
  const { user } = useAuth();

  // Fetch all payments for the hospital
  const { data: payments, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-payments'],
    queryFn: async () => {
      if (!user?.hospital_id) {
        console.log('No hospital ID found for user:', user?.id);
        return [];
      }
      
      return fetchHospitalPayments();
    },
    enabled: !!user?.hospital_id,
  });

  return {
    payments,
    isLoading,
    error,
    refetch,
  };
};
