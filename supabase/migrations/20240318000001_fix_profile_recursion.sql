
-- Create a secure function to get user role without causing recursion
CREATE OR REPLACE FUNCTION public.get_user_role_safely(user_id uuid)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT role::TEXT FROM public.profiles WHERE id = user_id;
$$;

-- Create a secure function to get user profile without causing recursion
CREATE OR REPLACE FUNCTION public.get_user_profile_safely(user_id uuid)
RETURNS TABLE(id uuid, role text, hospital_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT id, role::text, hospital_id 
  FROM public.profiles 
  WHERE id = user_id;
$$;

-- Create a secure function to get profile for hospital check without recursion
CREATE OR REPLACE FUNCTION public.get_user_profile_for_hospital_check(user_id uuid)
RETURNS TABLE(id uuid, role text, hospital_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    id, 
    role::text, 
    hospital_id 
  FROM public.profiles 
  WHERE id = user_id;
$$;

-- Create a secure function to check if user belongs to hospital
CREATE OR REPLACE FUNCTION public.user_belongs_to_hospital(user_id uuid, hospital_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = user_id AND profiles.hospital_id = hospital_id
  );
$$;

-- Create a secure function to check if user is hospital admin
CREATE OR REPLACE FUNCTION public.user_is_hospital_admin(user_id uuid, hospital_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = user_id 
    AND role = 'admin'::public.user_role
    AND (
      profiles.hospital_id = hospital_id
      OR
      profiles.hospital_id IS NULL
    )
  );
$$;
