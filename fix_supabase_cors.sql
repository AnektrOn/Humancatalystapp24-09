-- Fix Supabase CORS Configuration
-- This script helps diagnose and fix CORS issues

-- ========================================
-- STEP 1: CHECK CURRENT CORS SETTINGS
-- ========================================

-- Check if there are any CORS-related policies or settings
SELECT 'Checking CORS-related configurations...' as step;

-- Check RLS policies that might be blocking requests
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE tablename IN ('profiles', 'courses_metadata', 'course_structure', 'course_content')
ORDER BY tablename, policyname;

-- ========================================
-- STEP 2: CHECK TABLE ACCESS
-- ========================================

-- Test if we can access the profiles table
SELECT 'Testing profiles table access...' as step;
SELECT COUNT(*) as profile_count FROM profiles LIMIT 1;

-- Test if we can access courses_metadata table
SELECT 'Testing courses_metadata table access...' as step;
SELECT COUNT(*) as course_count FROM courses_metadata LIMIT 1;

-- ========================================
-- STEP 3: CHECK RLS POLICIES
-- ========================================

-- Check if RLS is enabled on problematic tables
SELECT 'Checking RLS status on tables...' as step;
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE tablename IN ('profiles', 'courses_metadata', 'course_structure', 'course_content')
ORDER BY tablename;

-- ========================================
-- STEP 4: CREATE SAFE POLICIES
-- ========================================

-- Create or update policies for profiles table
-- This allows authenticated users to read their own profile
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

-- Allow users to update their own profile
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id);

-- Allow users to insert their own profile
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = id);

-- ========================================
-- STEP 5: CREATE SAFE COURSE POLICIES
-- ========================================

-- Ensure courses_metadata is accessible to authenticated users
DROP POLICY IF EXISTS "Authenticated users can view published courses" ON courses_metadata;
CREATE POLICY "Authenticated users can view published courses" ON courses_metadata
    FOR SELECT
    TO authenticated
    USING (status = 'published');

-- Ensure course_structure is accessible to authenticated users
DROP POLICY IF EXISTS "Authenticated users can view course structure" ON course_structure;
CREATE POLICY "Authenticated users can view course structure" ON course_structure
    FOR SELECT
    TO authenticated
    USING (true);

-- Ensure course_content is accessible to authenticated users (using the policy we created earlier)
-- The policy should already exist from our previous work

-- ========================================
-- STEP 6: VERIFY POLICIES
-- ========================================

-- Verify all policies are in place
SELECT 'Verifying policies are in place...' as step;
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies 
WHERE tablename IN ('profiles', 'courses_metadata', 'course_structure', 'course_content')
ORDER BY tablename, policyname;

-- ========================================
-- STEP 7: TEST ACCESS
-- ========================================

-- Test access to each table
SELECT 'Testing table access...' as step;

-- Test profiles access
SELECT 'Profiles table test:' as test;
SELECT COUNT(*) as accessible_profiles FROM profiles;

-- Test courses_metadata access
SELECT 'Courses metadata table test:' as test;
SELECT COUNT(*) as accessible_courses FROM courses_metadata WHERE status = 'published';

-- Test course_structure access
SELECT 'Course structure table test:' as test;
SELECT COUNT(*) as accessible_structures FROM course_structure;

-- Test course_content access
SELECT 'Course content table test:' as test;
SELECT COUNT(*) as accessible_content FROM course_content;

-- ========================================
-- STEP 8: CORS TROUBLESHOOTING TIPS
-- ========================================

SELECT 'CORS Troubleshooting Tips:' as step;
SELECT 
    '1. Check Supabase Dashboard > Settings > API > CORS Origins' as tip1,
    '2. Add your domain (localhost:3000, your-domain.com) to allowed origins' as tip2,
    '3. Ensure RLS policies allow authenticated users to access data' as tip3,
    '4. Check browser console for specific CORS error details' as tip4,
    '5. Verify your Supabase project URL and anon key are correct' as tip5;
