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
import { AlertCircle, CreditCard, Phone, CircleDollarSign, Check } from 'lucide-react';
import Logo from '@/components/Logo';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

const formSchema = z.object({
  phoneNumber: z.string().min(10, "Phone number is required").max(12),
  amount: z.number().min(500, "Minimum amount is KSH 500").default(1000),
  validDays: z.number().min(1, "Minimum validity is 1 day").default(30)
});

// Define subscription plans
const subscriptionPlans = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'Basic access for small hospitals',
    amount: 1000,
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

const TokenRenewal = () => {
  const { user, refreshUserProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hospital, setHospital] = useState<any>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  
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

      console.log("Creating token with params:", {
        hospitalId: user.hospital_id,
        amount: values.amount,
        validDays: values.validDays
      });

      // Create token using our improved edge function
      const { data: tokenResponse, error: tokenError } = await supabase.functions.invoke('process-token-creation', {
        body: {
          hospitalId: user.hospital_id,
          amount: values.amount,
          validDays: values.validDays
        }
      });

      if (tokenError || !tokenResponse || !tokenResponse.success) {
        console.error("Token creation error:", tokenError || (tokenResponse ? tokenResponse.message : 'Unknown error'));
        throw new Error(tokenError?.message || (tokenResponse ? tokenResponse.message : 'Failed to create token'));
      }

      console.log("Token created successfully:", tokenResponse);
      
      // Now process M-Pesa payment using the token ID
      const { data: mpesaResponse, error: mpesaError } = await supabase.functions.invoke('process-mpesa-payment', {
        body: {
          paymentId: tokenResponse.id,
          phoneNumber: phoneNumber,
          amount: values.amount,
          email: user.email,
          firstName: user.name?.split(' ')[0] || '',
          lastName: user.name?.split(' ')[1] || ''
        }
      });

      if (mpesaError) {
        console.error("M-Pesa payment error:", mpesaError);
        throw new Error(mpesaError.message || 'Failed to initiate M-Pesa payment');
      }

      console.log("M-Pesa payment initiated:", mpesaResponse);

      toast({
        title: 'Payment initiated',
        description: 'Please check your phone to complete the M-Pesa payment',
      });

      // Reload user profile to get updated token status
      setTimeout(() => {
        refreshUserProfile()
          .then(() => {
            navigate('/dashboard');
          })
          .catch(console.error);
      }, 5000);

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
  };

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
        
        {selectedPlan && (
          <Card className="mx-auto w-full max-w-md">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <CircleDollarSign className="h-6 w-6 text-primary" />
                <CardTitle>Complete Payment</CardTitle>
              </div>
              <CardDescription>
                Enter your M-Pesa phone number to complete the subscription
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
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
                          <div className="flex items-center border rounded-md focus-within:ring-1 focus-within:ring-ring">
                            <Phone className="ml-2 h-4 w-4 text-muted-foreground" />
                            <Input 
                              className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0" 
                              placeholder="e.g. 07XXXXXXXX" 
                              {...field} 
                            />
                          </div>
                        </FormControl>
                        <FormDescription>
                          Enter the phone number to receive M-Pesa payment request
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="pt-2">
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? 'Processing...' : 'Pay with M-Pesa'}
                    </Button>
                  </div>
                </form>
              </Form>

              <Separator className="my-4" />
              
              <div className="text-center text-sm text-muted-foreground">
                <p>
                  After successful payment, your access will be restored immediately
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TokenRenewal;
