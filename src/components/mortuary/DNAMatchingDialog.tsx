
import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const dnaMatchingSchema = z.object({
  sampleId: z.string().min(1, 'Sample ID is required'),
  familyName: z.string().min(1, 'Family name is required'),
  relationship: z.string().min(1, 'Relationship is required'),
  contactInfo: z.string().min(1, 'Contact information is required'),
  notes: z.string().optional(),
});

type DNAMatchingValues = z.infer<typeof dnaMatchingSchema>;

interface DNAMatchingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const DNAMatchingDialog: React.FC<DNAMatchingDialogProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const form = useForm<DNAMatchingValues>({
    resolver: zodResolver(dnaMatchingSchema),
    defaultValues: {
      sampleId: '',
      familyName: '',
      relationship: '',
      contactInfo: '',
      notes: '',
    },
  });

  const submitDNARequest = useMutation({
    mutationFn: async (values: DNAMatchingValues) => {
      const { data, error } = await supabase.rpc('submit_dna_match_request', {
        sample_id: values.sampleId,
        family_name: values.familyName,
        relationship: values.relationship,
        contact_info: values.contactInfo,
        request_notes: values.notes,
      });
  
      if (error) {
        console.error('Error in submit_dna_match_request:', error);
        throw new Error(error.message);
      }
  
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'DNA matching request submitted',
        description: 'Your request has been submitted successfully.',
      });
      form.reset();
      onOpenChange(false);
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit DNA matching request.',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (values: DNAMatchingValues) => {
    submitDNARequest.mutate(values);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>DNA Matching Request</DialogTitle>
          <DialogDescription>
            Submit a request to match DNA samples with unidentified remains
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="sampleId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sample ID</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., DNA-12345" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="familyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Family Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Family name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="relationship"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Relationship to Deceased</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Son, Daughter, Sibling" {...field} />
                    </FormControl>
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
                      <Input placeholder="Phone or email" {...field} />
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
                  <FormLabel>Additional Notes</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Any additional details about the request"
                      className="min-h-[100px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    Provide any relevant information that might help with the DNA matching process
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex justify-end">
              <Button 
                type="submit" 
                disabled={submitDNARequest.isPending}
                className="gap-2"
              >
                {submitDNARequest.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Request
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default DNAMatchingDialog;
