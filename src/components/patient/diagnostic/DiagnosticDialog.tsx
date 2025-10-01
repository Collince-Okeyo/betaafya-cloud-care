
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import DiagnosticForm from './DiagnosticForm';
import { DiagnosticFormValues } from './types';

interface DiagnosticDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: DiagnosticFormValues) => void;
  isPending: boolean;
}

const DiagnosticDialog: React.FC<DiagnosticDialogProps> = ({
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
          Add Diagnostic
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Diagnostic</DialogTitle>
          <DialogDescription>
            Add a new diagnostic record for this patient.
          </DialogDescription>
        </DialogHeader>
        <DiagnosticForm onSubmit={onSubmit} isPending={isPending} />
      </DialogContent>
    </Dialog>
  );
};

export default DiagnosticDialog;
