
-- Run these commands one by one to avoid deadlocks
-- First, create the secure function
CREATE OR REPLACE FUNCTION public.get_forum_user_role(user_uuid uuid)
RETURNS TEXT
LANGUAGE sql SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role::text FROM profiles WHERE id = user_uuid;
$$;

-- Then make sure RLS is enabled on both tables
ALTER TABLE forum_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE forum_messages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view forum topics" ON forum_topics;
DROP POLICY IF EXISTS "Users can create forum topics" ON forum_topics;

-- Add new policies for forum_topics
CREATE POLICY "Anyone can view forum topics" 
ON forum_topics FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can create forum topics" 
ON forum_topics FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = created_by);

-- Drop existing policies if they exist for messages
DROP POLICY IF EXISTS "Users can view forum messages" ON forum_messages;
DROP POLICY IF EXISTS "Users can create forum messages" ON forum_messages;

-- Add new policies for forum_messages
CREATE POLICY "Anyone can view forum messages" 
ON forum_messages FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can create forum messages" 
ON forum_messages FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = sender_id);
