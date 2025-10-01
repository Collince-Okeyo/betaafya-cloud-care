
-- Create enhanced functions to securely access patient data without recursion
CREATE OR REPLACE FUNCTION public.check_patient_hospital_access(patient_uuid uuid, user_uuid uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM patients pt 
    JOIN profiles pr ON pr.hospital_id = pt.hospital_id
    WHERE pt.id = patient_uuid
    AND pr.id = user_uuid
    AND pt.hospital_id IS NOT NULL
    AND pr.hospital_id IS NOT NULL
  );
$$;

-- Function to get patient's hospital_id
CREATE OR REPLACE FUNCTION public.get_patient_hospital_id(patient_uuid uuid, user_uuid uuid)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT pt.hospital_id
  FROM patients pt
  JOIN profiles pr ON pr.hospital_id = pt.hospital_id
  WHERE pt.id = patient_uuid
  AND pr.id = user_uuid
  LIMIT 1;
$$;
