-- Enable RLS on referrals table
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view referrals" ON referrals;
DROP POLICY IF EXISTS "Users can create referrals" ON referrals;
DROP POLICY IF EXISTS "Users can update referrals" ON referrals;

-- Create policy for viewing referrals
CREATE POLICY "Users can view referrals"
ON referrals FOR SELECT
TO authenticated
USING (
  -- User can view referrals if they are from their hospital
  referring_hospital_id = auth.uid()::text
  OR
  receiving_hospital = (SELECT hospital_id FROM profiles WHERE id = auth.uid())
);

-- Create policy for creating referrals
CREATE POLICY "Users can create referrals"
ON referrals FOR INSERT
TO authenticated
WITH CHECK (
  -- User can create referrals if they are from their hospital
  referring_hospital_id = auth.uid()::text
  AND
  -- Ensure the patient belongs to their hospital
  EXISTS (
    SELECT 1 FROM patients
    WHERE id = patient_id
    AND hospital_id = (SELECT hospital_id FROM profiles WHERE id = auth.uid())
  )
);

-- Create policy for updating referrals
CREATE POLICY "Users can update referrals"
ON referrals FOR UPDATE
TO authenticated
USING (
  -- User can update referrals if they are from their hospital
  referring_hospital_id = auth.uid()::text
  OR
  receiving_hospital = (SELECT hospital_id FROM profiles WHERE id = auth.uid())
)
WITH CHECK (
  -- User can update referrals if they are from their hospital
  referring_hospital_id = auth.uid()::text
  OR
  receiving_hospital = (SELECT hospital_id FROM profiles WHERE id = auth.uid())
); 