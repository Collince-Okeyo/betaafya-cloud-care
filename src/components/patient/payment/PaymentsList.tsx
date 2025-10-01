
import React, { useEffect } from 'react';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw } from 'lucide-react';
import { Payment } from './types';
import { usePatientPayments } from './hooks';

interface PaymentsListProps {
  payments: Payment[];
  isLoading: boolean;
}

const PaymentsList: React.FC<PaymentsListProps> = ({ payments, isLoading }) => {
  const patientId = payments.length > 0 ? payments[0].patient_id : undefined;
  const { checkPaymentStatus, isCheckingPayment, refetch } = usePatientPayments(patientId);

  useEffect(() => {
    const hasPendingPayments = payments.some(payment => 
      payment.status === 'pending' && payment.payment_method === 'mpesa' && payment.transaction_id
    );

    if (!hasPendingPayments) return;

    const intervalId = setInterval(() => {
      console.log('Auto-refreshing payments list to check for updates');
      refetch();
    }, 30000); // 30 seconds

    return () => clearInterval(intervalId);
  }, [payments, refetch]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'refunded':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleCheckStatus = (payment: Payment) => {
    if (payment.transaction_id && payment.status === 'pending') {
      checkPaymentStatus({
        paymentId: payment.id,
        checkoutRequestId: payment.transaction_id
      });
    }
  };
  
  const handleRefresh = () => {
    refetch();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
        <div className="text-gray-500">Loading payments...</div>
      </div>
    );
  }

  if (payments.length === 0) {
    return (
      <div className="flex justify-center items-center p-8 border rounded-md">
        <div className="text-gray-500">No payment records found.</div>
      </div>
    );
  }

  const formatTransactionId = (id: string | undefined) => {
    if (!id) return 'N/A';
    return id.length > 12 ? `${id.substring(0, 8)}...` : id;
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-end mb-2">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleRefresh}
          className="flex items-center"
        >
          <RefreshCw className="h-3.5 w-3.5 mr-1" />
          Refresh
        </Button>
      </div>
      
      <div className="border rounded-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment Method</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell>
                  {format(new Date(payment.created_at), 'PPP')}
                </TableCell>
                <TableCell>
                  {payment.currency} {payment.amount.toFixed(2)}
                </TableCell>
                <TableCell>
                  {payment.payment_method === 'mpesa' ? 'M-Pesa' : 
                  payment.payment_method === 'card' ? 'Card' : 
                  payment.payment_method || 'N/A'}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={getStatusColor(payment.status)}>
                    {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                  </Badge>
                </TableCell>
                <TableCell>{payment.description || 'N/A'}</TableCell>
                <TableCell>{formatTransactionId(payment.transaction_id)}</TableCell>
                <TableCell>
                  {payment.status === 'pending' && payment.payment_method === 'mpesa' && payment.transaction_id && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleCheckStatus(payment)}
                      disabled={isCheckingPayment}
                      title="For manual refresh only. Status updates automatically."
                    >
                      {isCheckingPayment && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
                      Check Now
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {payments.some(p => p.status === 'pending' && p.payment_method === 'mpesa') && (
        <div className="text-xs text-gray-500 italic">
          Note: Pending M-Pesa payments are automatically updated. The system checks payment status periodically.
        </div>
      )}
    </div>
  );
};

export default PaymentsList;
