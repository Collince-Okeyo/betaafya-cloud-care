
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'
import { encode } from 'https://deno.land/std@0.168.0/encoding/base64.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// PesaPal API endpoints - using the sandbox URLs
const PESAPAL_AUTH_URL = "https://cybqa.pesapal.com/pesapalv3/api/Auth/RequestToken";
const PESAPAL_PAYMENT_URL = "https://cybqa.pesapal.com/pesapalv3/api/Transactions/SubmitOrderRequest";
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
    console.log('PesaPal token response:', data);
    return data.token;
  } catch (error) {
    console.error('Error getting PesaPal token:', error);
    throw error;
  }
}

// Function to initiate PesaPal payment
async function initiatePesapalPayment(token: string, paymentDetails: any) {
  try {
    const response = await fetch(PESAPAL_PAYMENT_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paymentDetails)
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to initiate payment: ${response.status} ${errorText}`);
    }
    
    const data = await response.json();
    console.log('PesaPal payment response:', data);
    return data;
  } catch (error) {
    console.error('Error initiating PesaPal payment:', error);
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
    const callbackUrl = Deno.env.get('PESAPAL_CALLBACK_URL') ?? 'https://wjjedshrepvovaipjolz.supabase.co/functions/v1/pesapal-callback'
    const notificationId = Deno.env.get('PESAPAL_NOTIFICATION_ID') ?? 'afyahub-notification'
    
    // Check for required env variables
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables')
    }
    
    // Create Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // Get request body
    const { paymentId, phoneNumber, email, firstName, lastName } = await req.json()
    
    // Validate required parameters
    if (!paymentId || !phoneNumber) {
      throw new Error('Missing required parameters: paymentId and phoneNumber are required')
    }
    
    // Get payment details from database
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .select('*')
      .eq('id', paymentId)
      .single()
    
    if (paymentError || !payment) {
      throw new Error(`Payment not found: ${paymentError?.message}`)
    }
    
    // Get patient details if not provided
    let patientEmail = email;
    let patientFirstName = firstName;
    let patientLastName = lastName;
    
    if (!patientEmail || !patientFirstName || !patientLastName) {
      const { data: patient, error: patientError } = await supabase
        .from('patients')
        .select('first_name, last_name, email')
        .eq('id', payment.patient_id)
        .single()
      
      if (patientError || !patient) {
        throw new Error(`Patient not found: ${patientError?.message}`)
      }
      
      patientEmail = patient.email || 'patient@example.com';
      patientFirstName = patient.first_name || 'Patient';
      patientLastName = patient.last_name || "User";
    }
    
    // Get PesaPal OAuth token
    const token = await getPesapalToken(pesapalConsumerKey, pesapalConsumerSecret);
    
    if (!token) {
      throw new Error('Failed to obtain PesaPal authentication token');
    }
    
    // Generate order ID (must be unique)
    const orderId = `AFH-${payment.id}-${Date.now()}`;
    
    // Create payment request
    const orderDetails = {
      id: orderId,
      currency: payment.currency,
      amount: payment.amount,
      description: payment.description || "Medical services payment",
      callback_url: callbackUrl,
      notification_id: notificationId,
      billing_address: {
        email_address: patientEmail,
        phone_number: phoneNumber,
        first_name: patientFirstName,
        last_name: patientLastName,
        country_code: "KE"
      }
    };
    
    // Initiate payment with PesaPal
    const pesapalResponse = await initiatePesapalPayment(token, orderDetails);
    
    if (!pesapalResponse || !pesapalResponse.redirect_url) {
      throw new Error('PesaPal API did not return a valid redirect URL');
    }
    
    // Update the payment record with the PesaPal order tracking ID
    await supabase
      .from('payments')
      .update({
        transaction_id: pesapalResponse.order_tracking_id,
        metadata: {
          ...payment.metadata,
          pesapal_request_time: new Date().toISOString(),
          pesapal_order_tracking_id: pesapalResponse.order_tracking_id,
          pesapal_merchant_reference: orderId,
          pesapal_phone_number: phoneNumber
        }
      })
      .eq('id', paymentId);
    
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          payment_id: paymentId,
          transaction_id: pesapalResponse.order_tracking_id,
          payment_url: pesapalResponse.redirect_url,
          status: 'PENDING'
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
    console.error('Error processing PesaPal payment:', error.message);
    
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
