
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }
  
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    const resendApiKey = Deno.env.get('RESEND_API_KEY') ?? ''
    
    // Check for required env variables
    if (!supabaseUrl || !supabaseServiceKey || !resendApiKey) {
      throw new Error('Missing environment variables')
    }
    
    // Create Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // Get request body
    const { patientName, patientEmail, username, password, portalUrl } = await req.json()
    
    // Validate required parameters
    if (!patientName || !patientEmail || !username || !password) {
      throw new Error('Missing required parameters')
    }
    
    // Log the email parameters
    console.log(`Sending portal access email to: ${patientEmail}`)
    
    // Send email with Resend
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Hospital Portal <no-reply@example.com>',
        to: patientEmail,
        subject: 'Your Patient Portal Account Has Been Created',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
            <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
              <h1 style="color: #3b82f6; margin-bottom: 5px;">Patient Portal Access</h1>
              <p style="color: #64748b; font-size: 16px;">Your account has been created</p>
            </div>
            
            <div style="padding: 20px 0;">
              <p>Dear ${patientName},</p>
              
              <p>We're pleased to inform you that your patient portal account has been created. You can now access your medical records, appointments, and more online.</p>
              
              <h2 style="color: #3b82f6; font-size: 18px; margin-top: 20px;">Your Login Credentials</h2>
              <div style="background-color: #f8fafc; padding: 15px; border-radius: 5px; margin: 10px 0;">
                <p style="margin: 5px 0;"><strong>Username:</strong> ${username}</p>
                <p style="margin: 5px 0;"><strong>Temporary Password:</strong> ${password}</p>
                <p style="margin: 5px 0;"><strong>Portal URL:</strong> <a href="${portalUrl}" style="color: #3b82f6;">${portalUrl}</a></p>
              </div>
              
              <p style="font-weight: bold; color: #ef4444; margin-top: 20px;">Important Security Notice:</p>
              <p>For your security, please change your password when you log in for the first time.</p>
              
              <h2 style="color: #3b82f6; font-size: 18px; margin-top: 20px;">What You Can Do in the Patient Portal</h2>
              <ul style="padding-left: 20px;">
                <li>View your medical records</li>
                <li>Check upcoming appointments</li>
                <li>Request prescription refills</li>
                <li>Message your healthcare provider</li>
                <li>Access test results</li>
              </ul>
              
              <div style="margin-top: 30px; text-align: center;">
                <a href="${portalUrl}" style="background-color: #3b82f6; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; font-weight: bold;">Access Patient Portal</a>
              </div>
            </div>
            
            <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; font-size: 14px; color: #64748b;">
              <p>If you need assistance, please contact our support team.</p>
              <p>Thank you for choosing our healthcare services.</p>
            </div>
          </div>
        `,
      }),
    })
    
    const resendData = await resendResponse.json()
    
    // Log the email sending result
    console.log('Email sending result:', resendData)
    
    if (!resendResponse.ok) {
      throw new Error(`Failed to send email: ${JSON.stringify(resendData)}`)
    }
    
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Portal access email sent successfully',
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
    console.error('Error sending portal access email:', error.message)
    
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
