-- Check RLS status for profiles table
-- Run this to diagnose the 500 error on profiles table

-- Step 1: Check if table exists
SELECT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_name = 'profiles' AND table_schema = 'public'
) as profiles_table_exists;

-- Step 2: Check RLS status
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'profiles' AND schemaname = 'public';

-- Step 3: Check existing RLS policies
SELECT policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'profiles' AND schemaname = 'public';

-- Step 4: Check table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' AND table_schema = 'public'
ORDER BY ordinal_position;

-- Step 5: Check if the specific user exists in auth.users
SELECT id, email, created_at, email_confirmed_at
FROM auth.users 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Step 6: Check if the specific user exists in profiles
SELECT id, display_name, email, role, tier, is_active
FROM public.profiles 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Step 7: Test a simple query without RLS (if possible)
-- This will help identify if the issue is RLS-related
SELECT COUNT(*) as total_profiles FROM public.profiles;
