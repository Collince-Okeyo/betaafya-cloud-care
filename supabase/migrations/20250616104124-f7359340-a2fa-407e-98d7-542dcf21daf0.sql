
-- Drop existing functions first
DROP FUNCTION IF EXISTS public.get_patient_referrals(uuid);
DROP FUNCTION IF EXISTS public.get_hospital_incoming_referrals(text);
DROP FUNCTION IF EXISTS public.get_hospital_outgoing_referrals(uuid);

-- Create the missing update_referral function
CREATE OR REPLACE FUNCTION public.update_referral(
  p_referral_id uuid,
  p_referring_doctor text,
  p_receiving_hospital text,
  p_referral_reason text,
  p_urgency text,
  p_referral_type text,
  p_referral_notes text DEFAULT NULL,
  p_specialty_needed text DEFAULT NULL,
  p_shared_medical_history boolean DEFAULT false,
  p_shared_prescriptions boolean DEFAULT false,
  p_shared_diagnostics boolean DEFAULT false,
  p_additional_instructions text DEFAULT NULL,
  p_patient_requirements text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_referral_id UUID;
BEGIN
  -- Update the referral
  UPDATE referrals
  SET 
    referring_doctor = p_referring_doctor,
    receiving_hospital = p_receiving_hospital,
    referral_reason = p_referral_reason,
    urgency = p_urgency,
    referral_type = p_referral_type,
    referral_notes = p_referral_notes,
    specialty_needed = p_specialty_needed,
    shared_medical_history = p_shared_medical_history,
    shared_prescriptions = p_shared_prescriptions,
    shared_diagnostics = p_shared_diagnostics,
    additional_instructions = p_additional_instructions,
    patient_requirements = p_patient_requirements,
    updated_at = now()
  WHERE id = p_referral_id
  RETURNING id INTO v_referral_id;
  
  RETURN v_referral_id;
END;
$function$;

-- Recreate get_patient_referrals function with patient name
CREATE OR REPLACE FUNCTION public.get_patient_referrals(input_patient_id uuid)
RETURNS TABLE(
  id uuid,
  patient_id uuid,
  patient_name text,
  referring_doctor text,
  referring_hospital_id uuid,
  receiving_hospital text,
  referral_reason text,
  urgency text,
  referral_type text,
  referral_notes text,
  specialty_needed text,
  status text,
  shared_medical_history boolean,
  shared_prescriptions boolean,
  shared_diagnostics boolean,
  additional_instructions text,
  patient_requirements text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT 
    r.id,
    r.patient_id,
    (p.first_name || ' ' || p.last_name) as patient_name,
    r.referring_doctor,
    r.referring_hospital_id,
    r.receiving_hospital,
    r.referral_reason,
    r.urgency,
    r.referral_type,
    r.referral_notes,
    r.specialty_needed,
    r.status,
    r.shared_medical_history,
    r.shared_prescriptions,
    r.shared_diagnostics,
    r.additional_instructions,
    r.patient_requirements,
    r.created_at,
    r.updated_at
  FROM referrals r
  JOIN patients p ON r.patient_id = p.id
  WHERE r.patient_id = input_patient_id
  ORDER BY r.created_at DESC;
$function$;

-- Recreate get_hospital_incoming_referrals function with patient name
CREATE OR REPLACE FUNCTION public.get_hospital_incoming_referrals(hospital_name text)
RETURNS TABLE(
  id uuid,
  patient_id uuid,
  patient_name text,
  referring_doctor text,
  referring_hospital_id uuid,
  receiving_hospital text,
  referral_reason text,
  urgency text,
  referral_type text,
  referral_notes text,
  specialty_needed text,
  status text,
  shared_medical_history boolean,
  shared_prescriptions boolean,
  shared_diagnostics boolean,
  additional_instructions text,
  patient_requirements text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT 
    r.id,
    r.patient_id,
    (p.first_name || ' ' || p.last_name) as patient_name,
    r.referring_doctor,
    r.referring_hospital_id,
    r.receiving_hospital,
    r.referral_reason,
    r.urgency,
    r.referral_type,
    r.referral_notes,
    r.specialty_needed,
    r.status,
    r.shared_medical_history,
    r.shared_prescriptions,
    r.shared_diagnostics,
    r.additional_instructions,
    r.patient_requirements,
    r.created_at,
    r.updated_at
  FROM referrals r
  JOIN patients p ON r.patient_id = p.id
  WHERE r.receiving_hospital = hospital_name
  ORDER BY r.created_at DESC;
$function$;

-- Recreate get_hospital_outgoing_referrals function with patient name
CREATE OR REPLACE FUNCTION public.get_hospital_outgoing_referrals(hospital_id uuid)
RETURNS TABLE(
  id uuid,
  patient_id uuid,
  patient_name text,
  referring_doctor text,
  referring_hospital_id uuid,
  receiving_hospital text,
  referral_reason text,
  urgency text,
  referral_type text,
  referral_notes text,
  specialty_needed text,
  status text,
  shared_medical_history boolean,
  shared_prescriptions boolean,
  shared_diagnostics boolean,
  additional_instructions text,
  patient_requirements text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT 
    r.id,
    r.patient_id,
    (p.first_name || ' ' || p.last_name) as patient_name,
    r.referring_doctor,
    r.referring_hospital_id,
    r.receiving_hospital,
    r.referral_reason,
    r.urgency,
    r.referral_type,
    r.referral_notes,
    r.specialty_needed,
    r.status,
    r.shared_medical_history,
    r.shared_prescriptions,
    r.shared_diagnostics,
    r.additional_instructions,
    r.patient_requirements,
    r.created_at,
    r.updated_at
  FROM referrals r
  JOIN patients p ON r.patient_id = p.id
  WHERE r.referring_hospital_id = hospital_id
  ORDER BY r.created_at DESC;
$function$;
