import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    console.log('Starting token creation process...');
    
    // Get necessary environment variables
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    
    // Check for required env variables
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables');
    }
    
    // Create Supabase client with admin privileges
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Get request body
    const reqData = await req.json();
    console.log('Request data:', reqData);
    
    const { hospitalId, adminId, amount, validDays, status = 'pending' } = reqData;
    
    // Validate required parameters
    if ((!hospitalId && !adminId) || !amount || validDays === undefined) {
      throw new Error('Missing required parameters: either hospitalId or adminId, amount, and validDays are required');
    }

    if (hospitalId && adminId) {
      throw new Error('Cannot provide both hospitalId and adminId');
    }

    // Calculate valid dates
    const validFrom = new Date().toISOString();
    const validTo = new Date(Date.now() + validDays * 24 * 60 * 60 * 1000).toISOString();
    
    // Create token record directly
    const { data: token, error: tokenError } = await supabase
      .from('tokens')
      .insert({
        hospital_id: hospitalId,
        admin_id: adminId,
        amount: amount,
        valid_days: validDays,
        status: status,
        created_at: validFrom,
        updated_at: validFrom,
        valid_from: validFrom,
        valid_to: validTo,
        created_by: adminId || null
      })
      .select()
      .single();
    
    if (tokenError) {
      console.error('Error creating token:', tokenError);
      throw new Error(`Failed to create token: ${tokenError.message}`);
    }
    
    console.log('Token created successfully:', token);
    
    // Return success response
    return new Response(
      JSON.stringify({
        success: true,
        id: token.id,
        token: token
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
    console.error('Error in token creation process:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        message: error.message || 'Failed to create token',
        error: error.stack || String(error)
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
