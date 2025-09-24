-- Simple RLS fix for user_progress table
-- Run this in Supabase SQL Editor

-- Step 1: Drop all existing policies
DROP POLICY IF EXISTS "Users can view their own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can update their own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can insert their own progress" ON user_progress;
DROP POLICY IF EXISTS "auth_admin" ON user_progress;

-- Step 2: Enable RLS
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

-- Step 3: Create new policies
CREATE POLICY "enable_all_for_authenticated_users" ON user_progress
    FOR ALL USING (auth.role() = 'authenticated');

-- Step 4: Test with a simple query
SELECT COUNT(*) FROM user_progress;
