
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { MoreHorizontal, Edit, Trash2, Eye, CheckCircle } from 'lucide-react';
import { Referral } from './useReferrals';

interface ReferralActionsProps {
  referral: Referral;
  onEdit?: (referral: Referral) => void;
  onDelete?: (referralId: string) => void;
  onView?: (referral: Referral) => void;
  onUpdateStatus?: (referral: Referral) => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

const ReferralActions: React.FC<ReferralActionsProps> = ({
  referral,
  onEdit,
  onDelete,
  onView,
  onUpdateStatus,
  canEdit = true,
  canDelete = true,
}) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleDelete = () => {
    if (onDelete) {
      onDelete(referral.id);
    }
    setShowDeleteDialog(false);
  };

  const canUpdateStatus = referral.status !== 'completed';

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {onView && (
            <DropdownMenuItem onClick={() => onView(referral)}>
              <Eye className="mr-2 h-4 w-4" />
              View Details
            </DropdownMenuItem>
          )}
          {canEdit && onEdit && referral.status === 'pending' && (
            <DropdownMenuItem onClick={() => onEdit(referral)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Referral
            </DropdownMenuItem>
          )}
          {canUpdateStatus && onUpdateStatus && (
            <DropdownMenuItem onClick={() => onUpdateStatus(referral)}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Update Status
            </DropdownMenuItem>
          )}
          {canDelete && onDelete && referral.status === 'pending' && (
            <DropdownMenuItem 
              onClick={() => setShowDeleteDialog(true)}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Referral
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the referral
              for patient {referral.patient_name}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ReferralActions;
