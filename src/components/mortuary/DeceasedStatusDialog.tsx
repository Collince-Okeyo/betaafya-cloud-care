
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Button } from '@/components/ui/button';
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
import { Loader2 } from 'lucide-react';
import { DeceasedPatient, StatusUpdateValues } from './types';

interface DeceasedStatusDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: StatusUpdateValues) => void;
  isPending: boolean;
  patient: DeceasedPatient;
}

const formSchema = z.object({
  status: z.enum(['in_morgue', 'released', 'pending_documentation']),
  releasedTo: z.string().optional(),
  releaseNotes: z.string().optional(),
  closeRecord: z.boolean().optional(),
}).refine(data => {
  // If status is 'released', require releasedTo
  if (data.status === 'released') {
    return !!data.releasedTo;
  }
  return true;
}, {
  message: "Released to information is required when status is 'Released'",
  path: ['releasedTo'],
});

const DeceasedStatusDialog: React.FC<DeceasedStatusDialogProps> = ({
  isOpen,
  onOpenChange,
  onSubmit,
  isPending,
  patient,
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: patient.status,
      releasedTo: patient.released_to || '',
      releaseNotes: '',
      closeRecord: false,
    },
  });

  const status = form.watch('status');
  const showReleaseFields = status === 'released';

  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    onSubmit({
      deceasedId: patient.id,
      status: values.status,
      releasedTo: values.releasedTo,
      releaseNotes: values.releaseNotes,
      closeRecord: values.closeRecord,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Update Status</DialogTitle>
          <DialogDescription>
            Update the status of {patient.patient_name}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={patient.is_record_closed}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="in_morgue">In Morgue</SelectItem>
                      <SelectItem value="released">Released</SelectItem>
                      <SelectItem value="pending_documentation">Pending Documentation</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {showReleaseFields && (
              <>
                <FormField
                  control={form.control}
                  name="releasedTo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Released To</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Name of person or organization"
                          {...field}
                          disabled={patient.is_record_closed}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter the name of the person or funeral home taking custody
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="releaseNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Release Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Any additional information about the release"
                          {...field}
                          disabled={patient.is_record_closed}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}

            <FormField
              control={form.control}
              name="closeRecord"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={patient.is_record_closed}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Close Record</FormLabel>
                    <FormDescription>
                      Closing the record will prevent further modifications. This action cannot be undone.
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            {patient.is_record_closed && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                <p className="text-sm text-yellow-800">
                  This record has been closed and cannot be modified.
                </p>
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isPending || patient.is_record_closed}
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default DeceasedStatusDialog;
