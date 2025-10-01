import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Loader2, Calendar as CalendarIcon } from 'lucide-react';
import { Ward, AdmissionFormValues } from './types';
import { format } from 'date-fns';
import { useAuth } from '@/context/auth';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader, DialogFooter } from '@/components/ui/dialog';
import PatientSearchCommand from '@/components/patient/PatientSearchCommand';

const admissionSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  wardId: z.string().min(1, 'Ward is required'),
  bedId: z.string().min(1, 'Bed is required'),
  admittedBy: z.string(),
  admissionDate: z.date(),
  expectedDischargeDate: z.date().optional().nullable(),
  reasonForAdmission: z.string().min(1, 'Reason for admission is required'),
  diagnosis: z.string().optional(),
  initialNotes: z.string().optional(),
});

interface AdmissionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: AdmissionFormValues) => void;
  isSubmitting: boolean;
  wards: Ward[];
}

interface Bed {
  id: string;
  name: string;
  status: string;
}

const AdmissionForm: React.FC<AdmissionFormProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit,
  isSubmitting,
  wards
}) => {
  const { user } = useAuth();
  const [beds, setBeds] = useState<Bed[]>([]);
  const [isLoadingBeds, setIsLoadingBeds] = useState(false);
  
  const form = useForm<z.infer<typeof admissionSchema>>({
    resolver: zodResolver(admissionSchema),
    defaultValues: {
      patientId: '',
      wardId: '',
      bedId: '',
      admittedBy: user?.id || '',
      admissionDate: new Date(),
      expectedDischargeDate: null,
      reasonForAdmission: '',
      diagnosis: '',
      initialNotes: '',
    },
  });
  
  const selectedWardId = form.watch('wardId');
  
  useEffect(() => {
    if (selectedWardId) {
      fetchBeds(selectedWardId);
    } else {
      setBeds([]);
    }
  }, [selectedWardId]);
  
  const fetchBeds = async (wardId: string) => {
    setIsLoadingBeds(true);
    try {
      const { data, error } = await supabase
        .rpc('get_ward_beds', { ward_uuid: wardId });
      
      if (error) throw error;
      
      const availableBeds = Array.isArray(data) 
        ? data.filter(bed => bed.status === 'available')
        : [];
      
      setBeds(availableBeds);
    } catch (error) {
      console.error('Error fetching beds:', error);
      setBeds([]);
    } finally {
      setIsLoadingBeds(false);
    }
  };
  
  const handleFormSubmit = (values: z.infer<typeof admissionSchema>) => {
    const formValues: AdmissionFormValues = {
      patientId: values.patientId,
      wardId: values.wardId,
      bedId: values.bedId,
      admittedBy: values.admittedBy,
      admissionDate: values.admissionDate,
      expectedDischargeDate: values.expectedDischargeDate,
      reasonForAdmission: values.reasonForAdmission,
      diagnosis: values.diagnosis || undefined,
      initialNotes: values.initialNotes || undefined
    };
    
    onSubmit(formValues);
    if (!isSubmitting) {
      form.reset();
      onClose();
    }
  };
  
  const handlePatientSelect = (patient: any) => {
    form.setValue('patientId', patient.id);
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Admit Patient</DialogTitle>
          <DialogDescription>
            Fill in the details below to admit a patient to a ward
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="patientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Patient</FormLabel>
                  <PatientSearchCommand 
                    onPatientSelect={handlePatientSelect}
                    placeholder="Search for a patient..."
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="wardId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ward</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select ward" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {wards.map(ward => (
                          <SelectItem key={ward.id} value={ward.id}>
                            {ward.name} ({ward.current_occupancy}/{ward.capacity})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="bedId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bed</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingBeds || !selectedWardId}>
                      <FormControl>
                        <SelectTrigger>
                          {isLoadingBeds ? (
                            <div className="flex items-center">
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              Loading beds...
                            </div>
                          ) : (
                            <SelectValue placeholder="Select bed" />
                          )}
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {beds.length === 0 ? (
                          <SelectItem value="none" disabled>
                            No available beds
                          </SelectItem>
                        ) : (
                          beds.map(bed => (
                            <SelectItem key={bed.id} value={bed.id}>
                              {bed.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="admissionDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Admission Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Select date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="expectedDischargeDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Expected Discharge Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Select date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value || undefined}
                          onSelect={field.onChange}
                          initialFocus
                          disabled={(date) => {
                            const admissionDate = form.getValues("admissionDate");
                            return admissionDate ? date < admissionDate : false;
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormDescription>Optional</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="reasonForAdmission"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason for Admission</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter the reason for admission"
                      className="resize-none min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="diagnosis"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Diagnosis</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter diagnosis if available" {...field} />
                  </FormControl>
                  <FormDescription>Optional</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="initialNotes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Initial Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter any additional notes"
                      className="resize-none min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Optional</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <DialogFooter>
              <Button variant="outline" type="button" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Admitting...
                  </>
                ) : (
                  "Admit Patient"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AdmissionForm;
