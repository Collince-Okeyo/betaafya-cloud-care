
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, RefreshCw } from 'lucide-react';
import { Ward, AdmittedPatient } from './types';
import WardList from './WardList';
import AdmittedPatientsList from './AdmittedPatientsList';

interface WardTabsSectionProps {
  wards: Ward[];
  admittedPatients: AdmittedPatient[];
  isLoadingWards: boolean;
  isLoadingAdmittedPatients: boolean;
  refetchWards: () => void;
  refetchAdmittedPatients: () => void;
  onOpenAddWardForm: () => void;
  onOpenAdmissionForm: () => void;
  onOpenDischargeForm: (patient: AdmittedPatient) => void;
}

const WardTabsSection: React.FC<WardTabsSectionProps> = ({
  wards,
  admittedPatients,
  isLoadingWards,
  isLoadingAdmittedPatients,
  refetchWards,
  refetchAdmittedPatients,
  onOpenAddWardForm,
  onOpenAdmissionForm,
  onOpenDischargeForm
}) => {
  const [activeTab, setActiveTab] = useState('wards');
  
  const handleDischargeButtonClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (admittedPatients.length > 0) {
      onOpenDischargeForm(admittedPatients[0]);
    } else {
      // Show a message that there are no patients to discharge
      alert('No admitted patients to discharge');
    }
  };

  // Handle Add Ward button click properly
  const handleAddWardClick = () => {
    onOpenAddWardForm();
  };
  
  return (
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
              onClick={handleAddWardClick}
              type="button"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Ward
            </Button>
          )}
          
          {activeTab === 'admissions' && (
            <Button 
              size="sm" 
              onClick={onOpenAdmissionForm}
              type="button"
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
              wards={wards} 
              isLoading={isLoadingWards}
              onRefresh={refetchWards}
            />
            
            {/* Add an additional Add Ward button inside the card for better UX */}
            <div className="mt-4 flex justify-center">
              <Button 
                onClick={handleAddWardClick}
                type="button"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Ward
              </Button>
            </div>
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
              patients={admittedPatients} 
              isLoading={isLoadingAdmittedPatients}
              onRefresh={refetchAdmittedPatients}
              onDischarge={onOpenDischargeForm}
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
              <Button onClick={onOpenAdmissionForm}>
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
              <Button 
                onClick={handleDischargeButtonClick}
                type="button"
              >
                Process Patient Discharge
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
};

export default WardTabsSection;
