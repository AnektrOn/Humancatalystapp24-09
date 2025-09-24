-- IMMEDIATE FIX for RLS policy blocking user_progress creation
-- This script fixes the critical issue preventing new user progress records

-- Drop existing restrictive policies that are blocking inserts
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.user_progress;
DROP POLICY IF EXISTS "Users can view own progress" ON public.user_progress;
DROP POLICY IF EXISTS "Users can update own progress" ON public.user_progress;

-- Create proper RLS policies that allow authenticated users to manage their own progress
CREATE POLICY "Allow authenticated users to insert their own progress" ON public.user_progress
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow authenticated users to select their own progress" ON public.user_progress
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Allow authenticated users to update their own progress" ON public.user_progress
FOR UPDATE USING (auth.uid() = user_id);

-- Ensure RLS is enabled
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- Grant necessary table permissions to authenticated users
GRANT SELECT, INSERT, UPDATE ON public.user_progress TO authenticated;

-- Also fix profiles table permissions if needed
-- Drop existing policies first, then recreate
DROP POLICY IF EXISTS "Allow authenticated users to read profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow authenticated users to update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

CREATE POLICY "Allow authenticated users to read profiles" ON public.profiles
FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to update own profile" ON public.profiles
FOR UPDATE USING (auth.uid() = id);

GRANT SELECT, UPDATE ON public.profiles TO authenticated;
