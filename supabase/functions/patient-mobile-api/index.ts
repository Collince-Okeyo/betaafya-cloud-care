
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
    // Get request params
    const url = new URL(req.url)
    const path = url.pathname.split('/').filter(Boolean)
    
    // Get authorization token from request
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    const token = authHeader.replace('Bearer ', '')
    
    // Create Supabase client with user's JWT
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // Verify and get user
    const { data: { user }, error: userError } = await supabase.auth.getUser(token)
    
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Route: /patient-profile - Get patient profile info using patient email
    if (path[1] === 'patient-profile' && req.method === 'GET') {
      const { data: patientData, error: patientError } = await supabase
        .from('patients')
        .select('*')
        .eq('email', user.email)
        .single()
        
      if (patientError) {
        return new Response(JSON.stringify({ error: 'Patient not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      return new Response(JSON.stringify({ patient: patientData }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Route: /appointments - Get patient appointments
    if (path[1] === 'appointments' && req.method === 'GET') {
      // First get the patient ID from email
      const { data: patientData, error: patientError } = await supabase
        .from('patients')
        .select('id')
        .eq('email', user.email)
        .single()
        
      if (patientError || !patientData) {
        return new Response(JSON.stringify({ error: 'Patient not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      const patientId = patientData.id
      
      // Then get appointments for this patient
      const { data: appointments, error: appointmentsError } = await supabase.rpc(
        'get_patient_appointments',
        { input_patient_id: patientId }
      )
      
      if (appointmentsError) {
        return new Response(JSON.stringify({ error: 'Failed to fetch appointments' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      return new Response(JSON.stringify({ appointments }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Route: /prescriptions - Get patient prescriptions
    if (path[1] === 'prescriptions' && req.method === 'GET') {
      // First get the patient ID from email
      const { data: patientData, error: patientError } = await supabase
        .from('patients')
        .select('id')
        .eq('email', user.email)
        .single()
        
      if (patientError || !patientData) {
        return new Response(JSON.stringify({ error: 'Patient not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      const patientId = patientData.id
      
      // Then get prescriptions for this patient
      const { data: prescriptions, error: prescriptionsError } = await supabase.rpc(
        'get_patient_prescriptions',
        { input_patient_id: patientId }
      )
      
      if (prescriptionsError) {
        return new Response(JSON.stringify({ error: 'Failed to fetch prescriptions' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      return new Response(JSON.stringify({ prescriptions }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Route: /payments - Get patient payments
    if (path[1] === 'payments' && req.method === 'GET') {
      // First get the patient ID from email
      const { data: patientData, error: patientError } = await supabase
        .from('patients')
        .select('id')
        .eq('email', user.email)
        .single()
        
      if (patientError || !patientData) {
        return new Response(JSON.stringify({ error: 'Patient not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      const patientId = patientData.id
      
      // Then get payments for this patient
      const { data: payments, error: paymentsError } = await supabase.rpc(
        'get_patient_payments',
        { input_patient_id: patientId }
      )
      
      if (paymentsError) {
        return new Response(JSON.stringify({ error: 'Failed to fetch payments' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      return new Response(JSON.stringify({ payments }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Route: /payments/:id/complete - Update payment status to complete (simulating mobile payment completion)
    if (path[1] === 'payments' && path[3] === 'complete' && req.method === 'POST') {
      const paymentId = path[2]
      
      // First get the patient ID from email
      const { data: patientData, error: patientError } = await supabase
        .from('patients')
        .select('id')
        .eq('email', user.email)
        .single()
        
      if (patientError || !patientData) {
        return new Response(JSON.stringify({ error: 'Patient not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      const patientId = patientData.id
      
      // First check if this payment belongs to this patient
      const { data: payment, error: paymentError } = await supabase
        .from('payments')
        .select('*')
        .eq('id', paymentId)
        .eq('patient_id', patientId)
        .single()
        
      if (paymentError || !payment) {
        return new Response(JSON.stringify({ error: 'Payment not found or not authorized' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      // Update payment status to completed
      const { data: updatedPayment, error: updateError } = await supabase
        .from('payments')
        .update({ 
          status: 'completed',
          updated_at: new Date().toISOString(),
          transaction_id: `MPESA-${Date.now().toString().substring(7)}`,
          metadata: {
            ...payment.metadata,
            completed_at: new Date().toISOString(),
            payment_method_details: {
              type: 'mobile_money',
              provider: 'mpesa'
            }
          }
        })
        .eq('id', paymentId)
        .eq('patient_id', patientId)
        .select()
        .single()
        
      if (updateError) {
        return new Response(JSON.stringify({ error: 'Failed to update payment status' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      return new Response(JSON.stringify({ payment: updatedPayment }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Route: /diagnostics - Get patient diagnostics
    if (path[1] === 'diagnostics' && req.method === 'GET') {
      // First get the patient ID from email
      const { data: patientData, error: patientError } = await supabase
        .from('patients')
        .select('id')
        .eq('email', user.email)
        .single()
        
      if (patientError || !patientData) {
        return new Response(JSON.stringify({ error: 'Patient not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      const patientId = patientData.id
      
      // Then get diagnostics for this patient
      const { data: diagnostics, error: diagnosticsError } = await supabase.rpc(
        'get_patient_diagnostics',
        { input_patient_id: patientId }
      )
      
      if (diagnosticsError) {
        return new Response(JSON.stringify({ error: 'Failed to fetch diagnostics' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      return new Response(JSON.stringify({ diagnostics }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // If we get here, route was not found
    return new Response(JSON.stringify({ error: 'Not Found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
    
  } catch (error) {
    console.error('Error processing request:', error.message)
    
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
