
import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus, RefreshCw } from 'lucide-react';
import { usePatientPayments } from './hooks'; // Updated import
import PaymentDialog from './PaymentDialog';
import PaymentsList from './PaymentsList';
import { useParams } from 'react-router-dom';
import { Patient } from '@/components/patient/types';

interface PaymentsTabProps {
  patient?: Patient;
}

const PaymentsTab: React.FC<PaymentsTabProps> = ({ patient }) => {
  const { patientId } = useParams<{ patientId: string }>();
  const {
    payments,
    isLoading,
    error,
    refetch,
    isPaymentDialogOpen,
    setIsPaymentDialogOpen,
    createPayment,
    isCreatingPayment,
  } = usePatientPayments(patientId);

  if (error) {
    return (
      <div className="p-4 border border-red-200 bg-red-50 rounded-md text-red-700">
        <p className="font-semibold">Error loading payments</p>
        <p className="text-sm">{(error as Error).message}</p>
        <Button 
          variant="outline" 
          size="sm" 
          className="mt-2"
          onClick={() => refetch()}
        >
          <RefreshCw className="mr-2 h-3 w-3" />
          Retry
        </Button>
      </div>
    );
  }

  const patientName = patient ? `${patient.first_name} ${patient.last_name}` : 'Patient';

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Payment Management</h2>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refetch()}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button 
            size="sm" 
            onClick={() => setIsPaymentDialogOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            New Payment
          </Button>
        </div>
      </div>

      <PaymentsList payments={payments || []} isLoading={isLoading} />

      <PaymentDialog
        isOpen={isPaymentDialogOpen}
        onClose={() => setIsPaymentDialogOpen(false)}
        onSubmit={(values) => createPayment(values as any)}
        isSubmitting={isCreatingPayment}
        patientName={patientName}
      />
    </div>
  );
};

export default PaymentsTab;
