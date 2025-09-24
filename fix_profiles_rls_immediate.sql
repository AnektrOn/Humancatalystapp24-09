-- IMMEDIATE FIX for profiles table RLS issue
-- This will allow anon users to read profiles (needed for frontend)

-- Step 1: Check current RLS status
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'profiles' AND schemaname = 'public';

-- Step 2: Drop existing restrictive policies
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'profiles' AND schemaname = 'public') 
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON public.profiles';
        RAISE NOTICE 'Dropped policy: %', r.policyname;
    END LOOP;
END $$;

-- Step 3: Grant permissions to anon role
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT ON public.profiles TO authenticated;

-- Step 4: Create new policies that allow anon access
-- Policy 1: Allow anon users to read all profiles (for public profile viewing)
CREATE POLICY "Allow anon users to read profiles"
ON public.profiles FOR SELECT
TO anon
USING (true);

-- Policy 2: Allow authenticated users to read all profiles
CREATE POLICY "Allow authenticated users to read profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

-- Policy 3: Allow authenticated users to update their own profile
CREATE POLICY "Allow users to update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Policy 4: Allow authenticated users to insert their own profile
CREATE POLICY "Allow users to insert own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (id = auth.uid());

-- Step 5: Verify the fix
SELECT policyname, permissive, roles, cmd, qual
FROM pg_policies 
WHERE tablename = 'profiles' AND schemaname = 'public';

-- Step 6: Test query (this should now work for anon users)
-- SELECT COUNT(*) FROM public.profiles;
