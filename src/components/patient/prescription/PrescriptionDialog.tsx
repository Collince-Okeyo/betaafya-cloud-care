
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import PrescriptionForm from './PrescriptionForm';
import { PrescriptionFormValues } from './types';

interface PrescriptionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: PrescriptionFormValues) => void;
  isPending: boolean;
}

const PrescriptionDialog: React.FC<PrescriptionDialogProps> = ({
  isOpen,
  onOpenChange,
  onSubmit,
  isPending,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Prescription
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Prescription</DialogTitle>
          <DialogDescription>
            Prescribe medication for this patient.
          </DialogDescription>
        </DialogHeader>
        <PrescriptionForm onSubmit={onSubmit} isPending={isPending} />
      </DialogContent>
    </Dialog>
  );
};

export default PrescriptionDialog;
