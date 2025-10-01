
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// PesaPal API endpoints - using the sandbox URLs
const PESAPAL_AUTH_URL = "https://cybqa.pesapal.com/pesapalv3/api/Auth/RequestToken";
const PESAPAL_STATUS_URL = "https://cybqa.pesapal.com/pesapalv3/api/Transactions/GetTransactionStatus";

// Function to get PesaPal OAuth token
async function getPesapalToken(consumerKey: string, consumerSecret: string) {
  try {
    const response = await fetch(PESAPAL_AUTH_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        consumer_key: consumerKey,
        consumer_secret: consumerSecret
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get PesaPal token: ${response.status} ${errorText}`);
    }
    
    const data = await response.json();
    return data.token;
  } catch (error) {
    console.error('Error getting PesaPal token:', error);
    throw error;
  }
}

// Function to check payment status from PesaPal
async function checkPaymentStatus(token: string, orderTrackingId: string) {
  try {
    const response = await fetch(`${PESAPAL_STATUS_URL}?orderTrackingId=${orderTrackingId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to check payment status: ${response.status} ${errorText}`);
    }
    
    const data = await response.json();
    console.log('PesaPal status response:', data);
    return data;
  } catch (error) {
    console.error('Error checking PesaPal payment status:', error);
    throw error;
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }
  
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    const pesapalConsumerKey = Deno.env.get('PESAPAL_CONSUMER_KEY') ?? 'qkio1BGGYAXTu2JOfm7XSXNruoZsrqEW'
    const pesapalConsumerSecret = Deno.env.get('PESAPAL_CONSUMER_SECRET') ?? 'osGQ364R49cXKeOYSpaOnT++rHs='
    
    // Check for required env variables
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables')
    }
    
    // Create Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // Extract parameters from URL or request body
    const url = new URL(req.url);
    const orderTrackingId = url.searchParams.get('OrderTrackingId');
    const merchantReference = url.searchParams.get('MerchantReference');
    
    // If request doesn't have query params, try to parse from body
    let requestBody = {};
    if (!orderTrackingId || !merchantReference) {
      const contentType = req.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        requestBody = await req.json();
      } else if (contentType.includes('application/x-www-form-urlencoded')) {
        const formData = await req.formData();
        requestBody = Object.fromEntries(formData.entries());
      }
    }
    
    // Get tracking ID from either query params or body
    const trackingId = orderTrackingId || 
                       requestBody.OrderTrackingId || 
                       requestBody.orderTrackingId;
                       
    const reference = merchantReference || 
                      requestBody.MerchantReference || 
                      requestBody.merchantReference;
    
    if (!trackingId) {
      throw new Error('Missing OrderTrackingId in callback request');
    }
    
    console.log(`Processing callback for order tracking ID: ${trackingId}`);
    
    // Get PesaPal OAuth token
    const token = await getPesapalToken(pesapalConsumerKey, pesapalConsumerSecret);
    
    if (!token) {
      throw new Error('Failed to obtain PesaPal authentication token');
    }
    
    // Check payment status with PesaPal
    const statusResponse = await checkPaymentStatus(token, trackingId);
    
    if (!statusResponse || !statusResponse.payment_status_description) {
      throw new Error('Failed to get valid payment status from PesaPal');
    }
    
    // Map PesaPal status to our application status
    let paymentStatus;
    switch (statusResponse.payment_status_description.toLowerCase()) {
      case 'completed':
        paymentStatus = 'completed';
        break;
      case 'failed':
        paymentStatus = 'failed';
        break;
      case 'refunded':
        paymentStatus = 'refunded';
        break;
      default:
        paymentStatus = 'pending';
    }
    
    // Find payment with this transaction ID
    const { data: payments, error: findError } = await supabase
      .from('payments')
      .select('id, metadata')
      .eq('transaction_id', trackingId);
    
    if (findError || !payments || payments.length === 0) {
      throw new Error(`Payment not found for transaction ID: ${trackingId}`);
    }
    
    // Update payment status in database
    const payment = payments[0];
    const { error: updateError } = await supabase
      .from('payments')
      .update({ 
        status: paymentStatus,
        updated_at: new Date().toISOString(),
        metadata: {
          ...payment.metadata,
          pesapal_callback_time: new Date().toISOString(),
          pesapal_status: statusResponse.payment_status_description,
          pesapal_status_code: statusResponse.payment_status_code,
          pesapal_payment_method: statusResponse.payment_method,
          pesapal_payment_account: statusResponse.payment_account
        }
      })
      .eq('id', payment.id);
    
    if (updateError) {
      throw new Error(`Failed to update payment status: ${updateError.message}`);
    }
    
    console.log(`Successfully updated payment status to ${paymentStatus} for payment ${payment.id}`);
    
    // Determine if this is a redirect back to the app or a server-to-server notification
    const isRedirect = req.headers.get('user-agent')?.includes('Mozilla');
    
    if (isRedirect) {
      // If it's a browser redirect, return a simple page
      return new Response(
        `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Payment Processed</title>
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <style>
              body {
                font-family: Arial, sans-serif;
                text-align: center;
                padding: 40px 20px;
                line-height: 1.6;
              }
              .container {
                max-width: 600px;
                margin: 0 auto;
              }
              .status {
                font-size: 24px;
                margin: 20px 0;
                font-weight: bold;
              }
              .success { color: #28a745; }
              .pending { color: #ffc107; }
              .failed { color: #dc3545; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>Payment ${paymentStatus === 'completed' ? 'Successful' : paymentStatus === 'pending' ? 'Processing' : 'Failed'}</h1>
              <div class="status ${paymentStatus === 'completed' ? 'success' : paymentStatus === 'pending' ? 'pending' : 'failed'}">
                ${statusResponse.payment_status_description}
              </div>
              <p>Thank you for your payment. You may close this window and return to the application.</p>
              <p>Reference: ${reference || 'N/A'}</p>
            </div>
          </body>
        </html>
        `,
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'text/html',
          },
          status: 200,
        }
      );
    } else {
      // If it's a server notification, return a simple success response
      return new Response(
        JSON.stringify({
          success: true,
          message: `Payment status updated to ${paymentStatus}`,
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
  } catch (error) {
    console.error('Error processing PesaPal callback:', error.message);
    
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
    );
  }
})
