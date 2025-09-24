-- EXISTING SYSTEM AUDIT
-- Audit the comprehensive system that already exists

-- ========================================
-- 1. CORE USER SYSTEM
-- ========================================

-- Check user system
SELECT 'USERS' as system, COUNT(*) as count FROM users
UNION ALL
SELECT 'PROFILES' as system, COUNT(*) as count FROM profiles
UNION ALL
SELECT 'USER_PROGRESS' as system, COUNT(*) as count FROM user_progress
UNION ALL
SELECT 'USER_ROLES' as system, COUNT(*) as count FROM user_roles
UNION ALL
SELECT 'USER_PREFERENCES' as system, COUNT(*) as count FROM user_preferences;

-- ========================================
-- 2. CONTENT SYSTEM
-- ========================================

-- Check content system
SELECT 'POSTS' as system, COUNT(*) as count FROM posts
UNION ALL
SELECT 'LESSONS' as system, COUNT(*) as count FROM lessons
UNION ALL
SELECT 'CHAPTERS' as system, COUNT(*) as count FROM chapters
UNION ALL
SELECT 'COURSES' as system, COUNT(*) as count FROM courses
UNION ALL
SELECT 'QUIZZES' as system, COUNT(*) as count FROM quizzes
UNION ALL
SELECT 'QUIZ_QUESTIONS' as system, COUNT(*) as count FROM quiz_questions
UNION ALL
SELECT 'QUIZ_ATTEMPTS' as system, COUNT(*) as count FROM quiz_attempts;

-- ========================================
-- 3. SOCIAL SYSTEM
-- ========================================

-- Check social system
SELECT 'FRIENDS' as system, COUNT(*) as count FROM friends
UNION ALL
SELECT 'FRIEND_REQUESTS' as system, COUNT(*) as count FROM friend_requests
UNION ALL
SELECT 'GROUPS' as system, COUNT(*) as count FROM groups
UNION ALL
SELECT 'GROUP_MEMBERS' as system, COUNT(*) as count FROM group_members
UNION ALL
SELECT 'GROUP_ACTIVITY' as system, COUNT(*) as count FROM group_activity
UNION ALL
SELECT 'ACHIEVEMENTS' as system, COUNT(*) as count FROM achievements
UNION ALL
SELECT 'USER_ACHIEVEMENTS' as system, COUNT(*) as count FROM user_achievements;

-- ========================================
-- 4. TOOLBOX & SKILLS SYSTEM
-- ========================================

-- Check toolbox system
SELECT 'TOOLBOX_ITEMS' as system, COUNT(*) as count FROM toolbox_items
UNION ALL
SELECT 'SKILLS' as system, COUNT(*) as count FROM skills
UNION ALL
SELECT 'USER_SKILLS' as system, COUNT(*) as count FROM user_skills
UNION ALL
SELECT 'SKILL_REWARDS' as system, COUNT(*) as count FROM skill_rewards
UNION ALL
SELECT 'MASTER_STATS' as system, COUNT(*) as count FROM master_stats
UNION ALL
SELECT 'USER_MASTER_STATS' as system, COUNT(*) as count FROM user_master_stats;

-- ========================================
-- 5. ACTIVITY & TRACKING SYSTEM
-- ========================================

-- Check activity system
SELECT 'HABIT_LOGS' as system, COUNT(*) as count FROM habit_logs
UNION ALL
SELECT 'HABITS' as system, COUNT(*) as count FROM habits
UNION ALL
SELECT 'VIDEO_WATCHING_SESSIONS' as system, COUNT(*) as count FROM video_watching_sessions
UNION ALL
SELECT 'VIDEO_POSTS' as system, COUNT(*) as count FROM video_posts
UNION ALL
SELECT 'VIDEO_POST_COMPLETIONS' as system, COUNT(*) as count FROM video_post_completions
UNION ALL
SELECT 'DEEP_WORK_SESSIONS' as system, COUNT(*) as count FROM deep_work_sessions
UNION ALL
SELECT 'WELLBEING_ENTRIES' as system, COUNT(*) as count FROM wellbeing_entries
UNION ALL
SELECT 'WELLBEING_LOGS' as system, COUNT(*) as count FROM wellbeing_logs;

-- ========================================
-- 6. ANALYTICS & ENGAGEMENT
-- ========================================

-- Check analytics system
SELECT 'LEARNING_ANALYTICS' as system, COUNT(*) as count FROM learning_analytics
UNION ALL
SELECT 'POST_VIEWS' as system, COUNT(*) as count FROM post_views
UNION ALL
SELECT 'POST_LIKES' as system, COUNT(*) as count FROM post_likes
UNION ALL
SELECT 'COMMENTS' as system, COUNT(*) as count FROM comments
UNION ALL
SELECT 'XP_LOGS' as system, COUNT(*) as count FROM xp_logs;

-- ========================================
-- 7. CHECK SPECIFIC USER DATA
-- ========================================

-- Check your specific user data
SELECT 'YOUR_PROFILE' as check_type, 
       CASE WHEN EXISTS(SELECT 1 FROM profiles WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'EXISTS' ELSE 'MISSING' END as status
UNION ALL
SELECT 'YOUR_PROGRESS' as check_type, 
       CASE WHEN EXISTS(SELECT 1 FROM user_progress WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'EXISTS' ELSE 'MISSING' END as status
UNION ALL
SELECT 'YOUR_SKILLS' as check_type, 
       COUNT(*)::text as status FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
UNION ALL
SELECT 'YOUR_HABITS' as check_type, 
       COUNT(*)::text as status FROM habit_logs WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
UNION ALL
SELECT 'YOUR_VIDEOS' as check_type, 
       COUNT(*)::text as status FROM video_watching_sessions WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 8. CHECK RLS STATUS ON KEY TABLES
-- ========================================

-- Check RLS on key tables
SELECT tablename, rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public' 
    AND tablename IN ('profiles', 'user_progress', 'posts', 'user_skills', 'habit_logs', 'video_watching_sessions')
ORDER BY tablename;
