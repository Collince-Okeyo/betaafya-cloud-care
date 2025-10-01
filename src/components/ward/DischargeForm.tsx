
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { AdmittedPatient } from './types';
import { Loader2 } from 'lucide-react';

interface DischargeFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (admissionId: string, dischargeNotes?: string) => void;
  isSubmitting: boolean;
  patients: AdmittedPatient[];
  selectedPatientId?: string;
}

const DischargeForm: React.FC<DischargeFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
  patients,
  selectedPatientId
}) => {
  const [admissionId, setAdmissionId] = useState<string>('');
  const [dischargeNotes, setDischargeNotes] = useState<string>('');
  
  // Set the selected patient when the form opens or when selectedPatientId changes
  useEffect(() => {
    if (isOpen && selectedPatientId && patients.length > 0) {
      setAdmissionId(selectedPatientId);
    } else if (isOpen && patients.length > 0 && !admissionId) {
      setAdmissionId(patients[0].id);
    }
  }, [isOpen, selectedPatientId, patients, admissionId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (admissionId) {
      onSubmit(admissionId, dischargeNotes);
    }
  };
  
  const handleClose = () => {
    // Reset form when closing
    setAdmissionId('');
    setDischargeNotes('');
    onClose();
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Discharge Patient</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="patient">Patient</Label>
            <Select 
              value={admissionId} 
              onValueChange={setAdmissionId}
              disabled={isSubmitting || !!selectedPatientId}
            >
              <SelectTrigger id="patient">
                <SelectValue placeholder="Select patient" />
              </SelectTrigger>
              <SelectContent>
                {patients.map((patient) => (
                  <SelectItem key={patient.id} value={patient.id}>
                    {patient.patient_name} - {patient.ward_name} (Bed {patient.bed_number})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="notes">Discharge Notes</Label>
            <Textarea
              id="notes"
              value={dischargeNotes}
              onChange={(e) => setDischargeNotes(e.target.value)}
              disabled={isSubmitting}
              placeholder="Enter discharge notes, medication instructions, or follow-up details"
              className="h-32"
            />
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={!admissionId || isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirm Discharge
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default DischargeForm;
