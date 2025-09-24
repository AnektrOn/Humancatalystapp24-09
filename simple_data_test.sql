-- SIMPLE DATA ACCESS TEST
-- Test if the dashboard can now access the comprehensive system

-- ========================================
-- 1. TEST CORE USER DATA ACCESS
-- ========================================

-- Test profiles access
SELECT 'PROFILES_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM profiles WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as record_count
FROM profiles WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Test user_progress access
SELECT 'USER_PROGRESS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM user_progress WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as record_count
FROM user_progress WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Test user_skills access
SELECT 'USER_SKILLS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as record_count
FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Test habit_logs access
SELECT 'HABIT_LOGS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM habit_logs WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as record_count
FROM habit_logs WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Test video_watching_sessions access
SELECT 'VIDEO_SESSIONS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM video_watching_sessions WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as record_count
FROM video_watching_sessions WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 2. TEST CONTENT ACCESS
-- ========================================

-- Test posts access
SELECT 'POSTS_ACCESS' as test_type, 
       'SUCCESS' as status,
       COUNT(*) as total_posts,
       COUNT(CASE WHEN is_published = true THEN 1 END) as published_posts
FROM posts;

-- Test lessons access
SELECT 'LESSONS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM lessons LIMIT 1) THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as total_lessons
FROM lessons;

-- Test chapters access
SELECT 'CHAPTERS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM chapters LIMIT 1) THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as total_chapters
FROM chapters;

-- ========================================
-- 3. TEST SKILLS SYSTEM ACCESS
-- ========================================

-- Test skills access
SELECT 'SKILLS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM skills LIMIT 1) THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as total_skills
FROM skills;

-- Test toolbox_items access
SELECT 'TOOLBOX_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM toolbox_items LIMIT 1) THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as total_items
FROM toolbox_items;

-- ========================================
-- 4. GET YOUR SPECIFIC DATA
-- ========================================

-- Get your profile data
SELECT 'YOUR_PROFILE_DATA' as data_type, 
       id, display_name, email, avatar_url
FROM profiles 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Get your progress data
SELECT 'YOUR_PROGRESS_DATA' as data_type, 
       user_id, total_xp, current_school, lessons_completed, chapters_completed
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Get your skills data (first 5)
SELECT 'YOUR_SKILLS_DATA' as data_type, 
       user_id, skill_id, current_value
FROM user_skills 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
LIMIT 5;
