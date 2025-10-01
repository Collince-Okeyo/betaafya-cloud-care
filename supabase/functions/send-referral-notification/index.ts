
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
    const { 
      referralId, 
      patientName, 
      referringDoctor, 
      referringHospitalName, 
      receivingHospitalName,
      referralReason,
      urgency,
      specialtyNeeded
    } = await req.json()
    
    // Validate required parameters
    if (!referralId || !patientName || !referringDoctor || !referringHospitalName || !receivingHospitalName) {
      throw new Error('Missing required parameters')
    }
    
    console.log(`Sending referral notification for referral: ${referralId}`)
    
    // Get receiving hospital admin emails
    const { data: receivingHospitalData, error: receivingHospitalError } = await supabase
      .from('hospitals')
      .select('id, email')
      .eq('name', receivingHospitalName)
      .single()
    
    if (receivingHospitalError) {
      console.error('Error fetching receiving hospital:', receivingHospitalError)
      throw new Error('Failed to fetch receiving hospital details')
    }
    
    // Get referring hospital admin emails
    const { data: referringHospitalData, error: referringHospitalError } = await supabase
      .from('hospitals')
      .select('id, email')
      .eq('name', referringHospitalName)
      .single()
    
    if (referringHospitalError) {
      console.error('Error fetching referring hospital:', referringHospitalError)
      throw new Error('Failed to fetch referring hospital details')
    }
    
    // Get admin emails for both hospitals
    const { data: receivingAdmins, error: receivingAdminsError } = await supabase
      .from('profiles')
      .select('email, first_name, last_name')
      .eq('hospital_id', receivingHospitalData.id)
      .eq('role', 'admin')
    
    const { data: referringAdmins, error: referringAdminsError } = await supabase
      .from('profiles')
      .select('email, first_name, last_name')
      .eq('hospital_id', referringHospitalData.id)
      .eq('role', 'admin')
    
    if (receivingAdminsError || referringAdminsError) {
      console.error('Error fetching admin emails:', receivingAdminsError || referringAdminsError)
      throw new Error('Failed to fetch admin emails')
    }
    
    const emailPromises = []
    
    // Send email to receiving hospital admins
    if (receivingAdmins && receivingAdmins.length > 0) {
      for (const admin of receivingAdmins) {
        const emailPromise = fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Hospital Referrals <no-reply@hospital-system.com>',
            to: admin.email,
            subject: `New Patient Referral Received - ${urgency === 'urgent' || urgency === 'emergency' ? 'URGENT' : 'Routine'}`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
                <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
                  <h1 style="color: #3b82f6; margin-bottom: 5px;">New Patient Referral</h1>
                  <p style="color: #64748b; font-size: 16px;">Incoming referral to your hospital</p>
                </div>
                
                <div style="padding: 20px 0;">
                  <p>Dear ${admin.first_name} ${admin.last_name},</p>
                  
                  <p>Your hospital (${receivingHospitalName}) has received a new patient referral${urgency === 'urgent' || urgency === 'emergency' ? ' marked as <strong style="color: #ef4444;">URGENT</strong>' : ''}.</p>
                  
                  <h2 style="color: #3b82f6; font-size: 18px; margin-top: 20px;">Referral Details</h2>
                  <div style="background-color: #f8fafc; padding: 15px; border-radius: 5px; margin: 10px 0;">
                    <p style="margin: 5px 0;"><strong>Patient:</strong> ${patientName}</p>
                    <p style="margin: 5px 0;"><strong>Referring Doctor:</strong> ${referringDoctor}</p>
                    <p style="margin: 5px 0;"><strong>From Hospital:</strong> ${referringHospitalName}</p>
                    <p style="margin: 5px 0;"><strong>Specialty Needed:</strong> ${specialtyNeeded || 'General'}</p>
                    <p style="margin: 5px 0;"><strong>Urgency:</strong> <span style="color: ${urgency === 'urgent' || urgency === 'emergency' ? '#ef4444' : '#059669'}; font-weight: bold;">${urgency.charAt(0).toUpperCase() + urgency.slice(1)}</span></p>
                    <p style="margin: 5px 0;"><strong>Reason:</strong> ${referralReason}</p>
                  </div>
                  
                  <p style="margin-top: 20px;">Please review this referral in your hospital management system and take appropriate action.</p>
                  
                  <div style="margin-top: 30px; text-align: center;">
                    <a href="${supabaseUrl.replace('//', '//dashboard.')}/referrals" style="background-color: #3b82f6; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; font-weight: bold;">View Referral</a>
                  </div>
                </div>
                
                <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; font-size: 14px; color: #64748b;">
                  <p>This is an automated notification from the Hospital Management System.</p>
                  <p>Referral ID: ${referralId}</p>
                </div>
              </div>
            `,
          }),
        })
        emailPromises.push(emailPromise)
      }
    }
    
    // Send confirmation email to referring hospital admins
    if (referringAdmins && referringAdmins.length > 0) {
      for (const admin of referringAdmins) {
        const emailPromise = fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Hospital Referrals <no-reply@hospital-system.com>',
            to: admin.email,
            subject: `Referral Sent Confirmation - ${patientName}`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
                <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
                  <h1 style="color: #059669; margin-bottom: 5px;">Referral Sent Successfully</h1>
                  <p style="color: #64748b; font-size: 16px;">Patient referral confirmation</p>
                </div>
                
                <div style="padding: 20px 0;">
                  <p>Dear ${admin.first_name} ${admin.last_name},</p>
                  
                  <p>A patient referral has been successfully sent from your hospital (${referringHospitalName}) to ${receivingHospitalName}.</p>
                  
                  <h2 style="color: #059669; font-size: 18px; margin-top: 20px;">Referral Details</h2>
                  <div style="background-color: #f0fdf4; padding: 15px; border-radius: 5px; margin: 10px 0;">
                    <p style="margin: 5px 0;"><strong>Patient:</strong> ${patientName}</p>
                    <p style="margin: 5px 0;"><strong>Referring Doctor:</strong> ${referringDoctor}</p>
                    <p style="margin: 5px 0;"><strong>To Hospital:</strong> ${receivingHospitalName}</p>
                    <p style="margin: 5px 0;"><strong>Specialty Needed:</strong> ${specialtyNeeded || 'General'}</p>
                    <p style="margin: 5px 0;"><strong>Urgency:</strong> <span style="color: ${urgency === 'urgent' || urgency === 'emergency' ? '#ef4444' : '#059669'}; font-weight: bold;">${urgency.charAt(0).toUpperCase() + urgency.slice(1)}</span></p>
                    <p style="margin: 5px 0;"><strong>Reason:</strong> ${referralReason}</p>
                  </div>
                  
                  <p style="margin-top: 20px;">The receiving hospital has been notified and should respond accordingly. You can track the status of this referral in your management system.</p>
                  
                  <div style="margin-top: 30px; text-align: center;">
                    <a href="${supabaseUrl.replace('//', '//dashboard.')}/referrals" style="background-color: #059669; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; font-weight: bold;">View Referral Status</a>
                  </div>
                </div>
                
                <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; font-size: 14px; color: #64748b;">
                  <p>This is an automated confirmation from the Hospital Management System.</p>
                  <p>Referral ID: ${referralId}</p>
                </div>
              </div>
            `,
          }),
        })
        emailPromises.push(emailPromise)
      }
    }
    
    // Wait for all emails to be sent
    const emailResults = await Promise.allSettled(emailPromises)
    
    // Log results
    emailResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        console.log(`Email ${index + 1} sent successfully`)
      } else {
        console.error(`Email ${index + 1} failed:`, result.reason)
      }
    })
    
    return new Response(
      JSON.stringify({
        success: true,
        message: `Referral notifications sent successfully`,
        emailsSent: emailResults.filter(r => r.status === 'fulfilled').length,
        totalEmails: emailResults.length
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
    console.error('Error sending referral notification:', error.message)
    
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
