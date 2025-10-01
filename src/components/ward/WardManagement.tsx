
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, RefreshCw, Building2, Bed, UserRound, ClipboardList } from 'lucide-react';
import { useWardManagement } from './useWardManagement';
import WardList from './WardList';
import AdmittedPatientsList from './AdmittedPatientsList';
import AdmissionForm from './AdmissionForm';
import DischargeForm from './DischargeForm';
import AddWardForm from './AddWardForm';
import { AdmittedPatient } from './types';

const WardManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('wards');
  const [isAdmissionFormOpen, setIsAdmissionFormOpen] = useState(false);
  const [isDischargeFormOpen, setIsDischargeFormOpen] = useState(false);
  const [isAddWardFormOpen, setIsAddWardFormOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<AdmittedPatient | null>(null);
  
  const {
    wards,
    isLoadingWards,
    wardsError,
    admittedPatients,
    isLoadingAdmittedPatients,
    admittedPatientsError,
    refetchWards,
    refetchAdmittedPatients,
    admitPatient,
    isAdmittingPatient,
    dischargePatient,
    isDischargingPatient,
    createWard,
    isCreatingWard
  } = useWardManagement();

  const handleOpenAdmissionForm = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setIsAdmissionFormOpen(true);
  };

  const handleOpenDischargeForm = (patient: AdmittedPatient) => {
    setSelectedPatient(patient);
    setIsDischargeFormOpen(true);
  };
  
  const handleOpenAddWardForm = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setIsAddWardFormOpen(true);
  };

  const handleCreateWard = async (values: { name: string; capacity: number; wardType: string; description?: string }) => {
    await createWard(values);
    setIsAddWardFormOpen(false);
  };

  // Handle discharge button click for the Discharges tab
  const handleDischargeButtonClick = (e: React.MouseEvent) => {
    e.preventDefault();
    // Find the first patient to discharge when clicking from the discharges tab
    if (admittedPatients && admittedPatients.length > 0) {
      handleOpenDischargeForm(admittedPatients[0]);
    } else {
      // Show a message that there are no patients to discharge
      alert('No admitted patients to discharge');
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-lg flex items-center">
              <Building2 className="mr-2 h-5 w-5 text-primary" />
              Total Wards
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{wards?.length || 0}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-lg flex items-center">
              <Bed className="mr-2 h-5 w-5 text-primary" />
              Available Beds
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {wards && Array.isArray(wards) 
                ? wards.reduce((total, ward) => total + (ward.capacity - ward.current_occupancy), 0)
                : 0}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-lg flex items-center">
              <UserRound className="mr-2 h-5 w-5 text-primary" />
              Admitted Patients
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{admittedPatients?.length || 0}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-lg flex items-center">
              <ClipboardList className="mr-2 h-5 w-5 text-primary" />
              Occupancy Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {wards && Array.isArray(wards) && wards.length 
                ? Math.round(
                    (admittedPatients?.length || 0) / 
                    wards.reduce((total, ward) => total + ward.capacity, 0) * 100
                  )
                : 0}%
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex justify-between items-center">
          <TabsList>
            <TabsTrigger value="wards">Wards</TabsTrigger>
            <TabsTrigger value="patients">Admitted Patients</TabsTrigger>
            <TabsTrigger value="admissions">Admissions</TabsTrigger>
            <TabsTrigger value="discharges">Discharges</TabsTrigger>
          </TabsList>
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => {
                if (activeTab === 'wards') refetchWards();
                if (activeTab === 'patients') refetchAdmittedPatients();
              }}
            >
              <RefreshCw className="mr-2 h-3 w-3" />
              Refresh
            </Button>
            
            {activeTab === 'wards' && (
              <Button 
                size="sm" 
                onClick={handleOpenAddWardForm}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Ward
              </Button>
            )}
            
            {activeTab === 'admissions' && (
              <Button 
                size="sm" 
                onClick={handleOpenAdmissionForm}
              >
                <Plus className="mr-2 h-4 w-4" />
                New Admission
              </Button>
            )}
          </div>
        </div>

        <TabsContent value="wards" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Hospital Wards</CardTitle>
              <CardDescription>
                View and manage all wards in the hospital
              </CardDescription>
            </CardHeader>
            <CardContent>
              <WardList 
                wards={wards || []} 
                isLoading={isLoadingWards}
                onRefresh={refetchWards}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="patients" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Admitted Patients</CardTitle>
              <CardDescription>
                View all currently admitted patients
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AdmittedPatientsList 
                patients={admittedPatients || []} 
                isLoading={isLoadingAdmittedPatients}
                onRefresh={refetchAdmittedPatients}
                onDischarge={handleOpenDischargeForm}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="admissions" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Patient Admissions</CardTitle>
              <CardDescription>
                Create and manage patient admissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <Button onClick={handleOpenAdmissionForm}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create New Admission
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="discharges" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Patient Discharges</CardTitle>
              <CardDescription>
                Process patient discharges
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <Button onClick={handleDischargeButtonClick}>
                  Process Patient Discharge
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      <AddWardForm 
        open={isAddWardFormOpen}
        onClose={() => setIsAddWardFormOpen(false)}
        onSubmit={handleCreateWard}
        isSubmitting={isCreatingWard}
      />
      
      <AdmissionForm 
        isOpen={isAdmissionFormOpen}
        onClose={() => setIsAdmissionFormOpen(false)}
        onSubmit={admitPatient}
        isSubmitting={isAdmittingPatient}
        wards={wards || []}
      />
      
      <DischargeForm 
        isOpen={isDischargeFormOpen}
        onClose={() => setIsDischargeFormOpen(false)}
        onSubmit={dischargePatient}
        isSubmitting={isDischargingPatient}
        patients={admittedPatients || []}
        selectedPatientId={selectedPatient?.id}
      />
    </div>
  );
};

export default WardManagement;
