
-- Drop the conflicting function signature to resolve overloading
DROP FUNCTION IF EXISTS public.create_patient_referral(p_patient_id uuid, p_referring_doctor text, p_receiving_hospital text, p_referral_reason text, p_urgency text, p_referral_type text, p_referral_notes text, p_specialty_needed text, p_shared_medical_history boolean, p_shared_prescriptions boolean, p_shared_diagnostics boolean, p_additional_instructions text, p_patient_requirements text);

-- Keep only the function that returns UUID and matches our parameter order
-- This function should already exist based on the Supabase configuration
