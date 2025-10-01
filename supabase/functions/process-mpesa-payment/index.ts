import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// MPesa Daraja API URLs
const MPESA_AUTH_URL = "https://sandbox.safaricom.co.ke/oauth/v1/generate";
const MPESA_STK_PUSH_URL = "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest";

// Function to get MPesa OAuth token
async function getMpesaToken(consumerKey: string, consumerSecret: string) {
  try {
    // Base64 encode the credentials
    const credentials = btoa(`${consumerKey}:${consumerSecret}`);
    console.log('Getting MPesa token with credentials...');
    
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

// Function to initiate MPesa STK Push
async function initiateMpesaSTKPush(token: string, paymentDetails: any) {
  try {
    console.log('Initiating MPesa STK push with details:', {
      shortcode: paymentDetails.shortcode,
      phoneNumber: paymentDetails.phoneNumber,
      amount: paymentDetails.amount,
      reference: paymentDetails.reference,
    });
    
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
    const password = btoa(`${paymentDetails.shortcode}${paymentDetails.passkey}${timestamp}`);
    
    const requestBody = {
      BusinessShortCode: paymentDetails.shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: paymentDetails.amount,
      PartyA: paymentDetails.phoneNumber,
      PartyB: paymentDetails.shortcode,
      PhoneNumber: paymentDetails.phoneNumber,
      CallBackURL: paymentDetails.callbackUrl,
      AccountReference: paymentDetails.reference,
      TransactionDesc: paymentDetails.description
    };
    
    console.log('MPesa STK push request:', JSON.stringify(requestBody));
    
    const response = await fetch(MPESA_STK_PUSH_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });
    
    const responseText = await response.text();
    console.log('MPesa STK push raw response:', responseText);
    
    if (!response.ok) {
      console.error('Failed to initiate STK push:', response.status, responseText);
      throw new Error(`Failed to initiate STK push: ${response.status} ${responseText}`);
    }
    
    const data = JSON.parse(responseText);
    console.log('MPesa STK push processed response:', data);
    return data;
  } catch (error) {
    console.error('Error initiating MPesa STK push:', error);
    throw error;
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }
  
  try {
    console.log('Process MPesa payment function called');
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    
    // Get MPesa credentials from environment variables
    const mpesaConsumerKey = Deno.env.get('MPESA_CONSUMER_KEY') ?? 'wSgmAIcMj5AwD4x2TGkAuQUSH9dFZUwM'
    const mpesaConsumerSecret = Deno.env.get('MPESA_CONSUMER_SECRET') ?? 'HwZSb9CXF9SjBZkv'
    
    // MPesa configuration - will depend on your Safaricom account
    const mpesaShortcode = "174379" // Your business shortcode
    const mpesaPasskey = "bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919" // Your passkey
    const callbackUrl = `${supabaseUrl}/functions/v1/mpesa-callback` // Your callback URL
    
    console.log('Environment variables loaded:', {
      supabaseUrl: supabaseUrl ? 'Set' : 'Not set',
      supabaseServiceKey: supabaseServiceKey ? 'Set' : 'Not set',
      mpesaConsumerKey: mpesaConsumerKey ? 'Set' : 'Not set',
      mpesaConsumerSecret: mpesaConsumerSecret ? 'Set' : 'Not set',
      callbackUrl
    });
    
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
    console.log('Received payment request:', reqData);
    
    const { paymentId, phoneNumber, amount, email, firstName, lastName, userId } = reqData;
    
    // Validate required parameters
    if (!paymentId || !phoneNumber || !amount || !userId) {
      throw new Error('Missing required parameters: paymentId, phoneNumber, amount, and userId are required')
    }
    
    // Format phone number (ensure it starts with 254)
    let formattedPhoneNumber = phoneNumber.replace(/^\+/, '');
    // Ensure the phone number has the correct format for M-Pesa
    if (!formattedPhoneNumber.startsWith('254')) {
      formattedPhoneNumber = formattedPhoneNumber.startsWith('0') 
        ? '254' + formattedPhoneNumber.substring(1) 
        : '254' + formattedPhoneNumber;
    }
    
    console.log('Formatted phone number:', formattedPhoneNumber);
    
    // First, check if the token exists
    const { data: existingToken, error: tokenError } = await supabase
      .from('tokens')
      .select('*')
      .eq('id', paymentId)
      .is('payment_id', null)  // Only get tokens that don't have a payment yet
      .single();
    
    console.log('Existing token:', existingToken);
    if (tokenError) {
      console.error('Error fetching token:', tokenError);
      if (tokenError.code === 'PGRST116') {
        return new Response(
          JSON.stringify({
            success: false,
            message: 'Token not found or already has a payment'
          }),
          { 
            headers: {
              ...corsHeaders,
              'Content-Type': 'application/json'
            },
            status: 400
          }
        );
      }
      return new Response(
        JSON.stringify({
          success: false,
          message: `Failed to fetch token: ${tokenError.message}`
        }),
        { 
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json'
          },
          status: 500
        }
      );
    }
    
    if (!existingToken) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Token not found or already has a payment'
        }),
        { 
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json'
          },
          status: 400
        }
      );
    }

    // Check if token is already expired
    const validToDate = new Date(existingToken.valid_to);
    if (validToDate < new Date()) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Token has already expired'
        }),
        { 
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json'
          },
          status: 400
        }
      );
    }
    
    // Create payment record
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .insert({
        amount: amount,
        currency: 'KES',
        status: 'pending',
        payment_method: 'mpesa',
        description: 'Token subscription payment',
        patient_id: null, // Use hospital_id as patient_id for token payments
        initiated_by: userId, // Use the authenticated user's ID
        admin_id: userId, // Use the authenticated user's ID
        metadata: {
          email,
          first_name: firstName,
          last_name: lastName,
          phone_number: formattedPhoneNumber,
          token_id: paymentId,
          token_valid_to: existingToken.valid_to,
          token_valid_from: existingToken.valid_from,
          is_token_payment: true // Flag to identify token payments
        }
      })
      .select()
      .single();
    
    if (paymentError) {
      console.error('Error creating payment record:', paymentError);
      return new Response(
        JSON.stringify({
          success: false,
          message: `Failed to create payment record: ${paymentError.message}`
        }),
        { 
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json'
          },
          status: 500
        }
      );
    }
    
    console.log('Payment record created:', payment);
    
    // Update token with payment ID
    const { error: updateTokenError } = await supabase
      .from('tokens')
      .update({ payment_id: payment.id })
      .eq('id', paymentId);
    
    if (updateTokenError) {
      console.error('Error updating token with payment ID:', updateTokenError);
      return new Response(
        JSON.stringify({
          success: false,
          message: `Failed to update token: ${updateTokenError.message}`
        }),
        { 
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json'
          },
          status: 500
        }
      );
    }
    
    // Get MPesa OAuth token
    const mpesaToken = await getMpesaToken(mpesaConsumerKey, mpesaConsumerSecret);
    
    if (!mpesaToken) {
      throw new Error('Failed to obtain MPesa authentication token');
    }
    
    // Generate unique reference
    const reference = `AFH-${payment.id.substring(0, 8)}`;
    
    // Create payment request
    const mpesaPayload = {
      shortcode: mpesaShortcode,
      passkey: mpesaPasskey,
      amount: Math.round(parseFloat(amount)), // MPesa requires whole numbers
      phoneNumber: formattedPhoneNumber,
      reference: reference,
      description: "Token subscription payment",
      callbackUrl: callbackUrl
    };
    
    // Initiate payment with MPesa
    const mpesaResponse = await initiateMpesaSTKPush(mpesaToken, mpesaPayload);
    
    if (!mpesaResponse || !mpesaResponse.CheckoutRequestID) {
      throw new Error('MPesa API did not return a valid checkout request ID');
    }
    
    // Update the payment record with the MPesa checkout request ID
    const { error: updateError } = await supabase
      .from('payments')
      .update({
        transaction_id: mpesaResponse.CheckoutRequestID,
        metadata: {
          ...payment.metadata,
          mpesa_request_time: new Date().toISOString(),
          mpesa_checkout_request_id: mpesaResponse.CheckoutRequestID,
          mpesa_merchant_request_id: mpesaResponse.MerchantRequestID,
          mpesa_phone_number: formattedPhoneNumber,
          mpesa_reference: reference
        }
      })
      .eq('id', payment.id);
    
    if (updateError) {
      console.error('Error updating payment record:', updateError);
      throw new Error(`Error updating payment record: ${updateError.message}`);
    }
    
    return new Response(
      JSON.stringify({
        success: true,
        message: 'M-Pesa STK push initiated successfully',
        data: {
          checkout_request_id: mpesaResponse.CheckoutRequestID,
          merchant_request_id: mpesaResponse.MerchantRequestID,
          response_code: mpesaResponse.ResponseCode,
          response_description: mpesaResponse.ResponseDescription,
          customer_message: mpesaResponse.CustomerMessage
        }
      }),
      { 
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        },
        status: 200
      }
    );
    
  } catch (error) {
    console.error('MPesa payment processing error:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        message: error.message || 'Failed to process M-Pesa payment',
        error: error.stack
      }),
      { 
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        },
        status: 500
      }
    );
  }
});
