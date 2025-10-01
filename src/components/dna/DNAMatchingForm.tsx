
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

const dnaMatchingSchema = z.object({
  sampleId: z.string().min(1, 'Sample ID is required'),
  familyName: z.string().min(1, 'Family name is required'),
  relationship: z.string().min(1, 'Relationship is required'),
  contactInfo: z.string().min(1, 'Contact information is required'),
  sampleDate: z.date().optional(),
  notes: z.string().optional(),
});

type DNAMatchingFormValues = z.infer<typeof dnaMatchingSchema>;

interface DNAMatchingFormProps {
  onSubmitSuccess?: () => void;
}

const DNAMatchingForm: React.FC<DNAMatchingFormProps> = ({ onSubmitSuccess }) => {
  const form = useForm<DNAMatchingFormValues>({
    resolver: zodResolver(dnaMatchingSchema),
    defaultValues: {
      sampleId: '',
      familyName: '',
      relationship: '',
      contactInfo: '',
      notes: '',
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit = async (values: DNAMatchingFormValues) => {
    try {
      const { data, error } = await supabase.rpc('submit_dna_match_request', {
        sample_id: values.sampleId,
        family_name: values.familyName,
        relationship: values.relationship,
        contact_info: values.contactInfo,
        request_notes: values.notes || null,
        sample_date: values.sampleDate ? values.sampleDate.toISOString() : null,
      });

      if (error) {
        throw error;
      }

      toast({
        title: 'DNA Matching Request Submitted',
        description: 'Your request has been successfully submitted.',
      });

      form.reset();
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (error: any) {
      console.error('Error in submit_dna_match_request:', error);
      toast({
        title: 'Submission Failed',
        description: error.message || 'There was an error submitting your request.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>DNA Matching Request</CardTitle>
        <CardDescription>
          Submit a request for DNA matching with a family member
        </CardDescription>
      </CardHeader>
      <CardContent className="max-h-[70vh] overflow-y-auto">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="sampleId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sample ID</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter the sample ID" {...field} />
                  </FormControl>
                  <FormDescription>
                    Enter the unique ID for the DNA sample
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="familyName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Family Member Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter the family member's name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="relationship"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Relationship</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Father, Mother, Sibling" {...field} />
                  </FormControl>
                  <FormDescription>
                    Specify the relationship to the person
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contactInfo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Information</FormLabel>
                  <FormControl>
                    <Input placeholder="Phone number or email" {...field} />
                  </FormControl>
                  <FormDescription>
                    How we can reach you with results
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="sampleDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Sample Collection Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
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
                        disabled={(date) =>
                          date > new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    When was the sample collected?
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Any additional information about the request"
                      className="resize-none min-h-[100px]"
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
                    Submitting...
                  </>
                ) : (
                  "Submit Request"
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default DNAMatchingForm;
