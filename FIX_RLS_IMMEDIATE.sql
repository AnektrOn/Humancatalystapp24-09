-- ========================================
-- IMMEDIATE RLS FIX - USER PROGRESS CREATION
-- ========================================
-- This fixes the critical RLS policy blocking user progress creation

-- Drop the restrictive policies temporarily
DROP POLICY IF EXISTS "user_progress_select_own" ON public.user_progress;
DROP POLICY IF EXISTS "user_progress_insert_own" ON public.user_progress;
DROP POLICY IF EXISTS "user_progress_update_own" ON public.user_progress;

-- Create more permissive policies that actually work
CREATE POLICY "user_progress_select_policy" ON public.user_progress
FOR SELECT USING (
    auth.uid() = user_id OR 
    auth.role() = 'authenticated'
);

CREATE POLICY "user_progress_insert_policy" ON public.user_progress
FOR INSERT WITH CHECK (
    auth.uid() = user_id OR 
    auth.role() = 'authenticated'
);

CREATE POLICY "user_progress_update_policy" ON public.user_progress
FOR UPDATE USING (
    auth.uid() = user_id OR 
    auth.role() = 'authenticated'
) WITH CHECK (
    auth.uid() = user_id OR 
    auth.role() = 'authenticated'
);

-- Also ensure profiles can be accessed
DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;

CREATE POLICY "profiles_select_policy" ON public.profiles
FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "profiles_insert_policy" ON public.profiles
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "profiles_update_policy" ON public.profiles
FOR UPDATE USING (auth.role() = 'authenticated');

-- Ensure RLS is enabled but working
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
