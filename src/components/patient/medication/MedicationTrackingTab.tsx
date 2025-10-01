
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, PillIcon, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/auth';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MedicationTracking } from '../health/types';
import MedicationTrackingForm from './MedicationTrackingForm';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

const MedicationTrackingTab = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Fetch patient prescriptions for the dropdown
  const { data: prescriptions } = useQuery({
    queryKey: ['prescriptions', patientId],
    queryFn: async () => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .rpc('get_patient_prescriptions', { 
          input_patient_id: patientId 
        });
        
      if (error) throw error;
      
      return data;
    },
    enabled: !!patientId && !!user,
  });
  
  // Fetch medication tracking records
  const { data: medicationTracking, isLoading, error } = useQuery({
    queryKey: ['medicationTracking', patientId],
    queryFn: async () => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .rpc('get_patient_medication_tracking', { 
          input_patient_id: patientId 
        });
        
      if (error) throw error;
      
      return data as MedicationTracking[];
    },
    enabled: !!patientId && !!user,
  });

  // Add medication tracking mutation
  const addMedicationTrackingMutation = useMutation({
    mutationFn: async (values: any) => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .rpc('add_medication_tracking', {
          input_patient_id: patientId,
          input_prescription_id: values.prescription_id || null,
          input_medication_name: values.medication_name,
          input_dosage: values.dosage,
          input_frequency: values.frequency,
          input_status: values.status,
          input_taken_at: values.taken_at ? new Date(values.taken_at).toISOString() : null,
          input_notes: values.notes || null
        });
        
      if (error) throw error;
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Medication record added',
        description: 'The medication tracking record has been successfully added.',
      });
      setIsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['medicationTracking', patientId] });
    },
    onError: (error) => {
      toast({
        title: 'Error adding medication record',
        description: (error as Error).message || 'Failed to add medication record',
        variant: 'destructive',
      });
    },
  });

  const handleAddMedicationRecord = (values: any) => {
    addMedicationTrackingMutation.mutate(values);
  };

  // Get badge color based on status
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'taken':
        return (
          <Badge className="bg-green-500">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Taken
          </Badge>
        );
      case 'missed':
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Missed
          </Badge>
        );
      case 'skipped':
        return (
          <Badge variant="outline">
            <XCircle className="h-3 w-3 mr-1" />
            Skipped
          </Badge>
        );
      case 'pending':
        return (
          <Badge variant="secondary">
            Pending
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Statistics
  const calculateAdherence = () => {
    if (!medicationTracking || medicationTracking.length === 0) return 0;
    
    const takenCount = medicationTracking.filter(
      record => record.status.toLowerCase() === 'taken'
    ).length;
    
    return Math.round((takenCount / medicationTracking.length) * 100);
  };

  if (isLoading) {
    return (
      <div className="py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="mt-2 text-muted-foreground">Loading medication tracking...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <AlertCircle className="h-8 w-8 mx-auto text-destructive" />
            <p className="text-muted-foreground mb-4">{(error as Error).message}</p>
            <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['medicationTracking', patientId] })}>
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Medication Tracking</h3>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Medication Record
        </Button>
      </div>

      {medicationTracking && medicationTracking.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <h3 className="text-lg font-medium">Adherence Rate</h3>
                  <div className="mt-2 text-4xl font-bold text-primary">
                    {calculateAdherence()}%
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <h3 className="text-lg font-medium">Total Doses</h3>
                  <div className="mt-2 text-4xl font-bold text-primary">
                    {medicationTracking.length}
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <h3 className="text-lg font-medium">Medications</h3>
                  <div className="mt-2 text-4xl font-bold text-primary">
                    {new Set(medicationTracking.map(record => record.medication_name)).size}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Medication History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Medication</TableHead>
                      <TableHead>Dosage</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Recorded By</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {medicationTracking.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="whitespace-nowrap">
                          {record.taken_at 
                            ? format(new Date(record.taken_at), 'MMM d, yyyy h:mm a') 
                            : format(new Date(record.recorded_at), 'MMM d, yyyy')}
                        </TableCell>
                        <TableCell className="font-medium">
                          {record.medication_name}
                        </TableCell>
                        <TableCell>
                          {record.dosage} ({record.frequency})
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(record.status)}
                        </TableCell>
                        <TableCell>{record.recorder_name}</TableCell>
                        <TableCell className="max-w-xs truncate">
                          {record.notes || "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="py-8 text-center">
            <PillIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No medication tracking records for this patient.</p>
            <Button variant="outline" className="mt-4" onClick={() => setIsDialogOpen(true)}>
              Record First Medication
            </Button>
          </CardContent>
        </Card>
      )}
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Medication Record</DialogTitle>
          </DialogHeader>
          <MedicationTrackingForm 
            onSubmit={handleAddMedicationRecord} 
            isPending={addMedicationTrackingMutation.isPending}
            prescriptions={prescriptions || []}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MedicationTrackingTab;
