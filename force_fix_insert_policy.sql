-- Force fix all RLS policies for user_progress
-- This completely recreates all policies to ensure they work correctly

-- Step 1: Drop ALL existing policies
DROP POLICY IF EXISTS "Users can view own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can update own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can insert own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can delete own progress" ON user_progress;
DROP POLICY IF EXISTS "auth_admin_can_insert_user_progress" ON user_progress;
DROP POLICY IF EXISTS "enable_all_for_authenticated_users" ON user_progress;

-- Step 2: Disable and re-enable RLS to clear any cached policies
ALTER TABLE user_progress DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

-- Step 3: Create new policies with explicit conditions
CREATE POLICY "Users can view own progress" ON user_progress
    FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own progress" ON user_progress
    FOR UPDATE USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert own progress" ON user_progress
    FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete own progress" ON user_progress
    FOR DELETE USING (auth.uid()::text = user_id::text);

-- Step 4: Verify the policies
SELECT policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'user_progress'
ORDER BY cmd, policyname;
