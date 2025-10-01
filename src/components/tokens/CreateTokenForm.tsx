
import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { useTokens } from './hooks/useTokens';
import { useAuth } from '@/context/auth';

interface CreateTokenFormProps {
  onComplete: () => void;
}

const formSchema = z.object({
  amount: z.number().min(500, "Minimum amount is KSH 500"),
  validDays: z.number().min(1, "Minimum validity is 1 day"),
  phoneNumber: z.string().min(10, "Phone number is required").max(12)
});

const CreateTokenForm: React.FC<CreateTokenFormProps> = ({ onComplete }) => {
  const { user } = useAuth();
  const { createAdminToken, createHospitalToken, isCreatingToken } = useTokens();
  const isAdmin = user?.role === 'admin';
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 1000,
      validDays: 30,
      phoneNumber: ''
    }
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // Format phone number
    let phoneNumber = values.phoneNumber.trim();
    if (phoneNumber.startsWith('0')) {
      phoneNumber = '254' + phoneNumber.substring(1);
    } else if (!phoneNumber.startsWith('254')) {
      phoneNumber = '254' + phoneNumber;
    }
    
    if (isAdmin) {
      await createAdminToken({
        amount: values.amount,
        validDays: values.validDays,
        phoneNumber
      });
    } else if (user?.hospital_id) {
      await createHospitalToken({
        hospitalId: user.hospital_id,
        amount: values.amount,
        validDays: values.validDays,
        phoneNumber
      });
    }
    
    onComplete();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount (KSH)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                  />
                </FormControl>
                <FormDescription>
                  The amount to pay for this token
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="validDays"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Validity (Days)</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(parseInt(value))}
                  defaultValue={field.value.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select validity period" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="60">60 days</SelectItem>
                    <SelectItem value="90">90 days</SelectItem>
                    <SelectItem value="180">180 days</SelectItem>
                    <SelectItem value="365">365 days</SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>
                  How long the token will be valid
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="phoneNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>M-Pesa Phone Number</FormLabel>
              <FormControl>
                <Input placeholder="e.g. 0712345678" {...field} />
              </FormControl>
              <FormDescription>
                Enter the phone number to pay with M-Pesa
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex justify-end">
          <Button type="button" variant="outline" onClick={onComplete} className="mr-2">
            Cancel
          </Button>
          <Button type="submit" disabled={isCreatingToken}>
            {isCreatingToken && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Token
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default CreateTokenForm;
