
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import DispenseDrugForm from './DispenseDrugForm';

interface DispenseDrugDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  patientId?: string;
  prescriptionId?: string;
  prescription?: {
    medication_name: string;
    dosage: string;
  };
}

const DispenseDrugDialog: React.FC<DispenseDrugDialogProps> = ({
  isOpen,
  onOpenChange,
  patientId,
  prescriptionId,
  prescription
}) => {
  const handleClose = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Dispense Medication</DialogTitle>
          <DialogDescription>
            Record medication dispensation details
          </DialogDescription>
        </DialogHeader>
        <DispenseDrugForm 
          onClose={handleClose} 
          patientId={patientId}
          prescriptionId={prescriptionId}
          prescription={prescription}
        />
      </DialogContent>
    </Dialog>
  );
};

export default DispenseDrugDialog;
