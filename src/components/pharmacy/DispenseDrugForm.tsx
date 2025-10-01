
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage 
} from '@/components/ui/form';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Search, CheckCircle2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

// Form schema validation
const dispenseDrugSchema = z.object({
  patientId: z.string().uuid({ message: "Valid patient ID is required" }),
  prescriptionId: z.string().uuid().optional(),
  medicationName: z.string().min(1, { message: "Medication name is required" }),
  dosage: z.string().min(1, { message: "Dosage is required" }),
  quantity: z.coerce.number().min(1, { message: "Quantity must be at least 1" }),
  cost: z.coerce.number().min(0, { message: "Cost must be a valid number" }),
  notes: z.string().optional(),
});

type DispenseDrugFormValues = z.infer<typeof dispenseDrugSchema>;

interface Patient {
  id: string;
  name: string;
}

interface Prescription {
  id: string;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string | null;
  instructions: string | null;
  status: string | null;
}

interface DispenseDrugFormProps {
  onClose: () => void;
  patientId?: string;
  prescriptionId?: string;
  prescription?: {
    medication_name: string;
    dosage: string;
  };
}

const DispenseDrugForm: React.FC<DispenseDrugFormProps> = ({ 
  onClose,
  patientId,
  prescriptionId,
  prescription
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [isLoadingPatients, setIsLoadingPatients] = useState(false);
  const [isLoadingPrescriptions, setIsLoadingPrescriptions] = useState(false);
  const [patientSearchQuery, setPatientSearchQuery] = useState('');
  
  const form = useForm<DispenseDrugFormValues>({
    resolver: zodResolver(dispenseDrugSchema),
    defaultValues: {
      patientId: patientId || '',
      prescriptionId: prescriptionId || '',
      medicationName: prescription?.medication_name || '',
      dosage: prescription?.dosage || '',
      quantity: 1,
      cost: 0,
      notes: '',
    },
  });

  // Load patients from the database
  const loadPatients = async () => {
    if (!user?.hospital_id) return;
    
    setIsLoadingPatients(true);
    try {
      const { data, error } = await supabase
        .rpc('get_hospital_patients', { 
          input_hospital_id: user.hospital_id 
        });
      
      if (error) throw error;
      
      const formattedPatients = data.map(patient => ({
        id: patient.id,
        name: `${patient.first_name} ${patient.last_name}`
      }));
      
      setPatients(formattedPatients);
    } catch (error) {
      console.error('Error loading patients:', error);
      toast({
        title: 'Error',
        description: 'Failed to load patients',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingPatients(false);
    }
  };

  // Load prescriptions for a specific patient
  const loadPatientPrescriptions = async (patientId: string) => {
    if (!patientId) return;
    
    setIsLoadingPrescriptions(true);
    try {
      const { data, error } = await supabase
        .rpc('get_patient_prescriptions', { 
          input_patient_id: patientId 
        });
      
      if (error) throw error;
      
      // Filter pending prescriptions only
      const pendingPrescriptions = data.filter(p => p.status !== 'dispensed');
      setPrescriptions(pendingPrescriptions);
    } catch (error) {
      console.error('Error loading prescriptions:', error);
      toast({
        title: 'Error',
        description: 'Failed to load prescriptions',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingPrescriptions(false);
    }
  };
  
  // Handle patient selection
  const handlePatientSelect = (patientId: string) => {
    form.setValue('patientId', patientId);
    form.setValue('prescriptionId', ''); // Reset prescription when patient changes
    loadPatientPrescriptions(patientId);
  };
  
  // Handle prescription selection
  const handlePrescriptionSelect = (prescriptionId: string) => {
    const selectedPrescription = prescriptions.find(p => p.id === prescriptionId);
    if (selectedPrescription) {
      form.setValue('medicationName', selectedPrescription.medication_name);
      form.setValue('dosage', selectedPrescription.dosage);
    }
  };
  
  // Dispense drug mutation
  const dispenseDrugMutation = useMutation({
    mutationFn: async (values: DispenseDrugFormValues) => {
      const { data, error } = await supabase
        .rpc('record_dispensed_drugs', {
          prescription_id: values.prescriptionId || null,
          patient_id: values.patientId,
          medication_name: values.medicationName,
          dosage: values.dosage,
          quantity: values.quantity,
          cost: values.cost,
          notes: values.notes || null
        });
        
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      toast({
        title: 'Medication dispensed',
        description: 'The medication has been successfully dispensed',
      });
      onClose();
      
      // Navigate to patient detail if dispensing from a non-patient page
      if (!patientId) {
        navigate(`/dashboard/patients/${variables.patientId}`);
      }
    },
    onError: (error) => {
      toast({
        title: 'Error dispensing medication',
        description: (error as Error).message || 'Failed to dispense medication',
        variant: 'destructive',
      });
    },
  });
  
  // Load patients on initial render
  useEffect(() => {
    loadPatients();
  }, []);
  
  // Load prescriptions if patientId is provided
  useEffect(() => {
    if (patientId) {
      loadPatientPrescriptions(patientId);
    }
  }, [patientId]);
  
  // Filter patients based on search query
  const filteredPatients = patientSearchQuery.length > 0
    ? patients.filter(patient => 
        patient.name.toLowerCase().includes(patientSearchQuery.toLowerCase())
      )
    : patients;
    
  const onSubmit = (data: DispenseDrugFormValues) => {
    dispenseDrugMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="mb-4">
          <div className="flex gap-2 items-center">
            <Input
              placeholder="Search patients..."
              value={patientSearchQuery}
              onChange={(e) => setPatientSearchQuery(e.target.value)}
              className="flex-1"
              disabled={!!patientId}
            />
            {!patientId && (
              <Button 
                type="button"
                variant="outline" 
                onClick={loadPatients} 
                disabled={isLoadingPatients}
              >
                {isLoadingPatients ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>
        </div>
        
        <FormField
          control={form.control}
          name="patientId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Patient</FormLabel>
              <Select 
                onValueChange={(value) => {
                  field.onChange(value);
                  handlePatientSelect(value);
                }}
                defaultValue={field.value}
                disabled={!!patientId}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {filteredPatients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                {filteredPatients.length === 0 && "No patients found"}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="prescriptionId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Prescription (Optional)</FormLabel>
              <Select 
                onValueChange={(value) => {
                  field.onChange(value);
                  handlePrescriptionSelect(value);
                }}
                defaultValue={field.value}
                disabled={isLoadingPrescriptions || prescriptions.length === 0 || !!prescriptionId}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select prescription" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {prescriptions.map((prescription) => (
                    <SelectItem key={prescription.id} value={prescription.id}>
                      {prescription.medication_name} - {prescription.dosage}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                {isLoadingPrescriptions ? (
                  "Loading prescriptions..."
                ) : prescriptions.length === 0 ? (
                  "No pending prescriptions found"
                ) : (
                  "Select a prescription to auto-fill medication details"
                )}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="medicationName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Medication Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Paracetamol" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="dosage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dosage</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 500mg" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="1" 
                    placeholder="e.g., 30" 
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="cost"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cost</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="0" 
                    step="0.01" 
                    placeholder="e.g., 25.99" 
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Additional notes for the patient"
                  className="resize-none"
                  {...field}
                  value={field.value || ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex justify-end gap-2 pt-4">
          <Button 
            type="button" 
            variant="secondary" 
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={dispenseDrugMutation.isPending}
          >
            {dispenseDrugMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Dispensing...
              </>
            ) : (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Dispense Medication
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default DispenseDrugForm;
