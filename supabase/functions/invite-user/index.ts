import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface StaffInvitation {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  hospitalId: string;
  adminId: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') as string;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') as string;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Get invitation data from request
    const invitation: StaffInvitation = await req.json();
    const { firstName, lastName, email, role, hospitalId, adminId } = invitation;
    
    // Validate that the role is valid
    const validRoles = ['admin', 'doctor', 'nurse', 'receptionist', 'clinician', 'pharmacist', 'lab_technician', 'mortician', 'staff'];
    if (!validRoles.includes(role)) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `Invalid role: ${role}. Valid roles are: ${validRoles.join(', ')}` 
        }),
        { 
          status: 400, 
          headers: { 'Content-Type': 'application/json', ...corsHeaders } 
        }
      );
    }
    
    // Validate the admin exists and has proper permissions
    const { data: adminData, error: adminError } = await supabase
      .from('profiles')
      .select('role, hospital_id, email, first_name, last_name')
      .eq('id', adminId)
      .single();
      
    if (adminError || !adminData || adminData.role !== 'admin' || adminData.hospital_id !== hospitalId) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Unauthorized: Only hospital admins can invite staff members' 
        }),
        { 
          status: 403, 
          headers: { 'Content-Type': 'application/json', ...corsHeaders } 
        }
      );
    }
    
    // Get hospital info
    const { data: hospitalData, error: hospitalError } = await supabase
      .from('hospitals')
      .select('name')
      .eq('id', hospitalId)
      .single();
      
    if (hospitalError) {
      console.error('Error fetching hospital data:', hospitalError);
      throw hospitalError;
    }
    
    // Generate a random password
    const tempPassword = Math.random().toString(36).slice(-10);
    
    // Create the user in Supabase Auth
    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        first_name: firstName,
        last_name: lastName,
        role: role
      }
    });
    
    if (userError) throw userError;
    
    // Update the user's profile with hospital association using the security definer function
    if (userData.user) {
      // First update necessary fields in the profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ 
          first_name: firstName,
          last_name: lastName
        })
        .eq('id', userData.user.id);
        
      if (profileError) throw profileError;
      
      // Then use the security definer function to update the hospital_id
      const { error: hospitalUpdateError } = await supabase.rpc(
        'update_user_hospital',
        {
          user_id: userData.user.id,
          new_hospital_id: hospitalId
        }
      );
      
      if (hospitalUpdateError) throw hospitalUpdateError;
      
      // Send invitation email
      const adminName = `${adminData.first_name || ''} ${adminData.last_name || ''}`.trim();
      const hospitalName = hospitalData?.name || 'our hospital';
      
      // Get role display name
      const roleDisplayMap: Record<string, string> = {
        doctor: 'Doctor',
        nurse: 'Nurse',
        clinical_officer: 'Clinical Officer',
        receptionist: 'Receptionist',
        mortician: 'Mortuary Attendant',
        lab_technician: 'Lab Technician',
        admin: 'Administrator'
      };
      const roleDisplay = roleDisplayMap[role] || role;
      
      // Send email through Supabase
      await supabase.auth.admin.sendInviteEmail({
        email: email,
        data: {
          hospital_name: hospitalName,
          admin_name: adminName,
          temp_password: tempPassword,
          role: roleDisplay,
          login_url: `${req.headers.get('origin') || Deno.env.get('PUBLIC_URL') || 'https://betaafya.com'}`
        }
      });
    }
    
    // Send successful response with the temporary password
    return new Response(
      JSON.stringify({ success: true, tempPassword }),
      { 
        status: 200, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
    
  } catch (error) {
    console.error('Error in invite-user function:', error);
    
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});
