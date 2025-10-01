
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RefreshCw, Search, Check, FileSearch, Pill, FilePlus } from 'lucide-react';
import { useAuth } from '@/context/auth';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import DispenseDrugDialog from '@/components/pharmacy/DispenseDrugDialog';

type PrescriptionItem = {
  id: string;
  patient_id: string;
  patient_name: string;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  status: 'pending' | 'dispensed' | 'cancelled';
  created_at: string;
};

type DispensedDrug = {
  id: string;
  patient_id: string;
  patient_name: string;
  medication_name: string;
  dosage: string;
  quantity: number;
  cost: number;
  dispensed_at: string;
  pharmacist_name: string;
  notes?: string;
  payment_status: string;
};

const PharmacyDashboard: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPrescription, setSelectedPrescription] = useState<PrescriptionItem | null>(null);
  const [isDispenseDialogOpen, setIsDispenseDialogOpen] = useState(false);
  
  // Fetch prescriptions using the secure RPC function
  const { data: prescriptions, isLoading, error, refetch } = useQuery({
    queryKey: ['pharmacy-prescriptions'],
    queryFn: async () => {
      if (!user?.hospital_id) throw new Error('No hospital ID found');
      
      const { data, error } = await supabase
        .rpc('get_hospital_prescriptions', { 
          hospital_uuid: user.hospital_id 
        });
      
      if (error) throw error;
      return data as PrescriptionItem[];
    },
    enabled: !!user?.hospital_id,
  });

  // Fetch dispensed drugs
  const { data: dispensedDrugs } = useQuery({
    queryKey: ['dispensed-drugs'],
    queryFn: async () => {
      if (!user?.hospital_id) throw new Error('No hospital ID found');
      
      const { data, error } = await supabase
        .rpc('get_hospital_dispensed_drugs', { 
          hospital_uuid: user.hospital_id 
        });
      
      if (error) throw error;
      return data as DispensedDrug[];
    },
    enabled: !!user?.hospital_id,
  });

  // Update prescription status using the secure RPC function
  const updatePrescriptionMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string, status: PrescriptionItem['status'] }) => {
      const { error } = await supabase
        .rpc('update_prescription_status', {
          prescription_id: id,
          new_status: status
        });
        
      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: 'Prescription updated',
        description: 'Medication status has been updated',
      });
      queryClient.invalidateQueries({ queryKey: ['pharmacy-prescriptions'] });
    },
    onError: (error) => {
      toast({
        title: 'Error updating prescription',
        description: (error as Error).message || 'Failed to update medication status',
        variant: 'destructive',
      });
    },
  });

  const filteredPrescriptions = prescriptions?.filter(prescription => 
    prescription.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prescription.medication_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingPrescriptions = filteredPrescriptions?.filter(p => p.status === 'pending') || [];
  const dispensedPrescriptions = filteredPrescriptions?.filter(p => p.status === 'dispensed') || [];

  const filteredDispensedDrugs = dispensedDrugs?.filter(drug => 
    drug.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    drug.medication_name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleDispenseMedication = (prescription: PrescriptionItem) => {
    setSelectedPrescription(prescription);
    setIsDispenseDialogOpen(true);
  };

  const renderPrescriptionCard = (prescription: PrescriptionItem) => (
    <Card key={prescription.id} className="mb-4">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{prescription.patient_name}</CardTitle>
            <CardDescription className="font-medium text-primary">
              {prescription.medication_name}
            </CardDescription>
          </div>
          <Badge variant={prescription.status === 'pending' ? 'outline' : 'secondary'}>
            {prescription.status === 'pending' ? 'Pending' : 'Dispensed'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="grid grid-cols-2 gap-2 text-sm mb-2">
          <div>
            <span className="text-muted-foreground">Dosage:</span> {prescription.dosage}
          </div>
          <div>
            <span className="text-muted-foreground">Frequency:</span> {prescription.frequency}
          </div>
          <div>
            <span className="text-muted-foreground">Duration:</span> {prescription.duration}
          </div>
          <div>
            <span className="text-muted-foreground">Date:</span> {new Date(prescription.created_at).toLocaleDateString()}
          </div>
        </div>
        {prescription.instructions && (
          <div className="text-sm">
            <span className="text-muted-foreground">Instructions:</span> {prescription.instructions}
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-2 flex justify-between gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => navigate(`/dashboard/patients/${prescription.patient_id}`)}
        >
          <FileSearch className="mr-1 h-4 w-4" /> View Patient
        </Button>
        {prescription.status === 'pending' && (
          <Button
            size="sm"
            className="flex-1"
            onClick={() => handleDispenseMedication(prescription)}
          >
            <Pill className="mr-1 h-4 w-4" /> Dispense
          </Button>
        )}
      </CardFooter>
    </Card>
  );

  const renderDispensedDrugCard = (drug: DispensedDrug) => (
    <Card key={drug.id} className="mb-4">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{drug.patient_name}</CardTitle>
            <CardDescription className="font-medium text-primary">
              {drug.medication_name}
            </CardDescription>
          </div>
          <Badge variant="secondary">
            {drug.payment_status === 'pending' ? 'Payment Pending' : 'Paid'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="grid grid-cols-2 gap-2 text-sm mb-2">
          <div>
            <span className="text-muted-foreground">Dosage:</span> {drug.dosage}
          </div>
          <div>
            <span className="text-muted-foreground">Quantity:</span> {drug.quantity} units
          </div>
          <div>
            <span className="text-muted-foreground">Cost:</span> Ksh.{drug.cost.toFixed(2)}
          </div>
          <div>
            <span className="text-muted-foreground">Date:</span> {new Date(drug.dispensed_at).toLocaleDateString()}
          </div>
          <div>
            <span className="text-muted-foreground">Pharmacist:</span> {drug.pharmacist_name}
          </div>
        </div>
        {drug.notes && (
          <div className="text-sm">
            <span className="text-muted-foreground">Notes:</span> {drug.notes}
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-2 flex justify-between gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => navigate(`/dashboard/patients/${drug.patient_id}`)}
        >
          <FileSearch className="mr-1 h-4 w-4" /> View Patient
        </Button>
        {drug.payment_status === 'pending' && (
          <Button
            size="sm"
            className="flex-1"
            variant="default"
            onClick={() => {/* TODO: Implement payment processing */}}
          >
            <Check className="mr-1 h-4 w-4" /> Process Payment
          </Button>
        )}
      </CardFooter>
    </Card>
  );

  if (error) {
    return (
      <div className="p-4 border border-red-200 bg-red-50 rounded-md text-red-700">
        <p className="font-semibold">Error loading prescriptions</p>
        <p className="text-sm">{(error as Error).message}</p>
        <Button 
          variant="outline" 
          size="sm" 
          className="mt-2"
          onClick={() => refetch()}
        >
          <RefreshCw className="mr-2 h-3 w-3" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Pharmacy Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Manage and dispense medications to patients.
        </p>
      </div>
      
      <div className="flex justify-between items-center">
        <Input 
          placeholder="Search by patient or medication..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-xs"
        />
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => refetch()}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button onClick={() => navigate('/dashboard/patients')}>
            <Search className="mr-2 h-4 w-4" />
            Find Patient
          </Button>
          <Button variant="outline" onClick={() => setIsDispenseDialogOpen(true)}>
            <FilePlus className="mr-2 h-4 w-4" />
            Record Dispensed
          </Button>
        </div>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="pending">
            Pending ({pendingPrescriptions.length})
          </TabsTrigger>
          <TabsTrigger value="dispensed">
            Dispensed ({dispensedPrescriptions.length})
          </TabsTrigger>
          <TabsTrigger value="history">
            Dispensing History ({filteredDispensedDrugs.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingPrescriptions.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                No pending prescriptions
              </CardContent>
            </Card>
          ) : (
            pendingPrescriptions.map(renderPrescriptionCard)
          )}
        </TabsContent>

        <TabsContent value="dispensed" className="space-y-4">
          {dispensedPrescriptions.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                No dispensed prescriptions
              </CardContent>
            </Card>
          ) : (
            dispensedPrescriptions.map(renderPrescriptionCard)
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {filteredDispensedDrugs.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                No dispensing history
              </CardContent>
            </Card>
          ) : (
            filteredDispensedDrugs.map(renderDispensedDrugCard)
          )}
        </TabsContent>
      </Tabs>

      {selectedPrescription ? (
        <DispenseDrugDialog 
          isOpen={isDispenseDialogOpen} 
          onOpenChange={setIsDispenseDialogOpen}
          patientId={selectedPrescription.patient_id}
          prescriptionId={selectedPrescription.id}
          prescription={{
            medication_name: selectedPrescription.medication_name,
            dosage: selectedPrescription.dosage
          }}
        />
      ) : (
        <DispenseDrugDialog 
          isOpen={isDispenseDialogOpen} 
          onOpenChange={setIsDispenseDialogOpen}
          patientId=""
        />
      )}
    </div>
  );
};

export default PharmacyDashboard;
