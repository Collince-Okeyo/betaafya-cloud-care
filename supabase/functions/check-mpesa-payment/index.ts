import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// MPesa Daraja API URLs
const MPESA_AUTH_URL = "https://sandbox.safaricom.co.ke/oauth/v1/generate";
const MPESA_QUERY_URL = "https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query";

// Function to get MPesa OAuth token
async function getMpesaToken(consumerKey: string, consumerSecret: string) {
  try {
    const credentials = btoa(`${consumerKey}:${consumerSecret}`);
    console.log('Getting MPesa token for status check...');
    
    const response = await fetch(`${MPESA_AUTH_URL}?grant_type=client_credentials`, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${credentials}`,
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Failed to get MPesa token:', response.status, errorText);
      throw new Error(`Failed to get MPesa token: ${response.status} ${errorText}`);
    }
    
    const data = await response.json();
    console.log('MPesa token obtained successfully');
    return data.access_token;
  } catch (error) {
    console.error('Error getting MPesa token:', error);
    throw error;
  }
}

// Function to check MPesa STK Push status
async function checkMpesaSTKStatus(token: string, checkDetails: any) {
  try {
    console.log('Checking MPesa STK status with details:', {
      shortcode: checkDetails.shortcode,
      checkoutRequestId: checkDetails.checkoutRequestId,
    });
    
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
    const password = btoa(`${checkDetails.shortcode}${checkDetails.passkey}${timestamp}`);
    
    const requestBody = {
      BusinessShortCode: checkDetails.shortcode,
      Password: password,
      Timestamp: timestamp,
      CheckoutRequestID: checkDetails.checkoutRequestId
    };
    
    console.log('MPesa STK status check request:', JSON.stringify(requestBody));
    
    const response = await fetch(MPESA_QUERY_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Failed to check STK status:', response.status, errorText);
      throw new Error(`Failed to check STK status: ${response.status} ${errorText}`);
    }
    
    const data = await response.json();
    console.log('MPesa STK status check response:', data);
    return data;
  } catch (error) {
    console.error('Error checking MPesa STK status:', error);
    throw error;
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    console.log('Check MPesa payment status function called');
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    const mpesaConsumerKey = Deno.env.get('MPESA_CONSUMER_KEY') ?? ''
    const mpesaConsumerSecret = Deno.env.get('MPESA_CONSUMER_SECRET') ?? ''
    
    // MPesa configuration - will depend on your Safaricom account
    const mpesaShortcode = "174379" // Your business shortcode
    const mpesaPasskey = "bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919" // Your passkey
    
    // Check for required env variables
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables')
    }
    
    if (!mpesaConsumerKey || !mpesaConsumerSecret) {
      throw new Error('Missing MPesa Daraja API credentials')
    }
    
    // Create Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // Get request body
    const reqData = await req.json();
    console.log('Received payment check request:', reqData);
    
    const { paymentId, checkoutRequestId } = reqData;
    
    // Validate required parameters
    if (!paymentId || !checkoutRequestId) {
      throw new Error('Missing required parameters: paymentId and checkoutRequestId are required')
    }
    
    // Get payment details from database
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .select('*')
      .eq('transaction_id', checkoutRequestId)
      .single()
    
    if (paymentError || !payment) {
      console.error('Payment not found:', paymentError?.message);
      throw new Error(`Payment not found: ${paymentError?.message}`)
    }
    
    console.log('Payment found:', payment);
    
    // Only check payments that are still pending
    if (payment.status !== 'pending') {
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            payment_id: payment.id,
            status: payment.status,
            message: `Payment already has status: ${payment.status}`
          }
        }),
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
          status: 200,
        }
      )
    }
    
    // Get MPesa OAuth token
    const token = await getMpesaToken(mpesaConsumerKey, mpesaConsumerSecret);
    
    if (!token) {
      throw new Error('Failed to obtain MPesa authentication token');
    }
    
    // Check payment status with MPesa
    let paymentStatus = 'pending';
    let resultDesc = 'Status check completed';

    try {
      const mpesaResponse = await checkMpesaSTKStatus(token, {
        shortcode: mpesaShortcode,
        passkey: mpesaPasskey,
        checkoutRequestId: checkoutRequestId
      });
      
      resultDesc = mpesaResponse.ResultDesc || 'Status check completed';
      
      // Determine payment status from MPesa response
      console.log('MPesa response:', mpesaResponse);
      
      if (mpesaResponse.ResultCode === 0) {
        // Check if the transaction was successful
        if (mpesaResponse.ResultDesc.toLowerCase().includes('processed successfully') || 
            mpesaResponse.ResultDesc.toLowerCase().includes('success') ||
            mpesaResponse.ResponseDescription?.toLowerCase().includes('success')) {
          paymentStatus = 'completed';
          console.log('Payment completed successfully:', mpesaResponse.ResultDesc);
        } else {
          paymentStatus = 'failed';
          console.log('Payment failed:', mpesaResponse.ResultDesc);
        }
      } else if (mpesaResponse.ResultCode === 1032 || mpesaResponse.ResultCode === 1037) {
        // 1032 means transaction canceled by user
        // 1037 means timeout
        paymentStatus = 'failed';
        console.log('Payment failed:', mpesaResponse.ResultDesc);
      } else {
        // For any other status, including "transaction being processed", keep as pending
        paymentStatus = 'pending';
        console.log('Payment still pending:', mpesaResponse.ResultDesc);
      }
      
      // Only update statuses if we have a definitive result (completed or failed)
      console.log('Updating payment status to:', paymentStatus);
      
      // First update the payment status
      const { error: updateError } = await supabase
        .from('payments')
        .update({
          status: paymentStatus,
          updated_at: new Date().toISOString(),
          metadata: {
            ...payment.metadata,
            mpesa_check_time: new Date().toISOString(),
            mpesa_result_code: mpesaResponse.ResultCode,
            mpesa_result_desc: mpesaResponse.ResultDesc,
            last_check_response: mpesaResponse
          }
        })
        .eq('id', payment.id);

      if (updateError) {
        console.error('Error updating payment:', updateError);
        throw new Error(`Failed to update payment: ${updateError.message}`);
      }

      console.log('Payment status updated successfully');

      // Then update the token status based on payment status
      if (paymentStatus === 'completed') {
        console.log('Activating token - payment completed');
        const { error: tokenUpdateError } = await supabase
          .from('tokens')
          .update({
            status: 'active',
            updated_at: new Date().toISOString(),
            metadata: {
              ...payment.metadata,
              activated_at: new Date().toISOString(),
              payment_id: payment.id
            }
          })
          .eq('id', payment.metadata.token_id);

        if (tokenUpdateError) {
          console.error('Error activating token:', tokenUpdateError);
          throw new Error(`Failed to activate token: ${tokenUpdateError.message}`);
        }
        console.log('Token activated successfully');
      } else if (paymentStatus === 'failed') {
        // Only revoke token if payment failed
        console.log('Revoking token - payment failed');
        const { error: tokenUpdateError } = await supabase
          .from('tokens')
          .update({
            status: 'revoked',
            updated_at: new Date().toISOString(),
            metadata: {
              ...payment.metadata,
              revoked_at: new Date().toISOString(),
              payment_id: payment.id,
              revocation_reason: 'Payment failed'
            }
          })
          .eq('id', payment.metadata.token_id);

        if (tokenUpdateError) {
          console.error('Error revoking token:', tokenUpdateError);
          throw new Error(`Failed to revoke token: ${tokenUpdateError.message}`);
        }
        console.log('Token revoked successfully');
      }
    } catch (error) {
      // Handle the "transaction being processed" error
      if (error.message.includes('500.001.1001')) {
        console.log('Transaction is still being processed by M-Pesa');
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              payment_id: payment.id,
              status: 'pending',
              message: 'Transaction is still being processed'
            }
          }),
          {
            headers: {
              ...corsHeaders,
              'Content-Type': 'application/json',
            },
            status: 200,
          }
        );
      }
      throw error;
    }
    
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          payment_id: payment.id,
          status: paymentStatus,
          message: resultDesc || 'Payment status updated'
        }
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error checking MPesa payment:', error.message);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
        status: 500,
      }
    )
  }
})
