
import React, { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Referral, ReferralFormValues } from './useReferrals';
import ReferralForm from './ReferralForm';

interface ReferralEditDialogProps {
  isOpen: boolean;
  onClose: () => void;
  referral: Referral | null;
  onSubmit: (data: ReferralFormValues & { referralId: string }) => void;
  isSubmitting: boolean;
}

const ReferralEditDialog: React.FC<ReferralEditDialogProps> = ({
  isOpen,
  onClose,
  referral,
  onSubmit,
  isSubmitting,
}) => {
  if (!referral) return null;

  const handleSubmit = (data: ReferralFormValues) => {
    onSubmit({
      ...data,
      referralId: referral.id,
    });
  };

  const initialValues: ReferralFormValues = {
    patientId: referral.patient_id,
    referringDoctor: referral.referring_doctor,
    referralReason: referral.referral_reason,
    urgency: referral.urgency,
    referralType: referral.referral_type,
    referralNotes: referral.referral_notes || '',
    specialtyNeeded: referral.specialty_needed,
    preferredHospital: referral.receiving_hospital,
    shareMedicalHistory: referral.shared_medical_history,
    sharePrescriptions: referral.shared_prescriptions,
    shareDiagnostics: referral.shared_diagnostics,
    additionalInstructions: referral.additional_instructions || '',
    patientRequirements: referral.patient_requirements || '',
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Referral - {referral.patient_name}</DialogTitle>
        </DialogHeader>
        
        <ReferralForm
          patientId={referral.patient_id}
          patientName={referral.patient_name}
          onSubmit={handleSubmit}
          onCancel={onClose}
          isSubmitting={isSubmitting}
          initialValues={initialValues}
          isEditing={true}
        />
      </DialogContent>
    </Dialog>
  );
};

export default ReferralEditDialog;
