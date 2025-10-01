
-- Create function to get user's hospital_id
CREATE OR REPLACE FUNCTION public.get_user_hospital_id(user_id uuid)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT hospital_id FROM public.profiles WHERE id = user_id;
$$;

-- Create a secure function to count appointments for a doctor
CREATE OR REPLACE FUNCTION public.count_doctor_appointments(doctor_uuid uuid)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COUNT(*)::integer 
  FROM public.appointments 
  WHERE doctor_id = doctor_uuid;
$$;

-- Create a secure function to count total patients for a hospital
CREATE OR REPLACE FUNCTION public.count_hospital_patients(hospital_uuid uuid)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COUNT(*)::integer 
  FROM public.patients 
  WHERE hospital_id = hospital_uuid;
$$;

-- Create a secure function to count total appointments for a hospital
CREATE OR REPLACE FUNCTION public.count_hospital_appointments(hospital_uuid uuid)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COUNT(*)::integer 
  FROM public.appointments a
  JOIN public.profiles p ON a.doctor_id = p.id
  WHERE p.hospital_id = hospital_uuid;
$$;
