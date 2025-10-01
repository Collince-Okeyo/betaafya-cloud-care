
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { Referral } from './useReferrals';

interface ReferralViewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  referral: Referral | null;
}

const ReferralViewDialog: React.FC<ReferralViewDialogProps> = ({
  isOpen,
  onClose,
  referral,
}) => {
  if (!referral) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
      case 'accepted':
        return <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-100">Accepted</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-100 text-red-800 hover:bg-red-100">Rejected</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 hover:bg-blue-100">Completed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'emergency':
        return <Badge className="bg-red-500">Emergency</Badge>;
      case 'urgent':
        return <Badge className="bg-orange-500">Urgent</Badge>;
      case 'routine':
      default:
        return <Badge className="bg-green-500">Routine</Badge>;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Referral Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Patient Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Patient Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Patient Name</label>
                <p className="text-sm">{referral.patient_name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Patient ID</label>
                <p className="text-sm font-mono">{referral.patient_id}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Referral Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Referral Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Referring Doctor</label>
                <p className="text-sm">{referral.referring_doctor}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Target Hospital</label>
                <p className="text-sm">{referral.receiving_hospital}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Specialty Needed</label>
                <p className="text-sm">{referral.specialty_needed}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Referral Type</label>
                <p className="text-sm capitalize">{referral.referral_type}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Status</label>
                <div className="mt-1">{getStatusBadge(referral.status)}</div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Urgency</label>
                <div className="mt-1">{getUrgencyBadge(referral.urgency)}</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Clinical Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Clinical Information</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Referral Reason</label>
                <p className="text-sm mt-1">{referral.referral_reason}</p>
              </div>
              {referral.referral_notes && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Notes</label>
                  <p className="text-sm mt-1">{referral.referral_notes}</p>
                </div>
              )}
              {referral.additional_instructions && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Additional Instructions</label>
                  <p className="text-sm mt-1">{referral.additional_instructions}</p>
                </div>
              )}
              {referral.patient_requirements && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Patient Requirements</label>
                  <p className="text-sm mt-1">{referral.patient_requirements}</p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Shared Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Shared Information</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${referral.shared_medical_history ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span className="text-sm">Medical History</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${referral.shared_prescriptions ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span className="text-sm">Prescriptions</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${referral.shared_diagnostics ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span className="text-sm">Diagnostics</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Timestamps */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Timeline</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Created</label>
                <p className="text-sm">{format(new Date(referral.created_at), 'PPpp')}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Last Updated</label>
                <p className="text-sm">{format(new Date(referral.updated_at), 'PPpp')}</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReferralViewDialog;
