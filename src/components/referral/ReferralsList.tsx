
import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCw } from 'lucide-react';
import { Referral } from './useReferrals';
import { format } from 'date-fns';
import ReferralActions from './ReferralActions';
import ReferralViewDialog from './ReferralViewDialog';

interface ReferralsListProps {
  referrals: Referral[];
  isLoading: boolean;
  onRefresh: () => void;
  onUpdateStatus?: (referral: Referral) => void;
  onEdit?: (referral: Referral) => void;
  onDelete?: (referralId: string) => void;
  startingNumber?: number;
}

const ReferralsList: React.FC<ReferralsListProps> = ({ 
  referrals, 
  isLoading, 
  onRefresh,
  onUpdateStatus,
  onEdit,
  onDelete,
  startingNumber = 1
}) => {
  const [viewReferral, setViewReferral] = useState<Referral | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  
  // Make sure referrals is always an array
  const safeReferrals = Array.isArray(referrals) ? referrals : [];
  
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

  const handleView = (referral: Referral) => {
    setViewReferral(referral);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (referral: Referral) => {
    if (onEdit) {
      onEdit(referral);
    }
  };

  const handleDelete = (referralId: string) => {
    if (onDelete) {
      onDelete(referralId);
    }
  };

  const handleUpdateStatus = (referral: Referral) => {
    if (onUpdateStatus) {
      onUpdateStatus(referral);
    }
  };
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  
  if (safeReferrals.length === 0) {
    return (
      <div className="text-center p-8 border rounded-md">
        <p className="text-muted-foreground mb-4">No referrals found</p>
        <Button variant="outline" onClick={onRefresh}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>
    );
  }
  
  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">#</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Referring Doctor</TableHead>
              <TableHead>Target Hospital</TableHead>
              <TableHead>Specialty</TableHead>
              <TableHead>Urgency</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {safeReferrals.map((referral, index) => (
              <TableRow key={referral.id}>
                <TableCell className="font-medium">
                  {startingNumber + index}
                </TableCell>
                <TableCell>
                  {format(new Date(referral.created_at), 'MMM dd, yyyy')}
                </TableCell>
                <TableCell>{referral.patient_name}</TableCell>
                <TableCell>{referral.referring_doctor}</TableCell>
                <TableCell>{referral.receiving_hospital}</TableCell>
                <TableCell>{referral.specialty_needed}</TableCell>
                <TableCell>
                  {getUrgencyBadge(referral.urgency)}
                </TableCell>
                <TableCell>
                  {getStatusBadge(referral.status)}
                </TableCell>
                <TableCell className="text-right">
                  <ReferralActions
                    referral={referral}
                    onView={handleView}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onUpdateStatus={handleUpdateStatus}
                    canEdit={referral.status === 'pending'}
                    canDelete={referral.status === 'pending'}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ReferralViewDialog
        isOpen={isViewDialogOpen}
        onClose={() => setIsViewDialogOpen(false)}
        referral={viewReferral}
      />
    </>
  );
};

export default ReferralsList;
