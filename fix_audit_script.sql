-- STEP 1: COMPREHENSIVE DATABASE SCHEMA AUDIT (FIXED)
-- This script will audit the entire database structure and identify gaps

-- ========================================
-- 1. AUDIT EXISTING TABLES
-- ========================================

-- Check all tables in the database
SELECT 
    schemaname,
    tablename,
    tableowner,
    hasindexes,
    hasrules,
    hastriggers,
    rowsecurity
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- ========================================
-- 2. AUDIT TABLE STRUCTURES
-- ========================================

-- Get detailed structure for each table
SELECT 
    t.table_name,
    c.column_name,
    c.data_type,
    c.is_nullable,
    c.column_default,
    c.character_maximum_length,
    c.numeric_precision,
    c.numeric_scale
FROM information_schema.tables t
JOIN information_schema.columns c ON t.table_name = c.table_name
WHERE t.table_schema = 'public' 
    AND t.table_type = 'BASE TABLE'
    AND c.table_schema = 'public'
ORDER BY t.table_name, c.ordinal_position;

-- ========================================
-- 3. AUDIT FOREIGN KEY RELATIONSHIPS
-- ========================================

-- Check foreign key constraints
SELECT 
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    tc.constraint_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
    AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;

-- ========================================
-- 4. AUDIT INDEXES
-- ========================================

-- Check existing indexes
SELECT 
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes 
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- ========================================
-- 5. AUDIT RLS POLICIES
-- ========================================

-- Check RLS status and policies for all tables
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- Check existing policies
SELECT 
    schemaname,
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
-- 6. AUDIT DATA VOLUME
-- ========================================

-- Check row counts for all tables
SELECT 
    schemaname,
    tablename,
    n_tup_ins as inserts,
    n_tup_upd as updates,
    n_tup_del as deletes,
    n_live_tup as live_rows,
    n_dead_tup as dead_rows
FROM pg_stat_user_tables 
WHERE schemaname = 'public'
ORDER BY n_live_tup DESC;

-- ========================================
-- 7. AUDIT SPECIFIC CORE TABLES
-- ========================================

-- Check core table row counts
SELECT 'PROFILES TABLE' as table_name, COUNT(*) as row_count FROM profiles
UNION ALL
SELECT 'USER_PROGRESS TABLE' as table_name, COUNT(*) as row_count FROM user_progress
UNION ALL
SELECT 'POSTS TABLE' as table_name, COUNT(*) as row_count FROM posts
UNION ALL
SELECT 'HABIT_LOGS TABLE' as table_name, COUNT(*) as row_count FROM habit_logs
UNION ALL
SELECT 'VIDEO_WATCHING_SESSIONS TABLE' as table_name, COUNT(*) as row_count FROM video_watching_sessions;

-- ========================================
-- 8. AUDIT MISSING TABLES
-- ========================================

-- List of required tables for bulletproof system
SELECT 'REQUIRED TABLES AUDIT' as audit_type;

-- Core system tables (should exist)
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

-- Missing tables that need to be created
SELECT 'MISSING TABLES TO CREATE' as audit_type;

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

-- ========================================
-- 9. AUDIT DATA INTEGRITY
-- ========================================

-- Check for orphaned records
SELECT 'DATA INTEGRITY CHECK' as audit_type;

-- Check user_progress without corresponding profiles
SELECT 'user_progress without profiles' as issue, COUNT(*) as count
FROM user_progress up
LEFT JOIN profiles p ON up.user_id = p.id
WHERE p.id IS NULL

UNION ALL

-- Check habit_logs without corresponding user_progress
SELECT 'habit_logs without user_progress' as issue, COUNT(*) as count
FROM habit_logs hl
LEFT JOIN user_progress up ON hl.user_id = up.user_id
WHERE up.user_id IS NULL

UNION ALL

-- Check video_watching_sessions without corresponding user_progress
SELECT 'video_watching_sessions without user_progress' as issue, COUNT(*) as count
FROM video_watching_sessions vws
LEFT JOIN user_progress up ON vws.user_id = up.user_id
WHERE up.user_id IS NULL;

-- ========================================
-- 10. AUDIT PERFORMANCE
-- ========================================

-- Check for missing indexes on foreign keys
SELECT 
    t.table_name,
    c.column_name,
    'Missing index on foreign key' as issue
FROM information_schema.tables t
JOIN information_schema.columns c ON t.table_name = c.table_name
LEFT JOIN pg_indexes pi ON pi.tablename = t.table_name 
    AND pi.indexdef LIKE '%' || c.column_name || '%'
WHERE t.table_schema = 'public' 
    AND c.column_name LIKE '%_id'
    AND c.column_name != 'id'
    AND pi.indexname IS NULL
ORDER BY t.table_name, c.column_name;
