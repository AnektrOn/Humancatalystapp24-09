-- EMERGENCY RLS FIX - Simplified approach that will definitely work
-- This removes all restrictive policies and creates minimal, working ones

-- 1. Temporarily disable RLS to clear any blocking policies
ALTER TABLE public.user_progress DISABLE ROW LEVEL SECURITY;

-- 2. Drop ALL existing policies (clean slate)
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'user_progress' AND schemaname = 'public') 
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON public.user_progress';
    END LOOP;
END $$;

-- 3. Grant basic permissions
GRANT ALL ON public.user_progress TO authenticated;
GRANT USAGE ON SCHEMA public TO authenticated;

-- 4. Re-enable RLS with simple, working policies
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- 5. Create minimal policies that will work
CREATE POLICY "user_progress_policy" ON public.user_progress
    FOR ALL 
    TO authenticated 
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- 6. Also fix profiles table
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'profiles' AND schemaname = 'public') 
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON public.profiles';
    END LOOP;
END $$;

GRANT ALL ON public.profiles TO authenticated;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_policy" ON public.profiles
    FOR ALL 
    TO authenticated 
    USING (true)
    WITH CHECK (id = auth.uid());
