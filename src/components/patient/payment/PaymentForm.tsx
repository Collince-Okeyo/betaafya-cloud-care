
import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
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
import { PaymentFormValues } from './types';

// Define validation schema for the payment form
const formSchema = z.object({
  amount: z.coerce.number().positive({ message: 'Amount must be greater than 0' }),
  currency: z.string().default('KES'),
  description: z.string().optional(),
  phoneNumber: z.string()
    .min(10, { message: 'Phone number must be at least 10 digits' })
    .refine((val) => /^(?:0|\+?254)?\d{9,10}$/.test(val), {
      message: 'Please enter a valid Kenyan phone number',
    }),
});

type PaymentFormSchema = z.infer<typeof formSchema>;

interface PaymentFormProps {
  onSubmit: (values: PaymentFormValues & { phoneNumber: string }) => void;
  isSubmitting: boolean;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ onSubmit, isSubmitting }) => {
  const form = useForm<PaymentFormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 0,
      currency: 'KES',
      description: '',
      phoneNumber: '',
    },
  });

  const handleSubmit = (values: PaymentFormSchema) => {
    // Format phone number to ensure it's in the correct format for M-Pesa
    let formattedPhoneNumber = values.phoneNumber;
    
    // Ensure the phone number starts with 254 (remove 0 prefix if needed)
    if (formattedPhoneNumber.startsWith('0')) {
      formattedPhoneNumber = '254' + formattedPhoneNumber.substring(1);
    } else if (!formattedPhoneNumber.startsWith('254') && !formattedPhoneNumber.startsWith('+254')) {
      formattedPhoneNumber = '254' + formattedPhoneNumber;
    }
    
    // Remove '+' if present
    formattedPhoneNumber = formattedPhoneNumber.replace('+', '');
    
    // Ensure all required fields are present
    onSubmit({
      amount: values.amount,
      currency: values.currency,
      description: values.description,
      phoneNumber: formattedPhoneNumber,
      payment_method: 'mpesa', // We're using M-Pesa as the only payment method
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount</FormLabel>
              <FormControl>
                <Input type="number" placeholder="Enter amount" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="currency"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Currency</FormLabel>
              <FormControl>
                <Input {...field} disabled />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description (Optional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Enter payment description" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phoneNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>M-Pesa Phone Number</FormLabel>
              <FormControl>
                <Input placeholder="e.g. 0712345678" {...field} />
              </FormControl>
              <FormMessage />
              <p className="text-xs text-muted-foreground">
                Enter phone number in format 07XXXXXXXX or 254XXXXXXXXX
              </p>
            </FormItem>
          )}
        />

        <div className="pt-4">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Processing...' : 'Initiate Payment'}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default PaymentForm;
