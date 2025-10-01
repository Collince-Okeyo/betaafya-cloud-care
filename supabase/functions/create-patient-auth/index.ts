
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Check that we have our environment variables
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Missing environment variables for Supabase')
      return new Response(
        JSON.stringify({ error: 'Server configuration error: Missing environment variables' }), 
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500
        }
      )
    }

    // Initialize Supabase client with service role key - IMPORTANT: Use service role for admin operations
    const supabaseAdmin = createClient(
      supabaseUrl,
      supabaseServiceKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Parse request body
    let body;
    try {
      body = await req.json();
      console.log('Request body:', JSON.stringify(body));
    } catch (parseError) {
      console.error('Error parsing request body:', parseError);
      return new Response(
        JSON.stringify({ error: 'Invalid request body' }), 
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        }
      )
    }

    const { patientId, email, firstName, lastName } = body;

    // Validate required parameters
    if (!patientId || !email || !firstName || !lastName) {
      const missing = [];
      if (!patientId) missing.push('patientId');
      if (!email) missing.push('email');
      if (!firstName) missing.push('firstName');
      if (!lastName) missing.push('lastName');
      
      console.error('Missing required parameters:', missing.join(', '));
      return new Response(
        JSON.stringify({ error: `Missing required parameters: ${missing.join(', ')}` }), 
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        }
      )
    }

    console.log(`Creating patient auth for: ${firstName} ${lastName} (${email})`);

    // Generate a random password
    const tempPassword = Math.random().toString(36).slice(-10);

    // Check if user already exists
    let existingUser;
    try {
      const { data, error } = await supabaseAdmin.auth.admin.getUserByEmail(email);
      
      if (error) {
        // Only log the error if it's not a "not found" error
        if (!error.message.includes('not found')) {
          console.error('Error searching for existing user:', error);
          // Continue with user creation attempt if it's just "user not found"
        }
      } else {
        existingUser = data;
        console.log('Existing user found:', existingUser);
      }
    } catch (searchError) {
      console.error('Exception searching for user:', searchError);
      // Continue with user creation attempt
    }
    
    let authData;
    if (existingUser) {
      // User already exists, update metadata
      console.log('User already exists, updating metadata');
      try {
        const { data, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
          existingUser.id,
          {
            user_metadata: {
              first_name: firstName,
              last_name: lastName,
              role: 'patient'
            }
          }
        );
        
        if (updateError) {
          console.error('Error updating existing user:', updateError);
          return new Response(
            JSON.stringify({ error: `Failed to update user: ${updateError.message}` }), 
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 500
            }
          )
        }
        
        authData = data;
        console.log('Existing user updated:', authData);
      } catch (updateError) {
        console.error('Exception updating user:', updateError);
        return new Response(
          JSON.stringify({ error: `Error updating existing user: ${updateError.message}` }), 
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500
          }
        )
      }
    } else {
      try {
        // Create new auth user with email confirmation
        console.log('Creating new auth user with password:', tempPassword);
        const { data, error } = await supabaseAdmin.auth.admin.createUser({
          email,
          password: tempPassword,
          email_confirm: true, // Auto-confirm the email
          user_metadata: {
            first_name: firstName,
            last_name: lastName,
            role: 'patient'
          }
        });

        if (error) {
          console.error('Error creating auth user:', error);
          return new Response(
            JSON.stringify({ error: `Failed to create user: ${error.message}` }), 
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 500
            }
          )
        }
        
        authData = data;
        console.log('Auth user created successfully:', authData);
      } catch (createError) {
        console.error('Exception creating auth user:', createError);
        return new Response(
          JSON.stringify({ error: `Database error creating new user: ${createError.message}` }), 
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500
          }
        )
      }
    }

    // Skip portal access record creation if we couldn't create the auth user
    if (!authData || !authData.user) {
      console.error('No auth data available for portal access creation');
      return new Response(
        JSON.stringify({ 
          error: 'Failed to create or update authentication user',
        }), 
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500
        }
      )
    }

    // Create portal access record using database function
    let portalData = null;
    let portalError = null;
    try {
      console.log('Creating portal access record');
      const { data: portalResult, error: portalCreationError } = await supabaseAdmin.rpc(
        'create_patient_auth_account',
        {
          p_patient_id: patientId,
          p_email: email,
          p_first_name: firstName,
          p_last_name: lastName
        }
      );

      if (portalCreationError) {
        console.error('Error creating portal access:', portalCreationError);
        portalError = portalCreationError;
        // Continue since we already created the auth user
      } else {
        console.log('Portal access record created:', portalResult);
        portalData = portalResult;
      }
    } catch (error) {
      console.error('Exception creating portal access:', error);
      portalError = error;
      // Continue since we already created the auth user
    }

    // Send welcome email with password
    let emailSent = false;
    let emailError = null;
    
    try {
      console.log('Sending welcome email with temp password:', tempPassword);
      
      // Check that we have RESEND_API_KEY
      const resendApiKey = Deno.env.get('RESEND_API_KEY');
      if (!resendApiKey) {
        throw new Error('RESEND_API_KEY environment variable is not set');
      }
      
      const emailResult = await supabaseAdmin.functions.invoke(
        'send-portal-access-email',
        {
          body: {
            patientName: `${firstName} ${lastName}`,
            patientEmail: email,
            username: email,
            password: tempPassword,
            portalUrl: 'https://patient-portal.example.com' // Update this with your actual portal URL
          }
        }
      );

      if (emailResult.error) {
        console.error('Error sending email:', emailResult.error);
        emailError = emailResult.error;
      } else {
        console.log('Welcome email response:', emailResult.data);
        emailSent = emailResult.data?.emailSent || false;
      }
    } catch (emailErr) {
      console.error('Exception when sending email:', emailErr);
      emailError = emailErr;
    }

    return new Response(
      JSON.stringify({ 
        message: 'Patient authentication account created successfully',
        user: authData.user,
        portalData,
        portalError: portalError ? portalError.message : null,
        emailSent,
        emailError: emailError ? emailError.message : null
      }), 
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Unhandled error in create-patient-auth function:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'An unknown error occurred' }), 
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})
