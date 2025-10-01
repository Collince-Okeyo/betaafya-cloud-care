
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, Calendar as CalendarIcon } from 'lucide-react';
import { DialogFooter } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const deceasedFormSchema = z.object({
  patientId: z.string().uuid({ message: "Invalid patient ID" }),
  patientName: z.string().min(1, { message: "Patient name is required" }),
  causeOfDeath: z.string().min(3, { message: "Cause of death is required" }),
  dateOfDeath: z.date({
    required_error: "Date of death is required",
  }),
  bodyLocation: z.string().min(1, { message: "Body location is required" }),
  notes: z.string().optional(),
});

export type DeceasedFormValues = z.infer<typeof deceasedFormSchema>;

interface RecordDeceasedFormProps {
  patients: Array<{ id: string; name: string }>;
  onSubmit: (values: DeceasedFormValues) => void;
  isPending: boolean;
}

const RecordDeceasedForm: React.FC<RecordDeceasedFormProps> = ({ 
  patients, 
  onSubmit, 
  isPending 
}) => {
  const form = useForm<DeceasedFormValues>({
    resolver: zodResolver(deceasedFormSchema),
    defaultValues: {
      bodyLocation: 'Main Morgue',
      dateOfDeath: new Date(),
    },
  });

  const handlePatientSelect = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    if (patient) {
      form.setValue('patientName', patient.name);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.name}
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
          name="patientName"
          render={({ field }) => (
            <FormItem className="hidden">
              <FormControl>
                <Input {...field} />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="causeOfDeath"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cause of Death</FormLabel>
              <FormControl>
                <Input placeholder="Enter cause of death" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="dateOfDeath"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Date of Death</FormLabel>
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
                        <span>Pick a date</span>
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
                    disabled={(date) => date > new Date()}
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
          name="bodyLocation"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Body Location</FormLabel>
              <Select 
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Main Morgue">Main Morgue</SelectItem>
                  <SelectItem value="Cold Storage A">Cold Storage A</SelectItem>
                  <SelectItem value="Cold Storage B">Cold Storage B</SelectItem>
                  <SelectItem value="Private Room">Private Room</SelectItem>
                  <SelectItem value="Examination Room">Examination Room</SelectItem>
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
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Additional notes (optional)" 
                  className="min-h-24"
                  {...field} 
                />
              </FormControl>
              <FormDescription>
                Include any additional information about the deceased.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <DialogFooter>
          <Button 
            type="submit" 
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : 'Record Deceased'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
};

export default RecordDeceasedForm;
