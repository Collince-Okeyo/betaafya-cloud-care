import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Logo from '@/components/Logo';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CircleDollarSign, Phone } from 'lucide-react';
import { createHospitalToken } from '@/components/tokens/api/tokenApi';
import { useAuth } from '@/context/auth';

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

const SubscriptionPlans = ({ onBack }: { onBack: () => void }) => {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const { user } = useAuth();

  const plan = subscriptionPlans.find(p => p.id === selectedPlan);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaying(true);
    setMessage(null);
    try {
      if (!user?.hospital_id) throw new Error('Hospital ID not found');
      if (!plan) throw new Error('No plan selected');
      if (!phoneNumber) throw new Error('Phone number required');
      await createHospitalToken(
        user.hospital_id,
        plan.amount,
        plan.validDays,
        undefined,
        phoneNumber
      );
      setMessage('Payment initiated! Please check your phone to complete the M-Pesa payment.');
      setTimeout(() => {
        setIsPaying(false);
        onBack(); // Return to tokens tab after payment
      }, 3000);
    } catch (err: any) {
      setMessage(err.message || 'Payment failed. Please try again.');
      setIsPaying(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background/90 p-4">
      <div className="mb-8 text-center">
        <Logo size="lg" />
      </div>
      <div className="w-full max-w-5xl">
        <Button onClick={onBack} variant="outline" className="mb-6">
          Back to Tokens
        </Button>
        <h2 className="text-2xl font-bold text-center mb-6">Select a Subscription Plan</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {subscriptionPlans.map(plan => (
            <Card key={plan.id} className={selectedPlan === plan.id ? 'border-primary shadow-lg' : ''}>
              <CardContent className="p-8 flex flex-col items-center">
                <div className="text-xl font-bold mb-2">{plan.name}</div>
                <div className="text-muted-foreground mb-4 text-center">{plan.description}</div>
                <div className="mb-2 text-sm line-through text-muted-foreground">{plan.originalPrice}</div>
                <div className="text-3xl font-bold mb-1">KSH {plan.amount}</div>
                <div className="mb-4 text-muted-foreground">/{plan.validDays} days</div>
                <ul className="mb-6 space-y-1 text-sm w-full">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center">
                      <span className="text-primary mr-2">✓</span> {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={selectedPlan === plan.id ? 'default' : 'outline'}
                  className="w-full"
                  onClick={() => setSelectedPlan(plan.id)}
                >
                  {selectedPlan === plan.id ? 'Selected' : 'Select'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        {/* Payment Form */}
        {plan && (
          <div className="mt-10 flex justify-center">
            <form onSubmit={handlePay} className="w-full max-w-md bg-background rounded-xl border p-8 flex flex-col gap-4">
              <div className="flex items-center gap-2 mb-2">
                <CircleDollarSign className="h-6 w-6 text-primary" />
                <span className="font-semibold text-lg">Complete Payment</span>
              </div>
              <div className="text-muted-foreground mb-2">Enter your M-Pesa phone number to complete the subscription</div>
              <div>
                <Label htmlFor="mpesa-phone">M-Pesa Phone Number</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <Input
                    id="mpesa-phone"
                    placeholder="e.g. 07XXXXXXXX"
                    value={phoneNumber}
                    onChange={e => setPhoneNumber(e.target.value)}
                    required
                  />
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Enter the phone number to receive M-Pesa payment request
                </div>
              </div>
              <div className="flex gap-4 mt-4">
                <div className="flex-1">
                  <Label>Amount</Label>
                  <Input value={`KSH ${plan.amount}`} readOnly className="mt-1" />
                </div>
                <div className="flex-1">
                  <Label>Validity</Label>
                  <Input value={`${plan.validDays} days`} readOnly className="mt-1" />
                </div>
              </div>
              <Button type="submit" className="mt-6" disabled={isPaying}>
                {isPaying ? 'Processing...' : 'Pay with M-Pesa'}
              </Button>
              {message && <div className="text-sm text-center mt-2 text-primary">{message}</div>}
              <div className="text-xs text-muted-foreground text-center mt-2">
                After successful payment, your access will be restored immediately
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionPlans; 