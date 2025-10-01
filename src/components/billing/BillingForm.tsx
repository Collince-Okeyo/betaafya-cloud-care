
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import PatientSearch from '@/components/patient/PatientSearch';
import { Patient } from '@/components/patient/types';

const billingFormSchema = z.object({
  patientId: z.string().uuid('Patient selection is required'),
  serviceName: z.string().min(1, 'Service name is required'),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  paymentStatus: z.string(),
  notes: z.string().optional(),
});

type BillingFormValues = z.infer<typeof billingFormSchema>;

interface BillingFormProps {
  onSuccess?: () => void;
}

const BillingForm: React.FC<BillingFormProps> = ({ onSuccess }) => {
  const form = useForm<BillingFormValues>({
    resolver: zodResolver(billingFormSchema),
    defaultValues: {
      patientId: '',
      serviceName: '',
      amount: 0,
      paymentStatus: 'pending',
      notes: '',
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit = async (values: BillingFormValues) => {
    try {
      const { data, error } = await supabase.rpc('create_billing_record', {
        patient_id: values.patientId,
        service_name: values.serviceName,
        amount: values.amount,
        payment_status: values.paymentStatus,
        notes: values.notes || null
      });

      if (error) throw error;

      toast({
        title: 'Billing Record Created',
        description: 'The billing record has been created successfully.',
      });

      form.reset();
      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      console.error('Error creating billing record:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to create billing record.',
        variant: 'destructive',
      });
    }
  };

  const handlePatientSelect = (patient: Patient) => {
    form.setValue('patientId', patient.id);
  };

  const serviceOptions = [
    { value: 'consultation', label: 'Consultation' },
    { value: 'laboratory', label: 'Laboratory Tests' },
    { value: 'imaging', label: 'Imaging (X-ray, MRI, CT scan)' },
    { value: 'surgery', label: 'Surgery' },
    { value: 'medication', label: 'Medication' },
    { value: 'ward_stay', label: 'Ward Stay' },
    { value: 'therapy', label: 'Therapy Session' },
    { value: 'emergency', label: 'Emergency Services' },
    { value: 'dental', label: 'Dental Services' },
    { value: 'maternity', label: 'Maternity Services' },
    { value: 'vaccination', label: 'Vaccination' },
    { value: 'ambulance', label: 'Ambulance Service' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Billing Record</CardTitle>
        <CardDescription>
          Add a new billing record for a patient
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="patientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Patient</FormLabel>
                  <PatientSearch onPatientSelect={handlePatientSelect} />
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="serviceName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select service" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {serviceOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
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
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount (KES)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      step="0.01" 
                      {...field} 
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="paymentStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                      <SelectItem value="refunded">Refunded</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Any additional notes"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <CardFooter className="px-0 pt-4">
              <Button type="submit" disabled={isSubmitting} className="ml-auto">
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Record"
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default BillingForm;
