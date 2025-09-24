-- Fix the INSERT policy for user_progress
-- The current INSERT policy has no condition (qual: null), which causes RLS violations

-- Drop the problematic INSERT policy
DROP POLICY IF EXISTS "Users can insert own progress" ON user_progress;

-- Create a proper INSERT policy with the correct condition
CREATE POLICY "Users can insert own progress" ON user_progress
    FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

-- Also drop the conflicting general policy
DROP POLICY IF EXISTS "enable_all_for_authenticated_users" ON user_progress;

-- Test the fix
SELECT policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'user_progress' AND cmd = 'INSERT';
