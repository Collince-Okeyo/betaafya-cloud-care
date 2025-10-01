
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

interface MpesaPaymentProps {
  paymentId: string;
  amount: number;
  onSuccess: () => void;
}

const MpesaPayment: React.FC<MpesaPaymentProps> = ({ paymentId, amount, onSuccess }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPushSent, setIsPushSent] = useState(false);

  const formatPhoneNumber = (number: string) => {
    // Remove any non-digit characters
    let cleaned = number.replace(/\D/g, '');
    
    // If it starts with '0', replace with '254'
    if (cleaned.startsWith('0')) {
      cleaned = '254' + cleaned.substring(1);
    }
    
    // If it doesn't start with '254', add it
    if (!cleaned.startsWith('254')) {
      cleaned = '254' + cleaned;
    }
    
    return cleaned;
  };

  const handleSubmit = async () => {
    if (!phoneNumber.trim()) {
      setError('Phone number is required');
      return;
    }
    
    const formattedNumber = formatPhoneNumber(phoneNumber);
    
    if (formattedNumber.length !== 12 || !formattedNumber.startsWith('254')) {
      setError('Please enter a valid Kenyan phone number');
      return;
    }
    
    setError(null);
    setIsSubmitting(true);
    
    try {
      // First update the payment record with the phone number
      const { error: updateError } = await supabase
        .from('payments')
        .update({
          metadata: {
            phone_number: formattedNumber,
            payment_method: 'mpesa',
            amount: amount
          }
        })
        .eq('id', paymentId);
      
      if (updateError) throw updateError;
      
      // Use the correct function for M-Pesa integration
      const { data, error: functionError } = await supabase.functions.invoke('process-mpesa-payment', {
        body: {
          paymentId,
          phoneNumber: formattedNumber,
          amount
        }
      });
      
      if (functionError) throw functionError;
      
      if (data && data.error) {
        throw new Error(data.error);
      }
      
      setIsPushSent(true);
      toast({
        title: 'M-Pesa request sent',
        description: 'Please check your phone for the M-Pesa prompt and enter your PIN',
      });
      
      // Start checking for payment status
      checkPaymentStatus();
      
    } catch (err: any) {
      console.error('Error initiating M-Pesa payment:', err);
      setError(err.message || 'Failed to initiate M-Pesa payment');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const checkPaymentStatus = async () => {
    setIsCheckingStatus(true);
    
    try {
      // Check the payment status every 5 seconds for up to a minute
      let attempts = 0;
      const maxAttempts = 12;
      
      const checkStatus = async () => {
        if (attempts >= maxAttempts) {
          setIsCheckingStatus(false);
          return;
        }
        
        attempts++;
        
        const { data, error } = await supabase
          .from('payments')
          .select('status, metadata')
          .eq('id', paymentId)
          .single();
        
        if (error) throw error;
        
        if (data.status === 'completed') {
          setIsCheckingStatus(false);
          toast({
            title: 'Payment successful',
            description: 'Your M-Pesa payment has been received',
          });
          onSuccess();
          return;
        } else if (data.status === 'failed') {
          setIsCheckingStatus(false);
          setError('Payment failed: ' + (data.metadata?.mpesa_push_message || 'Unknown error'));
          return;
        }
        
        // Continue checking
        setTimeout(checkStatus, 5000);
      };
      
      checkStatus();
      
    } catch (err: any) {
      console.error('Error checking payment status:', err);
      setIsCheckingStatus(false);
      setError('Error checking payment status');
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      <div className="space-y-2">
        <Label htmlFor="phone">M-Pesa Phone Number</Label>
        <Input
          id="phone"
          placeholder="e.g., 07XXXXXXXX or 254XXXXXXXXX"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          disabled={isSubmitting || isCheckingStatus || isPushSent}
        />
        <p className="text-sm text-muted-foreground">
          Enter the phone number to receive the M-Pesa payment request
        </p>
      </div>
      
      <div className="flex justify-end">
        {isCheckingStatus ? (
          <Button disabled className="gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Checking payment status...
          </Button>
        ) : isPushSent ? (
          <Button onClick={checkPaymentStatus} className="gap-2">
            Check Payment Status
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Pay with M-Pesa
          </Button>
        )}
      </div>
      
      {isPushSent && (
        <Alert>
          <AlertTitle>M-Pesa request sent</AlertTitle>
          <AlertDescription>
            A push notification has been sent to your phone. Please enter your M-Pesa PIN to complete the payment.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default MpesaPayment;
