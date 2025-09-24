-- Verification script to test if the fixes worked
-- Run this after Steps 1 and 2 to verify everything is working

-- Test 1: Check RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('user_progress', 'profiles') 
AND schemaname = 'public';

-- Test 2: Check if functions exist
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN ('get_videos_watched_count', 'get_habits_done_count');

-- Test 3: Test function calls (replace with your actual user ID)
-- SELECT public.get_videos_watched_count('30d7e7b8-2f26-4079-ba98-9d2e9e974126');
-- SELECT public.get_habits_done_count('30d7e7b8-2f26-4079-ba98-9d2e9e974126');

-- Test 4: Check table permissions
SELECT grantee, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_name IN ('user_progress', 'profiles') 
AND table_schema = 'public' 
AND grantee = 'authenticated';
