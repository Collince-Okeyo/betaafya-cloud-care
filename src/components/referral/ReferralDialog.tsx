
import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import ReferralForm from './ReferralForm';
import { useReferrals } from './useReferrals';

interface ReferralDialogProps {
  patientId?: string;
  patientName?: string;
  isOpen: boolean;
  onClose: () => void;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
  onSubmit?: (data: any) => void;
  isSubmitting?: boolean;
}

const ReferralDialog: React.FC<ReferralDialogProps> = ({
  patientId,
  patientName = "Patient",
  isOpen,
  onClose,
  onOpenChange,
  onSuccess,
  onSubmit,
  isSubmitting = false
}) => {
  const { createReferral, isCreatingReferral } = useReferrals();
  
  const handleFormSubmit = async (data: any) => {
    try {
      if (onSubmit) {
        onSubmit(data);
      } else {
        await createReferral({
          ...data,
          patientId: patientId || data.patientId,
        });
      }
      
      onClose();
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error creating referral:', error);
    }
  };

  // Handle dialog state changes
  const handleOpenChange = (open: boolean) => {
    if (!open) onClose();
    if (onOpenChange) onOpenChange(open);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Create Patient Referral</DialogTitle>
          <DialogDescription>
            Fill out the form below to refer {patientName} to another healthcare facility
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <ReferralForm
            patientId={patientId}
            patientName={patientName}
            onSubmit={handleFormSubmit}
            onCancel={onClose}
            isSubmitting={isSubmitting || isCreatingReferral}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReferralDialog;
