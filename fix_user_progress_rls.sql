-- Fix RLS policies for user_progress table to allow anon role to read data
-- This will allow the ProfileCard to read XP data from user_progress table

-- First, let's check the current RLS status
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'user_progress';

-- Check existing policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'user_progress';

-- Drop existing restrictive policies (if any)
DROP POLICY IF EXISTS "user_progress_select_policy" ON user_progress;
DROP POLICY IF EXISTS "user_progress_insert_policy" ON user_progress;
DROP POLICY IF EXISTS "user_progress_update_policy" ON user_progress;
DROP POLICY IF EXISTS "user_progress_delete_policy" ON user_progress;

-- Create permissive policies for user_progress table
-- Allow anon role to read user_progress data
CREATE POLICY "user_progress_select_policy" ON user_progress
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow authenticated users to insert their own progress
CREATE POLICY "user_progress_insert_policy" ON user_progress
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- Allow authenticated users to update their own progress
CREATE POLICY "user_progress_update_policy" ON user_progress
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Allow authenticated users to delete their own progress
CREATE POLICY "user_progress_delete_policy" ON user_progress
    FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- Ensure RLS is enabled
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

-- Test the policies
SELECT 'RLS policies created successfully' as status;