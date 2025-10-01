
import React from 'react';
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

// Define the health metric form schema
const healthMetricSchema = z.object({
  metric_type: z.string({
    required_error: 'Metric type is required',
  }),
  value: z.string({
    required_error: 'Value is required',
  }),
  unit: z.string().optional(),
  notes: z.string().optional(),
});

type HealthMetricFormValues = z.infer<typeof healthMetricSchema>;

interface HealthMetricFormProps {
  onSubmit: (values: HealthMetricFormValues) => void;
  isPending: boolean;
}

const HealthMetricForm: React.FC<HealthMetricFormProps> = ({ onSubmit, isPending }) => {
  const form = useForm<HealthMetricFormValues>({
    resolver: zodResolver(healthMetricSchema),
    defaultValues: {
      metric_type: '',
      value: '',
      unit: '',
      notes: '',
    },
  });

  const handleSubmit = (values: HealthMetricFormValues) => {
    onSubmit(values);
  };

  // Dynamically set unit based on selected metric type
  const selectedMetricType = form.watch('metric_type');
  
  React.useEffect(() => {
    if (selectedMetricType === 'weight') {
      form.setValue('unit', 'kg');
    } else if (selectedMetricType === 'height') {
      form.setValue('unit', 'cm');
    } else if (selectedMetricType === 'blood_pressure') {
      form.setValue('unit', 'mmHg');
    } else if (selectedMetricType === 'temperature') {
      form.setValue('unit', '°C');
    } else if (selectedMetricType === 'heart_rate') {
      form.setValue('unit', 'bpm');
    } else if (selectedMetricType === 'glucose') {
      form.setValue('unit', 'mg/dL');
    } else if (selectedMetricType === 'oxygen_saturation') {
      form.setValue('unit', '%');
    }
  }, [selectedMetricType, form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="metric_type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Metric Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select metric type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="weight">Weight</SelectItem>
                  <SelectItem value="height">Height</SelectItem>
                  <SelectItem value="blood_pressure">Blood Pressure</SelectItem>
                  <SelectItem value="temperature">Temperature</SelectItem>
                  <SelectItem value="heart_rate">Heart Rate</SelectItem>
                  <SelectItem value="glucose">Blood Glucose</SelectItem>
                  <SelectItem value="oxygen_saturation">Oxygen Saturation</SelectItem>
                  <SelectItem value="bmi">BMI</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="value"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Value</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    placeholder={
                      selectedMetricType === 'blood_pressure' 
                        ? '120/80' 
                        : 'Enter value'
                    } 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="unit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Unit</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="e.g., kg, cm, mmHg" />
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
                  {...field} 
                  placeholder="Any additional notes or observations" 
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
            ) : 'Save Metric'}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default HealthMetricForm;
