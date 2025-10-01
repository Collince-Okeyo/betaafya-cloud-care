
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import PaymentForm from './PaymentForm';
import { PaymentFormValues } from './types';

interface PaymentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: PaymentFormValues) => void;
  isSubmitting: boolean;
  patientName: string;
}

const PaymentDialog: React.FC<PaymentDialogProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
  patientName,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Payment</DialogTitle>
          <DialogDescription>
            Initiate a new payment for {patientName}. The patient will receive a mobile prompt to complete the transaction.
          </DialogDescription>
        </DialogHeader>
        <PaymentForm onSubmit={onSubmit} isSubmitting={isSubmitting} />
      </DialogContent>
    </Dialog>
  );
};

export default PaymentDialog;
