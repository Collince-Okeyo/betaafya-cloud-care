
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
    
    // Get user profile with hospital_id
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('hospital_id, role')
      .eq('id', user.id)
      .single()
      
    if (profileError || !profileData || !profileData.hospital_id) {
      return new Response(JSON.stringify({ error: 'User has no associated hospital' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Check if user has appropriate role
    const allowedRoles = ['admin', 'doctor', 'nurse']
    if (!allowedRoles.includes(profileData.role)) {
      return new Response(JSON.stringify({ error: 'Insufficient permissions' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    const hospitalId = profileData.hospital_id
    
    // Route: /patients - Get all patients for hospital
    if (path[1] === 'patients' && req.method === 'GET' && !path[2]) {
      // Use RPC function to get patients for hospital
      const { data, error } = await supabase.rpc(
        'get_hospital_patients',
        { input_hospital_id: hospitalId }
      )
      
      if (error) throw error
      
      return new Response(JSON.stringify({ patients: data }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Route: /patients/:id - Get specific patient
    if (path[1] === 'patients' && path[2] && req.method === 'GET') {
      const patientId = path[2]
      
      // Use RPC function to get single patient
      const { data, error } = await supabase.rpc(
        'get_patient_by_id',
        { input_patient_id: patientId }
      )
      
      if (error) throw error
      
      if (!data || data.length === 0) {
        return new Response(JSON.stringify({ error: 'Patient not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      return new Response(JSON.stringify({ patient: data[0] }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Route: /patients/:id - Update specific patient
    if (path[1] === 'patients' && path[2] && req.method === 'PUT') {
      const patientId = path[2]
      
      // Parse request body
      const requestData = await req.json()
      
      // Validate that patient belongs to user's hospital
      const { data: checkData, error: checkError } = await supabase.rpc(
        'get_patient_by_id',
        { input_patient_id: patientId }
      )
      
      if (checkError || !checkData || checkData.length === 0) {
        return new Response(JSON.stringify({ error: 'Patient not found or access denied' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      // Update patient
      const { data, error } = await supabase
        .from('patients')
        .update(requestData)
        .eq('id', patientId)
        .select()
        .single()
      
      if (error) throw error
      
      return new Response(JSON.stringify({ patient: data }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Route: /patients/:id/diagnostics - Add a diagnostic
    if (path[1] === 'patients' && path[2] && path[3] === 'diagnostics' && req.method === 'POST') {
      const patientId = path[2]
      
      // Check if user is a doctor
      if (profileData.role !== 'doctor') {
        return new Response(JSON.stringify({ error: 'Only doctors can add diagnostics' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      // Parse request body
      const requestData = await req.json()
      
      // Add diagnostic
      const { data, error } = await supabase.rpc(
        'add_diagnostic',
        {
          input_patient_id: patientId,
          input_diagnosis: requestData.diagnosis,
          input_notes: requestData.notes || null,
          input_test_results: requestData.test_results || null
        }
      )
      
      if (error) throw error
      
      return new Response(JSON.stringify({ diagnostic: data }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Route: /patients/:id/prescriptions - Add a prescription
    if (path[1] === 'patients' && path[2] && path[3] === 'prescriptions' && req.method === 'POST') {
      const patientId = path[2]
      
      // Check if user is a doctor
      if (profileData.role !== 'doctor') {
        return new Response(JSON.stringify({ error: 'Only doctors can add prescriptions' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      // Parse request body
      const requestData = await req.json()
      
      // Add prescription
      const { data, error } = await supabase.rpc(
        'add_prescription',
        {
          input_patient_id: patientId,
          input_medication_name: requestData.medication_name,
          input_dosage: requestData.dosage,
          input_frequency: requestData.frequency,
          input_duration: requestData.duration || null,
          input_instructions: requestData.instructions || null
        }
      )
      
      if (error) throw error
      
      return new Response(JSON.stringify({ prescription: data }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Route: /patients/:id/appointments - Add an appointment
    if (path[1] === 'patients' && path[2] && path[3] === 'appointments' && req.method === 'POST') {
      const patientId = path[2]
      
      // Check if user is a doctor or nurse
      if (profileData.role !== 'doctor' && profileData.role !== 'nurse') {
        return new Response(JSON.stringify({ error: 'Only doctors and nurses can schedule appointments' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      // Parse request body
      const requestData = await req.json()
      
      // Add appointment
      const { data, error } = await supabase.rpc(
        'add_appointment',
        {
          input_patient_id: patientId,
          input_appointment_date: new Date(requestData.appointment_date).toISOString(),
          input_notes: requestData.notes || null,
          input_status: requestData.status || 'scheduled'
        }
      )
      
      if (error) throw error
      
      return new Response(JSON.stringify({ appointment: data }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Route: /patients/:id/appointments/:appointmentId - Update an appointment
    if (path[1] === 'patients' && path[2] && path[3] === 'appointments' && path[4] && req.method === 'PUT') {
      const patientId = path[2]
      const appointmentId = path[4]
      
      // Check if user is a doctor or nurse
      if (profileData.role !== 'doctor' && profileData.role !== 'nurse') {
        return new Response(JSON.stringify({ error: 'Only doctors and nurses can update appointments' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      
      // Parse request body
      const requestData = await req.json()
      
      // Update appointment
      const { data, error } = await supabase
        .from('appointments')
        .update({
          status: requestData.status,
          notes: requestData.notes,
          appointment_date: requestData.appointment_date ? new Date(requestData.appointment_date).toISOString() : undefined,
          updated_at: new Date().toISOString()
        })
        .eq('id', appointmentId)
        .eq('patient_id', patientId)
        .select()
        .single()
      
      if (error) throw error
      
      return new Response(JSON.stringify({ appointment: data }), {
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
