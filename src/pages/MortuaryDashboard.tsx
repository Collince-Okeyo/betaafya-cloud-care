
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DeceasedList from '@/components/mortuary/DeceasedList';
import MortuaryList from '@/components/mortuary/MortuaryList';
import { Button } from '@/components/ui/button';
import { useDeceasedPatients } from '@/components/mortuary/useDeceasedPatients';
import { useMortuaryManagement } from '@/components/mortuary/useMortuaryManagement';
import { PlusCircle, ClipboardList, Activity, FileBarChart2 } from 'lucide-react';
import RecordDeceasedDialog from '@/components/mortuary/RecordDeceasedDialog';
import FinalMedicalRecordDialog from '@/components/mortuary/FinalMedicalRecordDialog';
import AutopsyReportDialog from '@/components/mortuary/AutopsyReportDialog';
import DNAMatchingDialog from '@/components/mortuary/DNAMatchingDialog';
import DeceasedDetailsDialog from '@/components/mortuary/DeceasedDetailsDialog';
import DeceasedStatusUpdateDialog from '@/components/mortuary/DeceasedStatusUpdateDialog';
import { DeceasedPatient } from '@/components/mortuary/types';

const MortuaryDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('deceased');
  const { 
    deceasedPatients, 
    isPatientsLoading,
    refetch: refetchDeceasedPatients,
    updateDeceasedStatusMutation
  } = useDeceasedPatients();
  
  const {
    deceasedPatients: mortuaryRecords,
    isPatientsLoading: isLoadingMortuary,
    refetch: refetchMortuaryRecords,
    submitDNAMatchRequestMutation,
    recordDNACollectionMutation,
    addMedicalRecordMutation,
    addAutopsyReportMutation,
  } = useMortuaryManagement();

  // Dialog states
  const [isRecordDialogOpen, setIsRecordDialogOpen] = useState(false);
  const [isMedicalRecordDialogOpen, setIsMedicalRecordDialogOpen] = useState(false);
  const [isAutopsyDialogOpen, setIsAutopsyDialogOpen] = useState(false);
  const [isDNAMatchingDialogOpen, setIsDNAMatchingDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [isStatusUpdateDialogOpen, setIsStatusUpdateDialogOpen] = useState(false);

  // Selected record for operations
  const [selectedRecord, setSelectedRecord] = useState<DeceasedPatient | null>(null);

  const handleRecordDeceased = () => {
    setIsRecordDialogOpen(true);
  };

  const handleUpdateMedicalRecord = (patient: DeceasedPatient) => {
    setSelectedRecord(patient);
    setIsMedicalRecordDialogOpen(true);
  };

  const handleAddAutopsyReport = (patient: DeceasedPatient) => {
    setSelectedRecord(patient);
    setIsAutopsyDialogOpen(true);
  };

  const handleDNAMatching = () => {
    setIsDNAMatchingDialogOpen(true);
  };

  const handleViewDetails = (patient: DeceasedPatient) => {
    setSelectedRecord(patient);
    setIsDetailsDialogOpen(true);
  };

  const handleUpdateStatus = (patient: DeceasedPatient) => {
    setSelectedRecord(patient);
    setIsStatusUpdateDialogOpen(true);
  };

  const handleStatusUpdate = (data: {
    patientId: string;
    status: string;
    releasedTo?: string;
    notes?: string;
  }) => {
    updateDeceasedStatusMutation.mutate(data, {
      onSuccess: () => {
        setIsStatusUpdateDialogOpen(false);
        setSelectedRecord(null);
        refetchDeceasedPatients();
        refetchMortuaryRecords();
      }
    });
  };

  const handleMedicalRecordSubmit = (data: any) => {
    if (selectedRecord) {
      addMedicalRecordMutation.mutate({
        ...data,
        deceasedId: selectedRecord.id
      }, {
        onSuccess: () => {
          setIsMedicalRecordDialogOpen(false);
          setSelectedRecord(null);
          refetchDeceasedPatients();
          refetchMortuaryRecords();
        }
      });
    }
  };

  const handleAutopsySubmit = (data: any) => {
    if (selectedRecord) {
      addAutopsyReportMutation.mutate({
        ...data,
        deceasedId: selectedRecord.id
      }, {
        onSuccess: () => {
          setIsAutopsyDialogOpen(false);
          setSelectedRecord(null);
          refetchDeceasedPatients();
          refetchMortuaryRecords();
        }
      });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Mortuary Management</h1>
        <p className="text-muted-foreground mt-1">
          Manage deceased patients, mortuary records, and related medical documentation
        </p>
      </div>

      <div className="flex flex-wrap gap-3 mt-6">
        <Button onClick={handleRecordDeceased}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Record Deceased
        </Button>
        <Button variant="outline" onClick={handleDNAMatching}>
          <Activity className="mr-2 h-4 w-4" />
          DNA Matching
        </Button>
      </div>

      <Tabs defaultValue={activeTab} value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="deceased">Deceased Patients</TabsTrigger>
          <TabsTrigger value="mortuary">Mortuary Records</TabsTrigger>
        </TabsList>

        <TabsContent value="deceased" className="mt-4">
          <DeceasedList
            deceasedPatients={deceasedPatients}
            onStatusUpdate={handleUpdateStatus}
            onViewDetails={handleViewDetails}
          />
        </TabsContent>

        <TabsContent value="mortuary" className="mt-4">
          <MortuaryList
            deceasedPatients={mortuaryRecords}
            isLoading={isLoadingMortuary}
            onStatusUpdate={handleUpdateStatus}
            onViewDetails={handleViewDetails}
          />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <RecordDeceasedDialog
        isOpen={isRecordDialogOpen}
        onOpenChange={setIsRecordDialogOpen}
      />

      <FinalMedicalRecordDialog
        isOpen={isMedicalRecordDialogOpen}
        onOpenChange={setIsMedicalRecordDialogOpen}
        deceasedId={selectedRecord?.id || ''}
        onSubmit={handleMedicalRecordSubmit}
        isPending={addMedicalRecordMutation.isPending}
      />

      <AutopsyReportDialog
        isOpen={isAutopsyDialogOpen}
        onOpenChange={setIsAutopsyDialogOpen}
        deceasedId={selectedRecord?.id || ''}
        onSubmit={handleAutopsySubmit}
        isPending={addAutopsyReportMutation.isPending}
      />

      <DNAMatchingDialog
        open={isDNAMatchingDialogOpen}
        onOpenChange={setIsDNAMatchingDialogOpen}
        onSuccess={() => {
          // Handle success if needed
        }}
      />

      <DeceasedDetailsDialog
        patient={selectedRecord}
        isOpen={isDetailsDialogOpen}
        onClose={() => setIsDetailsDialogOpen(false)}
        onAutopsyReport={handleAddAutopsyReport}
        onFinalMedicalRecord={handleUpdateMedicalRecord}
        onDNACollection={(patientId: string) => {
          // Handle DNA collection with patient ID
          console.log('DNA collection for patient ID:', patientId);
        }}
        onDeceasedImage={(patientId: string) => {
          // Handle deceased image with patient ID
          console.log('Deceased image for patient ID:', patientId);
        }}
      />

      {selectedRecord && (
        <DeceasedStatusUpdateDialog
          isOpen={isStatusUpdateDialogOpen}
          onClose={() => setIsStatusUpdateDialogOpen(false)}
          patientId={selectedRecord.id}
          patientName={selectedRecord.patient_name}
          currentStatus={selectedRecord.status}
          onSubmit={handleStatusUpdate}
          isSubmitting={updateDeceasedStatusMutation.isPending}
        />
      )}
    </div>
  );
};

export default MortuaryDashboard;
