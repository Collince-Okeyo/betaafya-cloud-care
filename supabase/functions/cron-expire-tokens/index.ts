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
    console.log('CRON: Starting scheduled token expiration check...');
    
    // Get necessary environment variables
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    
    // Check for required env variables
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables');
    }
    
    // Create Supabase client with admin privileges
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Get current timestamp
    const now = new Date().toISOString();
    console.log('CRON: Current time:', now);
    
    // Find all active tokens that have expired (valid_to <= current time)
    const { data: expiredTokens, error: fetchError } = await supabase
      .from('tokens')
      .select('*')
      .eq('status', 'active')
      .lte('valid_to', now);
    
    if (fetchError) {
      console.error('CRON: Error fetching expired tokens:', fetchError);
      throw new Error(`Failed to fetch expired tokens: ${fetchError.message}`);
    }
    
    console.log(`CRON: Found ${expiredTokens?.length || 0} expired tokens`);
    
    if (!expiredTokens || expiredTokens.length === 0) {
      console.log('CRON: No expired tokens found');
      return new Response(
        JSON.stringify({
          success: true,
          message: 'No expired tokens found',
          expiredCount: 0,
          timestamp: now
        }),
        { 
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json'
          },
          status: 200
        }
      );
    }
    
    // Update all expired tokens to 'expired' status
    const tokenIds = expiredTokens.map(token => token.id);
    const { data: updatedTokens, error: updateError } = await supabase
      .from('tokens')
      .update({ 
        status: 'expired',
        updated_at: now
      })
      .in('id', tokenIds)
      .select('id, hospital_id, admin_id, valid_to');
    
    if (updateError) {
      console.error('CRON: Error updating expired tokens:', updateError);
      throw new Error(`Failed to update expired tokens: ${updateError.message}`);
    }
    
    console.log(`CRON: Successfully expired ${updatedTokens?.length || 0} tokens`);
    
    // Log details of expired tokens for monitoring
    const expiredDetails = updatedTokens?.map(token => ({
      id: token.id,
      hospital_id: token.hospital_id,
      admin_id: token.admin_id,
      valid_to: token.valid_to
    }));
    
    // --- EMAIL NOTIFICATIONS (do not alter expiry logic above) ---
    const resendApiKey = Deno.env.get('RESEND_API_KEY') ?? '';
    if (!resendApiKey) {
      console.error('Missing RESEND_API_KEY, skipping email notifications');
    } else {
      // 1. Notify for tokens expiring in 5 days
      const now = new Date();
      const fiveDaysFromNow = new Date(now);
      fiveDaysFromNow.setDate(now.getDate() + 5);
      const fiveDayIso = fiveDaysFromNow.toISOString().substring(0, 10);
      const { data: expiringTokens } = await supabase
        .from('tokens')
        .select('id, admin_id, hospital_id, valid_to, status, notification_expiry_sent')
        .eq('status', 'active')
        .gte('valid_to', `${fiveDayIso}T00:00:00.000Z`)
        .lte('valid_to', `${fiveDayIso}T23:59:59.999Z`)
        .or('notification_expiry_sent.is.null,notification_expiry_sent.eq.false');
      for (const token of expiringTokens || []) {
        let adminEmail = null;
        if (token.admin_id) {
          const { data: admin } = await supabase.from('users').select('email').eq('id', token.admin_id).single();
          adminEmail = admin?.email;
        } else if (token.hospital_id) {
          const { data: hospital } = await supabase.from('hospitals').select('admin_email').eq('id', token.hospital_id).single();
          adminEmail = hospital?.admin_email;
        }
        if (adminEmail) {
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: 'no-reply@betaafya.com',
              to: adminEmail,
              subject: 'Token Expiry Warning',
              html: `<p>Your token will expire in 5 days. Please renew to avoid service interruption.</p>`,
            }),
          });
          await supabase.from('tokens').update({ notification_expiry_sent: true }).eq('id', token.id);
        }
      }
      // 2. Notify for tokens just expired
      const { data: expiredTokens } = await supabase
        .from('tokens')
        .select('id, admin_id, hospital_id, valid_to, status, notification_expired_sent')
        .eq('status', 'expired')
        .or('notification_expired_sent.is.null,notification_expired_sent.eq.false');
      for (const token of expiredTokens || []) {
        let adminEmail = null;
        if (token.admin_id) {
          const { data: admin } = await supabase.from('users').select('email').eq('id', token.admin_id).single();
          adminEmail = admin?.email;
        } else if (token.hospital_id) {
          const { data: hospital } = await supabase.from('hospitals').select('admin_email').eq('id', token.hospital_id).single();
          adminEmail = hospital?.admin_email;
        }
        if (adminEmail) {
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: 'no-reply@betaafya.com',
              to: adminEmail,
              subject: 'Token Expired',
              html: `<p>Your token has expired. Please renew to restore access.</p>`,
            }),
          });
          await supabase.from('tokens').update({ notification_expired_sent: true }).eq('id', token.id);
        }
      }
    }
    
    return new Response(
      JSON.stringify({
        success: true,
        message: `Successfully expired ${updatedTokens?.length || 0} tokens`,
        expiredCount: updatedTokens?.length || 0,
        expiredTokens: expiredDetails,
        timestamp: now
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
    console.error('CRON: Error in token expiration process:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        message: error.message || 'Failed to expire tokens',
        error: error.stack || String(error),
        timestamp: new Date().toISOString()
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