
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    
    // Ensure required environment variables are set
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Required environment variables not set');
      return new Response(
        JSON.stringify({ 
          ResultCode: 0,
          ResultDesc: "Callback processed but environment not configured"
        }),
        { headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Create a Supabase client with the admin key
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Parse callback request body
    const callbackData = await req.json();
    console.log('M-Pesa callback data:', JSON.stringify(callbackData));

    // Extract the callback body
    const body = callbackData.Body?.stkCallback;
    
    if (!body) {
      console.error('Invalid callback data structure');
      return new Response(
        JSON.stringify({ 
          ResultCode: 0,
          ResultDesc: "Callback processed but invalid data structure" 
        }),
        { headers: { 'Content-Type': 'application/json' } }
      );
    }

    const merchantRequestId = body.MerchantRequestID;
    const checkoutRequestId = body.CheckoutRequestID;
    const resultCode = body.ResultCode;
    const resultDesc = body.ResultDesc;
    
    // Find payment with matching checkout request ID
    const { data: payments, error: queryError } = await supabase
      .from('payments')
      .select('*')
      .filter('metadata->mpesa_checkout_request_id', 'eq', checkoutRequestId);
    
    if (queryError || !payments || payments.length === 0) {
      console.error('Payment not found for checkout request ID:', checkoutRequestId);
      return new Response(
        JSON.stringify({ 
          ResultCode: 0,
          ResultDesc: "Callback processed but payment not found" 
        }),
        { headers: { 'Content-Type': 'application/json' } }
      );
    }

    const payment = payments[0];
    
    // Process the callback result
    if (resultCode === 0) {
      // Payment successful
      // Extract payment details from the callback
      const callbackItems = body.CallbackMetadata?.Item || [];
      const amount = callbackItems.find(item => item.Name === 'Amount')?.Value;
      const mpesaReceiptNumber = callbackItems.find(item => item.Name === 'MpesaReceiptNumber')?.Value;
      const transactionDate = callbackItems.find(item => item.Name === 'TransactionDate')?.Value;
      const phoneNumber = callbackItems.find(item => item.Name === 'PhoneNumber')?.Value;
      
      // Update payment status to completed and add transaction details
      const { error: updateError } = await supabase
        .from('payments')
        .update({
          status: 'completed',
          transaction_id: mpesaReceiptNumber,
          metadata: {
            ...payment.metadata,
            mpesa_receipt_number: mpesaReceiptNumber,
            mpesa_transaction_date: transactionDate,
            mpesa_phone_number: phoneNumber,
            mpesa_amount: amount,
            mpesa_result_code: resultCode,
            mpesa_result_desc: resultDesc
          }
        })
        .eq('id', payment.id);
      
      if (updateError) {
        console.error('Error updating payment status:', updateError);
      }
      
    } else {
      // Payment failed
      // Update payment status to failed
      await supabase.rpc('update_mpesa_push_status', {
        payment_id: payment.id,
        status: 'failed',
        message: resultDesc
      });
    }

    // Always acknowledge the callback
    return new Response(
      JSON.stringify({ 
        ResultCode: 0,
        ResultDesc: "Callback processed successfully" 
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error processing M-Pesa callback:', error);
    
    // Still acknowledge the callback to prevent retries
    return new Response(
      JSON.stringify({ 
        ResultCode: 0,
        ResultDesc: "Callback processed with errors" 
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }
})
