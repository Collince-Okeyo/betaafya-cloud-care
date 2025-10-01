
-- Enhance the check_patient_hospital_access function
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

-- Let's actually ensure our existing policy works by modifying it slightly
DROP POLICY IF EXISTS "Staff can create payments for patients" ON public.payments;
CREATE POLICY "Staff can create payments for patients" 
ON public.payments
FOR INSERT
TO authenticated
WITH CHECK (
  public.check_patient_hospital_access(patient_id, auth.uid())
);

-- Let's create/ensure we have functions for direct secure access to patient data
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
