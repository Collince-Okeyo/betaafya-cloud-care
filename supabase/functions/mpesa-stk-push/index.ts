
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface MpesaAccessTokenResponse {
  access_token: string;
  expires_in: string;
}

interface MpesaStkPushResponse {
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResponseCode: string;
  ResponseDescription: string;
  CustomerMessage: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const mpesaConsumerKey = Deno.env.get('MPESA_CONSUMER_KEY') || '';
    const mpesaConsumerSecret = Deno.env.get('MPESA_CONSUMER_SECRET') || '';
    const mpesaBusinessShortCode = '174379'; // The lipa na mpesa online shortcode
    const mpesaPasskey = 'bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919'; // The lipa na mpesa passkey
    
    // Ensure required environment variables are set
    if (!supabaseUrl || !supabaseServiceKey || !mpesaConsumerKey || !mpesaConsumerSecret) {
      return new Response(
        JSON.stringify({ error: 'Required environment variables not set' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    // Create a Supabase client with the admin key
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Parse request body
    const { paymentId, phoneNumber, amount } = await req.json();
    
    if (!paymentId || !phoneNumber || !amount) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    console.log(`Processing M-Pesa payment: ${paymentId}, ${phoneNumber}, ${amount}`);

    // Get access token from M-Pesa
    const auth = btoa(`${mpesaConsumerKey}:${mpesaConsumerSecret}`);
    const accessTokenResponse = await fetch(
      'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
      {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${auth}`,
        },
      }
    );

    if (!accessTokenResponse.ok) {
      const errorText = await accessTokenResponse.text();
      console.error('M-Pesa access token error:', errorText);
      
      // Update payment status to failed
      await supabase.rpc('update_mpesa_push_status', {
        payment_id: paymentId,
        status: 'failed',
        message: 'Failed to get M-Pesa access token'
      });
      
      return new Response(
        JSON.stringify({ error: 'Failed to get M-Pesa access token' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    const accessTokenData: MpesaAccessTokenResponse = await accessTokenResponse.json();
    const accessToken = accessTokenData.access_token;

    // Prepare STK push request
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, -3);
    const password = btoa(`${mpesaBusinessShortCode}${mpesaPasskey}${timestamp}`);
    
    // Round the amount to a whole number (M-Pesa doesn't accept decimals)
    const roundedAmount = Math.ceil(amount);

    const stkPushData = {
      BusinessShortCode: mpesaBusinessShortCode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: roundedAmount,
      PartyA: phoneNumber,
      PartyB: mpesaBusinessShortCode,
      PhoneNumber: phoneNumber,
      CallBackURL: `${supabaseUrl}/functions/v1/mpesa-callback`,
      AccountReference: `BETAAFYA-${paymentId.substring(0, 8)}`,
      TransactionDesc: 'BetaAfya Healthcare Payment'
    };

    console.log('STK push data:', JSON.stringify(stkPushData));

    // Make STK push request
    const stkPushResponse = await fetch(
      'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(stkPushData),
      }
    );

    const stkResponseText = await stkPushResponse.text();
    console.log('STK push response:', stkResponseText);

    if (!stkPushResponse.ok) {
      // Update payment status to failed
      await supabase.rpc('update_mpesa_push_status', {
        payment_id: paymentId,
        status: 'failed',
        message: `STK push failed: ${stkResponseText}`
      });
      
      return new Response(
        JSON.stringify({ error: `STK push failed: ${stkResponseText}` }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    let stkResponseData: MpesaStkPushResponse;
    try {
      stkResponseData = JSON.parse(stkResponseText);
    } catch (e) {
      console.error('Error parsing STK response:', e);
      
      // Update payment status to failed
      await supabase.rpc('update_mpesa_push_status', {
        payment_id: paymentId,
        status: 'failed',
        message: 'Error parsing STK response'
      });
      
      return new Response(
        JSON.stringify({ error: 'Error parsing STK response' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    // Check if STK push was successful
    if (stkResponseData.ResponseCode !== '0') {
      // Update payment status to failed
      await supabase.rpc('update_mpesa_push_status', {
        payment_id: paymentId,
        status: 'failed',
        message: stkResponseData.ResponseDescription
      });
      
      return new Response(
        JSON.stringify({ 
          error: stkResponseData.ResponseDescription,
          details: stkResponseData
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    // Update payment with checkout details
    const { data: paymentData, error: updateError } = await supabase
      .from('payments')
      .update({
        metadata: {
          mpesa_merchant_request_id: stkResponseData.MerchantRequestID,
          mpesa_checkout_request_id: stkResponseData.CheckoutRequestID,
          mpesa_push_status: 'pending',
          phone_number: phoneNumber,
          amount: roundedAmount
        }
      })
      .eq('id', paymentId)
      .select();

    if (updateError) {
      console.error('Error updating payment:', updateError);
      
      // Still return success since STK push was sent
      return new Response(
        JSON.stringify({ 
          success: true,
          message: 'STK push sent but payment record update failed',
          details: stkResponseData
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Return success response
    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'STK push sent successfully',
        details: stkResponseData
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error processing request:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'An unexpected error occurred' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
})
