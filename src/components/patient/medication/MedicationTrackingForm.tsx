
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

// Define the medication tracking form schema
const medicationTrackingSchema = z.object({
  prescription_id: z.string().optional(),
  medication_name: z.string({
    required_error: 'Medication name is required',
  }),
  dosage: z.string({
    required_error: 'Dosage is required',
  }),
  frequency: z.string({
    required_error: 'Frequency is required',
  }),
  status: z.string({
    required_error: 'Status is required',
  }),
  taken_at: z.date().optional(),
  use_current_time: z.boolean().default(true),
  notes: z.string().optional(),
});

type MedicationTrackingFormValues = z.infer<typeof medicationTrackingSchema>;

interface MedicationTrackingFormProps {
  onSubmit: (values: MedicationTrackingFormValues) => void;
  isPending: boolean;
  prescriptions: any[];
}

const MedicationTrackingForm: React.FC<MedicationTrackingFormProps> = ({ 
  onSubmit, 
  isPending,
  prescriptions
}) => {
  const form = useForm<MedicationTrackingFormValues>({
    resolver: zodResolver(medicationTrackingSchema),
    defaultValues: {
      medication_name: '',
      dosage: '',
      frequency: '',
      status: 'taken',
      use_current_time: true,
      notes: '',
    },
  });

  // Watch for selected prescription to auto-fill fields
  const selectedPrescriptionId = form.watch('prescription_id');
  const useCurrentTime = form.watch('use_current_time');
  
  useEffect(() => {
    if (selectedPrescriptionId) {
      const prescription = prescriptions.find(p => p.id === selectedPrescriptionId);
      if (prescription) {
        form.setValue('medication_name', prescription.medication_name);
        form.setValue('dosage', prescription.dosage);
        form.setValue('frequency', prescription.frequency);
      }
    }
  }, [selectedPrescriptionId, prescriptions, form]);

  // Set the current time when the form is submitted
  const handleSubmit = (values: MedicationTrackingFormValues) => {
    if (values.use_current_time) {
      values.taken_at = new Date();
    }
    onSubmit(values);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="prescription_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>From Prescription (Optional)</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a prescription" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="">-- Manual Entry --</SelectItem>
                  {prescriptions.map((prescription) => (
                    <SelectItem key={prescription.id} value={prescription.id}>
                      {prescription.medication_name} - {prescription.dosage}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="medication_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Medication Name</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter medication name" />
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
                  <Input {...field} placeholder="e.g., 500mg" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="frequency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Frequency</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Once daily">Once daily</SelectItem>
                    <SelectItem value="Twice daily">Twice daily</SelectItem>
                    <SelectItem value="Three times daily">Three times daily</SelectItem>
                    <SelectItem value="Four times daily">Four times daily</SelectItem>
                    <SelectItem value="Every other day">Every other day</SelectItem>
                    <SelectItem value="Weekly">Weekly</SelectItem>
                    <SelectItem value="As needed">As needed</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="taken">Taken</SelectItem>
                    <SelectItem value="missed">Missed</SelectItem>
                    <SelectItem value="skipped">Skipped</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="use_current_time"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Use current time</FormLabel>
                <p className="text-sm text-muted-foreground">
                  Check this if the medication was just taken/missed
                </p>
              </div>
            </FormItem>
          )}
        />

        {!useCurrentTime && (
          <FormField
            control={form.control}
            name="taken_at"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date & Time</FormLabel>
                <FormControl>
                  <Input 
                    type="datetime-local" 
                    {...field} 
                    value={field.value ? new Date(field.value).toISOString().slice(0, 16) : ''}
                    onChange={e => field.onChange(new Date(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  placeholder="Any additional notes" 
                  className="min-h-20"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2 pt-2">
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            Reset
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : 'Save Record'}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default MedicationTrackingForm;
