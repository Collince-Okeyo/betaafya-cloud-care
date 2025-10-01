
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { Loader2 } from 'lucide-react';
import { DiagnosticFormValues, diagnosticSchema } from './types';

interface DiagnosticFormProps {
  onSubmit: (values: DiagnosticFormValues) => void;
  isPending: boolean;
}

const DiagnosticForm: React.FC<DiagnosticFormProps> = ({ 
  onSubmit, 
  isPending 
}) => {
  const form = useForm<DiagnosticFormValues>({
    resolver: zodResolver(diagnosticSchema),
    defaultValues: {
      diagnosis: '',
      notes: '',
      test_results: '', // This is a string in the form that gets transformed to string[] in the schema
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="diagnosis"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Diagnosis</FormLabel>
              <FormControl>
                <Input placeholder="Enter diagnosis" {...field} />
              </FormControl>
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
                  className="min-h-32"
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="test_results"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Test Results</FormLabel>
              <FormControl>
                <Input 
                  placeholder="Test results (comma separated)" 
                  {...field} 
                />
              </FormControl>
              <FormDescription>
                Enter test results separated by commas
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
          <Button 
            type="submit" 
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : 'Save Diagnostic'}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default DiagnosticForm;
