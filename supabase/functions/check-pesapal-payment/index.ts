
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
    
    // Get request body
    const { transactionId } = await req.json()
    
    // Validate required parameters
    if (!transactionId) {
      throw new Error('Missing transaction ID')
    }
    
    // Get payment details from database
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .select('*')
      .eq('transaction_id', transactionId)
      .single()
    
    if (paymentError || !payment) {
      throw new Error(`Payment not found for transaction ID: ${transactionId}`)
    }
    
    // Get PesaPal OAuth token
    const token = await getPesapalToken(pesapalConsumerKey, pesapalConsumerSecret)
    
    if (!token) {
      throw new Error('Failed to obtain PesaPal authentication token')
    }
    
    // Check payment status with PesaPal
    const statusResponse = await checkPaymentStatus(token, transactionId)
    
    if (!statusResponse || !statusResponse.payment_status_description) {
      throw new Error('Failed to get valid payment status from PesaPal')
    }
    
    // Map PesaPal status to our application status
    let paymentStatus
    switch (statusResponse.payment_status_description.toLowerCase()) {
      case 'completed':
        paymentStatus = 'completed'
        break
      case 'failed':
        paymentStatus = 'failed'
        break
      case 'refunded':
        paymentStatus = 'refunded'
        break
      default:
        paymentStatus = 'pending'
    }
    
    // Update payment status in database if it has changed
    if (payment.status !== paymentStatus) {
      await supabase
        .from('payments')
        .update({ 
          status: paymentStatus,
          updated_at: new Date().toISOString(),
          metadata: {
            ...payment.metadata,
            pesapal_status_check_time: new Date().toISOString(),
            pesapal_status: statusResponse.payment_status_description,
            pesapal_status_code: statusResponse.payment_status_code,
            pesapal_payment_method: statusResponse.payment_method,
            pesapal_payment_account: statusResponse.payment_account
          }
        })
        .eq('id', payment.id)
    }
    
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          payment_id: payment.id,
          transaction_id: transactionId,
          status: paymentStatus,
          pesapal_status: statusResponse.payment_status_description,
          payment_method: statusResponse.payment_method || payment.payment_method,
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
  } catch (error) {
    console.error('Error checking PesaPal payment status:', error.message)
    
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
