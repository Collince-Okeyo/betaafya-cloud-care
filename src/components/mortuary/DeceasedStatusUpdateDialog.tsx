
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';

interface DeceasedStatusUpdateDialogProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
  patientName: string;
  currentStatus: string;
  onSubmit: (data: {
    patientId: string;
    status: string;
    releasedTo?: string;
    notes?: string;
  }) => void;
  isSubmitting: boolean;
}

const DeceasedStatusUpdateDialog: React.FC<DeceasedStatusUpdateDialogProps> = ({
  isOpen,
  onClose,
  patientId,
  patientName,
  currentStatus,
  onSubmit,
  isSubmitting,
}) => {
  const [status, setStatus] = useState(currentStatus);
  const [releasedTo, setReleasedTo] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = () => {
    onSubmit({
      patientId,
      status,
      releasedTo: status === 'released' ? releasedTo : undefined,
      notes: notes.trim() || undefined,
    });
  };

  const handleClose = () => {
    setStatus(currentStatus);
    setReleasedTo('');
    setNotes('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Status</DialogTitle>
          <DialogDescription>
            Update the status for {patientName}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in_morgue">In Morgue</SelectItem>
                <SelectItem value="released">Released</SelectItem>
                <SelectItem value="pending_documentation">Pending Documentation</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {status === 'released' && (
            <div>
              <Label htmlFor="releasedTo">Released To</Label>
              <Input
                id="releasedTo"
                value={releasedTo}
                onChange={(e) => setReleasedTo(e.target.value)}
                placeholder="Name of person/organization receiving the body"
              />
            </div>
          )}

          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes about this status change"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !status}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              'Update Status'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeceasedStatusUpdateDialog;
