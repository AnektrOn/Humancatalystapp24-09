-- STEP 1: SIMPLE DATABASE AUDIT
-- This script will audit the database structure step by step

-- ========================================
-- 1. CHECK EXISTING TABLES
-- ========================================

-- List all tables in the database
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
    AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- ========================================
-- 2. CHECK TABLE STRUCTURES
-- ========================================

-- Get structure for each table
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;

-- ========================================
-- 3. CHECK FOREIGN KEYS
-- ========================================

-- Check foreign key constraints
SELECT 
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
    AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;

-- ========================================
-- 4. CHECK INDEXES
-- ========================================

-- Check existing indexes
SELECT 
    tablename,
    indexname,
    indexdef
FROM pg_indexes 
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- ========================================
-- 5. CHECK RLS STATUS
-- ========================================

-- Check which tables have RLS enabled
SELECT 
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- ========================================
-- 6. CHECK RLS POLICIES
-- ========================================

-- Check existing policies
SELECT 
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- ========================================
-- 7. CHECK CORE TABLE DATA
-- ========================================

-- Check row counts for core tables
SELECT 'profiles' as table_name, COUNT(*) as row_count FROM profiles
UNION ALL
SELECT 'user_progress' as table_name, COUNT(*) as row_count FROM user_progress
UNION ALL
SELECT 'posts' as table_name, COUNT(*) as row_count FROM posts
UNION ALL
SELECT 'habit_logs' as table_name, COUNT(*) as row_count FROM habit_logs
UNION ALL
SELECT 'video_watching_sessions' as table_name, COUNT(*) as row_count FROM video_watching_sessions;

-- ========================================
-- 8. CHECK MISSING TABLES
-- ========================================

-- Check which required tables exist
SELECT 'profiles' as required_table, 
       EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles') as exists
UNION ALL
SELECT 'user_progress' as required_table, 
       EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'user_progress') as exists
UNION ALL
SELECT 'posts' as required_table, 
       EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'posts') as exists
UNION ALL
SELECT 'habit_logs' as required_table, 
       EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'habit_logs') as exists
UNION ALL
SELECT 'video_watching_sessions' as required_table, 
       EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name = 'video_watching_sessions') as exists;

-- ========================================
-- 9. CHECK DATA INTEGRITY
-- ========================================

-- Check for orphaned records
SELECT 'user_progress without profiles' as issue, COUNT(*) as count
FROM user_progress up
LEFT JOIN profiles p ON up.user_id = p.id
WHERE p.id IS NULL

UNION ALL

SELECT 'habit_logs without user_progress' as issue, COUNT(*) as count
FROM habit_logs hl
LEFT JOIN user_progress up ON hl.user_id = up.user_id
WHERE up.user_id IS NULL

UNION ALL

SELECT 'video_watching_sessions without user_progress' as issue, COUNT(*) as count
FROM video_watching_sessions vws
LEFT JOIN user_progress up ON vws.user_id = up.user_id
WHERE up.user_id IS NULL;

-- ========================================
-- 10. LIST MISSING TABLES FOR BULLETPROOF SYSTEM
-- ========================================

-- Social & Community
SELECT 'friends' as missing_table, 'Friends relationships' as purpose
UNION ALL
SELECT 'achievements' as missing_table, 'User achievements and badges' as purpose
UNION ALL
SELECT 'leaderboards' as missing_table, 'Global and school-specific rankings' as purpose
UNION ALL
SELECT 'activity_feeds' as missing_table, 'User activity and social feeds' as purpose
UNION ALL
SELECT 'study_groups' as missing_table, 'Group/team features' as purpose
UNION ALL
SELECT 'messages' as missing_table, 'Direct and group messaging' as purpose

-- Toolbox & Rewards
UNION ALL
SELECT 'toolbox_items' as missing_table, 'Unlockable tools and features' as purpose
UNION ALL
SELECT 'user_inventory' as missing_table, 'User-owned items and rewards' as purpose
UNION ALL
SELECT 'rewards' as missing_table, 'Reward definitions and rules' as purpose
UNION ALL
SELECT 'transactions' as missing_table, 'Purchase and exchange history' as purpose

-- Content & Learning
UNION ALL
SELECT 'quizzes' as missing_table, 'Quiz questions and answers' as purpose
UNION ALL
SELECT 'quiz_attempts' as missing_table, 'User quiz completion history' as purpose
UNION ALL
SELECT 'lessons' as missing_table, 'Structured lesson content' as purpose
UNION ALL
SELECT 'chapters' as missing_table, 'Chapter organization' as purpose
UNION ALL
SELECT 'schools' as missing_table, 'School definitions and progression' as purpose

-- Analytics & Tracking
UNION ALL
SELECT 'user_analytics' as missing_table, 'User behavior tracking' as purpose
UNION ALL
SELECT 'system_events' as missing_table, 'System performance and events' as purpose
UNION ALL
SELECT 'a_b_tests' as missing_table, 'A/B testing framework' as purpose;
