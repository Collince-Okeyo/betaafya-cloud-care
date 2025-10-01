
import React from 'react';
import { 
  FormField, 
  FormItem, 
  FormLabel, 
  FormControl, 
  FormMessage, 
  FormDescription 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { UseFormReturn } from 'react-hook-form';

interface HospitalFacilitiesFormProps {
  form: UseFormReturn<any>;
}

const HospitalFacilitiesForm: React.FC<HospitalFacilitiesFormProps> = ({ form }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Facilities & Services</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="departments"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Departments</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Enter departments separated by commas"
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
                Enter departments separated by commas (e.g. Cardiology, Pediatrics)
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="beds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Number of Beds</FormLabel>
              <FormControl>
                <Input type="number" min="0" placeholder="Number of beds" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="operatingHours"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Operating Hours</FormLabel>
              <FormControl>
                <Textarea placeholder="E.g. Monday-Friday: 8AM-8PM" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          <FormField
            control={form.control}
            name="emergencyServices"
            render={({ field }) => (
              <FormItem className="flex items-start space-x-3 space-y-0 rounded-md border p-3">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Emergency Services</FormLabel>
                  <FormDescription>
                    Hospital provides emergency services
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="ambulanceServices"
            render={({ field }) => (
              <FormItem className="flex items-start space-x-3 space-y-0 rounded-md border p-3">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Ambulance Services</FormLabel>
                  <FormDescription>
                    Hospital provides ambulance services
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="pharmacyAvailable"
            render={({ field }) => (
              <FormItem className="flex items-start space-x-3 space-y-0 rounded-md border p-3">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Pharmacy Available</FormLabel>
                  <FormDescription>
                    Hospital has an in-house pharmacy
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  );
};

export default HospitalFacilitiesForm;
