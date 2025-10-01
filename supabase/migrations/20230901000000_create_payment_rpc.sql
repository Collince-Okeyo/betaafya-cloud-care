
-- Create a dedicated RPC function for patient payments to prevent recursion issues
CREATE OR REPLACE FUNCTION public.get_patient_payments(input_patient_id uuid)
RETURNS TABLE(id uuid, patient_id uuid, amount numeric, currency text, description text, transaction_id text, payment_method text, initiated_by uuid, initiator_name text, status payment_status, created_at timestamp with time zone, updated_at timestamp with time zone, metadata jsonb)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
    SELECT 
        p.id,
        p.patient_id,
        p.amount,
        p.currency,
        p.description,
        p.transaction_id,
        p.payment_method,
        p.initiated_by,
        (pr.first_name || ' ' || pr.last_name) as initiator_name,
        p.status,
        p.created_at,
        p.updated_at,
        p.metadata
    FROM payments p
    JOIN profiles pr ON p.initiated_by = pr.id
    JOIN patients pt ON p.patient_id = pt.id
    JOIN profiles staff ON staff.hospital_id = pt.hospital_id
    WHERE p.patient_id = input_patient_id
    AND staff.id = auth.uid()
    ORDER BY p.created_at DESC;
$$;

-- Create a dedicated RPC function for hospital payments to prevent recursion issues
CREATE OR REPLACE FUNCTION public.get_hospital_payments(input_hospital_id uuid)
RETURNS TABLE(id uuid, patient_id uuid, patient_name text, amount numeric, currency text, description text, transaction_id text, payment_method text, initiated_by uuid, initiator_name text, status payment_status, created_at timestamp with time zone, updated_at timestamp with time zone, metadata jsonb)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
    SELECT 
        p.id,
        p.patient_id,
        (pt.first_name || ' ' || pt.last_name) as patient_name,
        p.amount,
        p.currency,
        p.description,
        p.transaction_id,
        p.payment_method,
        p.initiated_by,
        (pr.first_name || ' ' || pr.last_name) as initiator_name,
        p.status,
        p.created_at,
        p.updated_at,
        p.metadata
    FROM payments p
    JOIN profiles pr ON p.initiated_by = pr.id
    JOIN patients pt ON p.patient_id = pt.id
    JOIN profiles staff ON staff.hospital_id = pt.hospital_id
    WHERE staff.id = auth.uid()
    ORDER BY p.created_at DESC;
$$;

-- Create payment function with correct parameter names
CREATE OR REPLACE FUNCTION public.create_patient_payment(
  p_patient_id uuid,
  p_amount numeric,
  p_description text DEFAULT NULL,
  p_payment_method text DEFAULT 'mpesa'
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_result JSON;
BEGIN
  INSERT INTO public.payments (
    patient_id,
    amount,
    currency,
    description,
    payment_method,
    initiated_by,
    status
  ) VALUES (
    p_patient_id,
    p_amount,
    'KES',
    p_description,
    p_payment_method,
    auth.uid(),
    'pending'::payment_status
  )
  RETURNING to_json(payments.*) INTO v_result;
  
  RETURN v_result;
END;
$$;
