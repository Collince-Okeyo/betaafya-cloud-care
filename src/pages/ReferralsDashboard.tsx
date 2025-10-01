
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useReferrals, Referral, ReferralFormValues } from '@/components/referral/useReferrals';
import ReferralsList from '@/components/referral/ReferralsList';
import { ArrowLeft, Plus, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import ReferralDialog from '@/components/referral/ReferralDialog';
import ReferralEditDialog from '@/components/referral/ReferralEditDialog';

const ReferralsDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { 
    outgoingReferrals,
    isLoadingOutgoingReferrals,
    refetchOutgoingReferrals,
    incomingReferrals,
    isLoadingIncomingReferrals,
    refetchIncomingReferrals,
    isReferralDialogOpen,
    setIsReferralDialogOpen,
    createReferral,
    isCreatingReferral,
    updateReferral,
    isUpdatingReferral,
    deleteReferral,
    isDeletingReferral
  } = useReferrals();
  
  const [activeTab, setActiveTab] = useState('all');
  const [selectedReferral, setSelectedReferral] = useState<Referral | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  const handleBack = () => {
    navigate('/dashboard');
  };
  
  const handleOpenReferralDialog = () => {
    setIsReferralDialogOpen(true);
  };
  
  const handleCloseReferralDialog = () => {
    setIsReferralDialogOpen(false);
  };

  const handleCreateReferral = (data: ReferralFormValues) => {
    createReferral(data);
    handleRefresh();
  };

  const handleEditReferral = (referral: Referral) => {
    setSelectedReferral(referral);
    setIsEditDialogOpen(true);
  };

  const handleDeleteReferral = (referralId: string) => {
    deleteReferral(referralId);
  };

  const handleEditSubmit = (data: ReferralFormValues & { referralId: string }) => {
    updateReferral(data);
    setIsEditDialogOpen(false);
  };
  
  // Ensure both arrays are actually arrays before combining
  const outgoingRef = Array.isArray(outgoingReferrals) ? outgoingReferrals : [];
  const incomingRef = Array.isArray(incomingReferrals) ? incomingReferrals : [];
  
  // Combine both incoming and outgoing referrals for the "all" tab
  const allReferrals = [...outgoingRef, ...incomingRef];
  
  const filteredReferrals = activeTab === 'all' 
    ? allReferrals
    : activeTab === 'incoming'
      ? incomingRef
      : activeTab === 'outgoing'
        ? outgoingRef
        : activeTab === 'pending'
          ? allReferrals.filter(r => r.status === 'pending')
          : activeTab === 'urgent'
            ? allReferrals.filter(r => r.urgency === 'urgent' || r.urgency === 'emergency')
            : activeTab === 'completed'
              ? allReferrals.filter(r => r.status === 'completed')
              : allReferrals;
  
  const isLoading = isLoadingOutgoingReferrals || isLoadingIncomingReferrals;
  
  const handleRefresh = () => {
    refetchOutgoingReferrals();
    refetchIncomingReferrals();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <Button variant="outline" size="icon" onClick={handleBack} className="mr-4">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Referrals</h1>
            <p className="text-muted-foreground mt-1">
              Manage patient referrals to and from other healthcare facilities
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh} className="flex items-center gap-1">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button onClick={handleOpenReferralDialog} className="flex items-center gap-1">
            <Plus className="h-4 w-4" />
            New Referral
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-lg">Total Referrals</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{allReferrals.length}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-lg">Pending Referrals</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {allReferrals.filter(r => r.status === 'pending').length}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-lg">Urgent Referrals</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {allReferrals.filter(r => r.urgency === 'urgent' || r.urgency === 'emergency').length}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Referrals</TabsTrigger>
          <TabsTrigger value="incoming">Incoming</TabsTrigger>
          <TabsTrigger value="outgoing">Outgoing</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="urgent">Urgent</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="pt-4">
          <Card>
            <CardContent className="pt-6">
              <ReferralsList
                referrals={filteredReferrals}
                isLoading={isLoading}
                onRefresh={handleRefresh}
                onEdit={handleEditReferral}
                onDelete={handleDeleteReferral}
                startingNumber={1}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      {/* Create Referral Dialog */}
      <ReferralDialog
        isOpen={isReferralDialogOpen}
        onClose={handleCloseReferralDialog}
        onSubmit={handleCreateReferral}
        isSubmitting={isCreatingReferral}
      />

      {/* Edit Referral Dialog */}
      <ReferralEditDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        referral={selectedReferral}
        onSubmit={handleEditSubmit}
        isSubmitting={isUpdatingReferral}
      />
    </div>
  );
};

export default ReferralsDashboard;
