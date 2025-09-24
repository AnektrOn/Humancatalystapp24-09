-- DEBUG DASHBOARD DATA ACCESS
-- Test each table individually to understand the access issues

-- ========================================
-- 1. TEST PROFILES TABLE
-- ========================================

-- Check if profiles table exists and has data
SELECT 'PROFILES_TABLE_CHECK' as test, 
       EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles') as table_exists,
       COUNT(*) as total_profiles
FROM profiles;

-- Check your specific profile
SELECT 'YOUR_PROFILE_CHECK' as test, 
       CASE WHEN EXISTS(SELECT 1 FROM profiles WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'EXISTS' ELSE 'MISSING' END as status,
       COUNT(*) as your_profile_count
FROM profiles WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 2. TEST USER_PROGRESS TABLE
-- ========================================

-- Check if user_progress table exists and has data
SELECT 'USER_PROGRESS_TABLE_CHECK' as test, 
       EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'user_progress') as table_exists,
       COUNT(*) as total_progress_records
FROM user_progress;

-- Check your specific progress
SELECT 'YOUR_PROGRESS_CHECK' as test, 
       CASE WHEN EXISTS(SELECT 1 FROM user_progress WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'EXISTS' ELSE 'MISSING' END as status,
       COUNT(*) as your_progress_count
FROM user_progress WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 3. TEST POSTS TABLE
-- ========================================

-- Check if posts table exists and has data
SELECT 'POSTS_TABLE_CHECK' as test, 
       EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'posts') as table_exists,
       COUNT(*) as total_posts,
       COUNT(CASE WHEN is_published = true THEN 1 END) as published_posts
FROM posts;

-- ========================================
-- 4. TEST HABIT_LOGS TABLE
-- ========================================

-- Check if habit_logs table exists and has data
SELECT 'HABIT_LOGS_TABLE_CHECK' as test, 
       EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'habit_logs') as table_exists,
       COUNT(*) as total_habit_logs
FROM habit_logs;

-- Check your specific habit logs
SELECT 'YOUR_HABIT_LOGS_CHECK' as test, 
       CASE WHEN EXISTS(SELECT 1 FROM habit_logs WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'EXISTS' ELSE 'MISSING' END as status,
       COUNT(*) as your_habit_logs_count
FROM habit_logs WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 5. TEST VIDEO_WATCHING_SESSIONS TABLE
-- ========================================

-- Check if video_watching_sessions table exists and has data
SELECT 'VIDEO_SESSIONS_TABLE_CHECK' as test, 
       EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'video_watching_sessions') as table_exists,
       COUNT(*) as total_video_sessions
FROM video_watching_sessions;

-- Check your specific video sessions
SELECT 'YOUR_VIDEO_SESSIONS_CHECK' as test, 
       CASE WHEN EXISTS(SELECT 1 FROM video_watching_sessions WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'EXISTS' ELSE 'MISSING' END as status,
       COUNT(*) as your_video_sessions_count
FROM video_watching_sessions WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 6. GET YOUR ACTUAL DATA
-- ========================================

-- Get your profile data (if exists)
SELECT 'YOUR_PROFILE_DATA' as data_type, 
       id, display_name, email, avatar_url
FROM profiles 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Get your progress data (if exists)
SELECT 'YOUR_PROGRESS_DATA' as data_type, 
       user_id, total_xp, current_school, lessons_completed, chapters_completed
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
