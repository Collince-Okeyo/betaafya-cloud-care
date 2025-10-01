
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { Referral } from './useReferrals';

interface ReferralStatusDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  referral: Referral | null;
  onSubmit: (referralId: string, status: string, notes?: string) => void;
  isSubmitting: boolean;
}

const ReferralStatusDialog: React.FC<ReferralStatusDialogProps> = ({
  isOpen,
  onOpenChange,
  referral,
  onSubmit,
  isSubmitting,
}) => {
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');

  // Reset form when dialog opens/closes or referral changes
  useEffect(() => {
    if (!isOpen || !referral) {
      setStatus('');
      setNotes('');
    }
  }, [isOpen, referral]);

  if (!referral) return null;

  const handleSubmit = () => {
    if (!status) return;
    onSubmit(referral.id, status, notes);
    // Don't reset form here - let the parent component handle dialog close
  };

  const getStatusOptions = () => {
    const currentStatus = referral.status;
    
    switch (currentStatus) {
      case 'pending':
        return [
          { value: 'accepted', label: 'Accept Referral' },
          { value: 'rejected', label: 'Reject Referral' },
        ];
      case 'accepted':
        return [
          { value: 'completed', label: 'Complete Referral' },
          { value: 'rejected', label: 'Reject Referral' },
        ];
      case 'rejected':
        return [
          { value: 'accepted', label: 'Accept Referral' },
        ];
      case 'completed':
        return []; // No status changes allowed for completed referrals
      default:
        return [];
    }
  };

  const statusOptions = getStatusOptions();

  const getStatusDescription = (statusValue: string) => {
    switch (statusValue) {
      case 'accepted':
        return 'The receiving hospital has accepted this referral and will provide the requested care.';
      case 'rejected':
        return 'The receiving hospital cannot accept this referral at this time.';
      case 'completed':
        return 'The referral has been completed and the patient has received the requested care.';
      default:
        return '';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Update Referral Status</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-2">
              Patient: <strong>{referral.patient_name}</strong>
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Current Status: <strong className="capitalize">{referral.status}</strong>
            </p>
          </div>

          {statusOptions.length > 0 ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="status">New Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select new status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {status && (
                  <p className="text-xs text-muted-foreground">
                    {getStatusDescription(status)}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Status Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Add any notes about this status change..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!status || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Status'
                  )}
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted-foreground">
                No status updates available for completed referrals.
              </p>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="mt-4"
              >
                Close
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReferralStatusDialog;
