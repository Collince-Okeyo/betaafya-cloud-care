
import React from 'react';
import { 
  FormField, 
  FormItem, 
  FormLabel, 
  FormControl, 
  FormMessage, 
  FormDescription 
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { UseFormReturn } from 'react-hook-form';

interface HospitalOtherInfoFormProps {
  form: UseFormReturn<any>;
}

const HospitalOtherInfoForm: React.FC<HospitalOtherInfoFormProps> = ({ form }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Other Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="acceptedInsurance"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Accepted Insurance</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Enter insurance providers separated by commas"
                  value={field.value?.join(', ') || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(
                      value.split(',').map((item) => item.trim()).filter(Boolean)
                    );
                  }}
                />
              </FormControl>
              <FormDescription>
                List insurance providers separated by commas
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="accreditations"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Accreditations</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Enter accreditations separated by commas"
                  value={field.value?.join(', ') || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(
                      value.split(',').map((item) => item.trim()).filter(Boolean)
                    );
                  }}
                />
              </FormControl>
              <FormDescription>
                List accreditations separated by commas
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
};

export default HospitalOtherInfoForm;
