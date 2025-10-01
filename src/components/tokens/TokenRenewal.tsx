import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AlertCircle, CreditCard, Phone, CircleDollarSign, Check, Loader2 } from 'lucide-react';
import Logo from '@/components/Logo';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const formSchema = z.object({
  phoneNumber: z.string().min(10, "Phone number is required").max(12),
  amount: z.number().min(1, "Minimum amount is KSH 1").default(1),
  validDays: z.number().min(1, "Minimum validity is 1 day").default(30)
});

// Define subscription plans
const subscriptionPlans = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'Basic access for small hospitals',
    amount: 1,
    validDays: 30,
    originalPrice: 'KSH 1200',
    features: ['Basic features', 'Up to 5 users', '30 days access']
  },
  {
    id: 'pro',
    name: 'Professional',
    description: 'Full access for medium hospitals',
    amount: 2500,
    validDays: 60,
    originalPrice: 'KSH 3000',
    features: ['All Starter features', 'Up to 15 users', '60 days access', 'Priority support']
  },
  {
    id: 'business',
    name: 'Enterprise',
    description: 'Complete access for large hospitals',
    amount: 5000,
    validDays: 90,
    originalPrice: 'KSH 6000',
    features: ['All Professional features', 'Unlimited users', '90 days access', 'Dedicated support']
  }
];

const PaymentDialog = ({ 
  isOpen, 
  onClose, 
  selectedPlan, 
  onSubmit, 
  loading,
  isCheckingPayment 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  selectedPlan: typeof subscriptionPlans[0] | null;
  onSubmit: (values: z.infer<typeof formSchema>) => Promise<void>;
  loading: boolean;
  isCheckingPayment: boolean;
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phoneNumber: '',
      amount: selectedPlan?.amount || 1000,
      validDays: selectedPlan?.validDays || 30
    }
  });

  useEffect(() => {
    if (selectedPlan) {
      form.setValue('amount', selectedPlan.amount);
      form.setValue('validDays', selectedPlan.validDays);
    }
  }, [selectedPlan, form]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
          <DialogDescription>
            Enter your M-Pesa phone number to complete the payment
          </DialogDescription>
        </DialogHeader>

        {selectedPlan && (
          <div className="space-y-4 py-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Plan:</span>
              <span className="font-medium">{selectedPlan.name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Amount:</span>
              <span className="font-medium">KSH {selectedPlan.amount}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Validity:</span>
              <span className="font-medium">{selectedPlan.validDays} days</span>
            </div>
            <Separator />
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>M-Pesa Phone Number</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., 07XXXXXXXX" 
                      {...field} 
                      disabled={loading || isCheckingPayment}
                    />
                  </FormControl>
                  <FormDescription>
                    Enter the phone number registered with M-Pesa
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading || isCheckingPayment}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading || isCheckingPayment}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : isCheckingPayment ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Validating Payment...
                  </>
                ) : (
                  <>
                    <CreditCard className="mr-2 h-4 w-4" />
                    Pay Now
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

interface UserData {
  id: string;
  email: string;
  name?: string;
  hospital_id: string;
  user_metadata?: {
    first_name?: string;
    last_name?: string;
  };
}

interface TokenRenewalProps {
  onComplete?: () => void;
}

const TokenRenewal: React.FC<TokenRenewalProps> = ({ onComplete }) => {
  const { user, refreshUserProfile } = useAuth() as { user: UserData | null, refreshUserProfile: () => Promise<void> };
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hospital, setHospital] = useState<any>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phoneNumber: '',
      amount: 1000,
      validDays: 30
    }
  });

  // Update form values when a plan is selected
  useEffect(() => {
    if (selectedPlan) {
      const plan = subscriptionPlans.find(p => p.id === selectedPlan);
      if (plan) {
        form.setValue('amount', plan.amount);
        form.setValue('validDays', plan.validDays);
      }
    }
  }, [selectedPlan, form]);

  useEffect(() => {
    const fetchHospital = async () => {
      if (!user?.hospital_id) return;
      
      const { data, error } = await supabase
        .from('hospitals')
        .select('name')
        .eq('id', user.hospital_id)
        .single();
        
      if (data) {
        setHospital(data);
      }
    };
    
    fetchHospital();
  }, [user?.hospital_id]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setLoading(true);
      setError('');
      setIsCheckingPayment(false);
      
      if (!user) {
        throw new Error('User authentication required');
      }

      // Format phone number
      let phoneNumber = values.phoneNumber.trim();
      if (phoneNumber.startsWith('0')) {
        phoneNumber = '254' + phoneNumber.substring(1);
      } else if (!phoneNumber.startsWith('254')) {
        phoneNumber = '254' + phoneNumber;
      }

      // Create token with pending status
      const { data: tokenData, error: tokenError } = await supabase.functions.invoke('process-token-creation', {
        body: {
          hospitalId: user.hospital_id,
          amount: values.amount,
          validDays: values.validDays,
          status: 'pending'
        }
      });

      if (tokenError) {
        console.error('Token creation error:', tokenError);
        throw new Error(`Failed to create token: ${tokenError.message}`);
      }

      if (!tokenData?.success || !tokenData?.token) {
        console.error('Invalid token creation response:', tokenData);
        throw new Error('Invalid response from token creation');
      }

      const token = tokenData.token;
      console.log('Token created successfully:', token);

      // Start checking payment status
      let paymentComplete = false;
      let attempts = 0;
      const maxAttempts = 6; // 30 seconds total (5 seconds * 6 attempts)

      while (!paymentComplete && attempts < maxAttempts) {
        attempts++;
        console.log(`Checking payment status (attempt ${attempts}/${maxAttempts})...`);

        // Check payment status
        const { data: paymentData, error: paymentError } = await supabase
          .from('payments')
          .select('*')
          .eq('checkout_request_id', tokenData.data.checkout_request_id)
          .single();

        if (paymentError) {
          console.error('Error checking payment status:', paymentError);
          throw new Error('Failed to check payment status');
        }

        if (paymentData?.status === 'completed') {
          paymentComplete = true;
          console.log('Payment completed successfully');

          // Update token status to active
          const { error: updateError } = await supabase
            .from('tokens')
            .update({ 
              status: 'active',
              payment_id: paymentData.id,
              updated_at: new Date().toISOString()
            })
            .eq('id', token.id);

          if (updateError) {
            console.error('Error updating token status:', updateError);
            throw new Error('Failed to update token status');
          }

          toast({
            title: 'Payment Successful',
            description: 'Your token has been activated successfully.',
          });
          break;
        } else if (paymentData?.status === 'failed' || paymentData?.status === 'cancelled') {
          console.log('Payment failed or was cancelled');

          // Update token status to revoked
          const { error: updateError } = await supabase
            .from('tokens')
            .update({ 
              status: 'revoked',
              updated_at: new Date().toISOString()
            })
            .eq('id', token.id);

          if (updateError) {
            console.error('Error updating token status:', updateError);
          }

          toast({
            title: 'Payment Failed',
            description: 'The payment was not completed. Please try again.',
            variant: 'destructive',
          });
          break;
        }

        // Wait 5 seconds before next attempt
        await new Promise(resolve => setTimeout(resolve, 5000));
      }

      if (!paymentComplete) {
        console.log('Payment status check timed out');

        // Update token status to revoked
        const { error: updateError } = await supabase
          .from('tokens')
          .update({ 
            status: 'revoked',
            updated_at: new Date().toISOString()
          })
          .eq('id', token.id);

        if (updateError) {
          console.error('Error updating token status:', updateError);
        }

        toast({
          title: 'Payment Timeout',
          description: 'The payment status could not be confirmed. Please check your payment status in the dashboard.',
        });
      }

      await refreshUserProfile();
      if (onComplete) {
        onComplete();
      }
      navigate('/dashboard/settings?tab=tokens');

    } catch (err: any) {
      console.error("Token renewal error:", err);
      setError(err.message || 'Failed to process payment');
      toast({
        title: 'Payment failed',
        description: err.message || 'Failed to process payment',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId);
    setShowPaymentDialog(true);
  };

  const selectedPlanDetails = selectedPlan 
    ? subscriptionPlans.find(p => p.id === selectedPlan) 
    : null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background/90 p-4">
      <div className="mb-8 text-center">
        <Logo size="lg" />
      </div>
      
      <div className="w-full max-w-5xl">
        <h2 className="text-2xl font-bold text-center mb-6">Select a Subscription Plan</h2>
        
        {hospital && (
          <p className="text-center mb-8 text-muted-foreground">
            Renew access for <strong>{hospital.name}</strong>
          </p>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {subscriptionPlans.map((plan) => (
            <Card 
              key={plan.id}
              className={`overflow-hidden transition-all ${
                selectedPlan === plan.id 
                  ? 'border-primary ring-2 ring-primary ring-opacity-50' 
                  : 'hover:border-primary/50'
              }`}
            >
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-baseline">
                    <span className="text-sm text-muted-foreground line-through mr-2">
                      {plan.originalPrice}
                    </span>
                    <span className="text-3xl font-bold">
                      KSH {plan.amount}
                    </span>
                    <span className="text-muted-foreground text-sm ml-1">
                      /{plan.validDays} days
                    </span>
                  </div>
                  
                  <Separator className="my-3" />
                  
                  <ul className="space-y-2">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center">
                        <Check className="h-4 w-4 text-primary mr-2" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  variant={selectedPlan === plan.id ? "default" : "outline"}
                  className="w-full"
                  onClick={() => handlePlanSelect(plan.id)}
                >
                  {selectedPlan === plan.id ? 'Selected' : 'Select'}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      <PaymentDialog
        isOpen={showPaymentDialog}
        onClose={() => setShowPaymentDialog(false)}
        selectedPlan={selectedPlanDetails}
        onSubmit={onSubmit}
        loading={loading}
        isCheckingPayment={isCheckingPayment}
      />
    </div>
  );
};

export default TokenRenewal;
