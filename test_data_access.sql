-- TEST DATA ACCESS AFTER RLS FIXES
-- This will verify that the dashboard can now access the comprehensive system

-- ========================================
-- 1. TEST CORE USER DATA ACCESS
-- ========================================

-- Test profiles access
SELECT 'PROFILES_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM profiles WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as record_count
FROM profiles WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'

UNION ALL

-- Test user_progress access (should work since RLS is disabled)
SELECT 'USER_PROGRESS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM user_progress WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as record_count
FROM user_progress WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'

UNION ALL

-- Test user_skills access
SELECT 'USER_SKILLS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as record_count
FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'

UNION ALL

-- Test habit_logs access
SELECT 'HABIT_LOGS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM habit_logs WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as record_count
FROM habit_logs WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'

UNION ALL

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
FROM posts

UNION ALL

-- Test lessons access
SELECT 'LESSONS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM lessons LIMIT 1) THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as total_lessons,
       0 as published_posts
FROM lessons

UNION ALL

-- Test chapters access
SELECT 'CHAPTERS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM chapters LIMIT 1) THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as total_chapters,
       0 as published_posts
FROM chapters;

-- ========================================
-- 3. TEST SKILLS SYSTEM ACCESS
-- ========================================

-- Test skills access
SELECT 'SKILLS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM skills LIMIT 1) THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as total_skills,
       0 as published_posts
FROM skills

UNION ALL

-- Test toolbox_items access
SELECT 'TOOLBOX_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM toolbox_items LIMIT 1) THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as total_items,
       0 as published_posts
FROM toolbox_items;

-- ========================================
-- 4. TEST SOCIAL SYSTEM ACCESS
-- ========================================

-- Test friends access
SELECT 'FRIENDS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM friends LIMIT 1) THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as total_friends,
       0 as published_posts
FROM friends

UNION ALL

-- Test achievements access
SELECT 'ACHIEVEMENTS_ACCESS' as test_type, 
       CASE WHEN EXISTS(SELECT 1 FROM achievements LIMIT 1) THEN 'SUCCESS' ELSE 'FAILED' END as status,
       COUNT(*) as total_achievements,
       0 as published_posts
FROM achievements;

-- ========================================
-- 5. GET YOUR SPECIFIC DATA
-- ========================================

-- Get your profile data
SELECT 'YOUR_PROFILE' as data_type, 
       id, display_name, email, avatar_url
FROM profiles 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'

UNION ALL

-- Get your progress data
SELECT 'YOUR_PROGRESS' as data_type, 
       user_id::text as id, total_xp::text as display_name, current_school as email, 'progress' as avatar_url
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'

UNION ALL

-- Get your skills data
SELECT 'YOUR_SKILLS' as data_type, 
       user_id::text as id, skill_id::text as display_name, current_value::text as email, 'skill' as avatar_url
FROM user_skills 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
LIMIT 5;
