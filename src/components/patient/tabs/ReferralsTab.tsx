import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, RefreshCw } from 'lucide-react';
import { Patient } from '@/components/patient/types';
import { useParams } from 'react-router-dom';
import { useReferrals, Referral, ReferralFormValues } from '@/components/referral/useReferrals';
import ReferralsList from '@/components/referral/ReferralsList';
import ReferralDialog from '@/components/referral/ReferralDialog';
import ReferralStatusDialog from '@/components/referral/ReferralStatusDialog';
import ReferralEditDialog from '@/components/referral/ReferralEditDialog';

interface ReferralsTabProps {
  patient?: Patient;
}

const ReferralsTab: React.FC<ReferralsTabProps> = ({ patient }) => {
  const { patientId } = useParams<{ patientId: string }>();
  const [selectedReferral, setSelectedReferral] = useState<Referral | null>(null);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  const {
    patientReferrals,
    isLoadingPatientReferrals,
    patientReferralsError,
    refetchPatientReferrals,
    createReferral,
    isCreatingReferral,
    updateReferral,
    isUpdatingReferral,
    deleteReferral,
    isDeletingReferral,
    updateReferralStatus,
    isUpdatingStatus,
    isReferralDialogOpen,
    setIsReferralDialogOpen,
  } = useReferrals(patientId);

  const handleUpdateStatus = (referral: Referral) => {
    setSelectedReferral(referral);
    setIsStatusDialogOpen(true);
  };

  const handleEditReferral = (referral: Referral) => {
    setSelectedReferral(referral);
    setIsEditDialogOpen(true);
  };

  const handleDeleteReferral = (referralId: string) => {
    deleteReferral(referralId);
  };

  const handleStatusSubmit = async (referralId: string, status: string, notes?: string) => {
    try {
      await updateReferralStatus(referralId, status, notes);
      setIsStatusDialogOpen(false);
      setSelectedReferral(null);
      // Refresh the referrals list
      refetchPatientReferrals();
    } catch (error) {
      console.error('Error updating referral status:', error);
      // Keep dialog open on error so user can retry
    }
  };

  const handleEditSubmit = (data: ReferralFormValues & { referralId: string }) => {
    updateReferral(data);
    setIsEditDialogOpen(false);
    setSelectedReferral(null);
  };

  if (patientReferralsError) {
    return (
      <div className="p-4 border border-red-200 bg-red-50 rounded-md text-red-700">
        <p className="font-semibold">Error loading referrals</p>
        <p className="text-sm">{(patientReferralsError as Error).message}</p>
        <Button 
          variant="outline" 
          size="sm" 
          className="mt-2"
          onClick={() => refetchPatientReferrals()}
        >
          <RefreshCw className="mr-2 h-3 w-3" />
          Retry
        </Button>
      </div>
    );
  }

  const patientName = patient ? `${patient.first_name} ${patient.last_name}` : 'Patient';

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Patient Referrals</h2>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refetchPatientReferrals()}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button 
            size="sm" 
            onClick={() => setIsReferralDialogOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            New Referral
          </Button>
        </div>
      </div>

      <ReferralsList 
        referrals={Array.isArray(patientReferrals) ? patientReferrals : []} 
        isLoading={isLoadingPatientReferrals}
        onRefresh={refetchPatientReferrals}
        onUpdateStatus={handleUpdateStatus}
        onEdit={handleEditReferral}
        onDelete={handleDeleteReferral}
      />

      <ReferralDialog
        isOpen={isReferralDialogOpen}
        onClose={() => setIsReferralDialogOpen(false)}
        patientId={patientId || ''}
        patientName={patientName}
        onSubmit={createReferral}
        isSubmitting={isCreatingReferral}
      />

      <ReferralEditDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        referral={selectedReferral}
        onSubmit={handleEditSubmit}
        isSubmitting={isUpdatingReferral}
      />

      <ReferralStatusDialog
        isOpen={isStatusDialogOpen}
        onOpenChange={setIsStatusDialogOpen}
        referral={selectedReferral}
        onSubmit={handleStatusSubmit}
        isSubmitting={isUpdatingStatus}
      />
    </div>
  );
};

export default ReferralsTab;
