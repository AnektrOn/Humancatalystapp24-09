-- ========================================
-- COMPREHENSIVE DATABASE STATE CHECK
-- ========================================
-- This script checks the current state of all relevant tables and data

-- ========================================
-- 1. CHECK ALL TABLES IN THE DATABASE
-- ========================================

SELECT 
    table_schema,
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- ========================================
-- 2. CHECK USER_PROGRESS TABLE
-- ========================================

-- Check if user_progress table exists
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'user_progress'
) as user_progress_exists;

-- If it exists, show structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'user_progress'
ORDER BY ordinal_position;

-- Check RLS policies on user_progress
SELECT 
    schemaname, 
    tablename, 
    policyname, 
    permissive, 
    roles, 
    cmd, 
    qual 
FROM pg_policies 
WHERE tablename = 'user_progress'
ORDER BY policyname;

-- Check if RLS is enabled
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename = 'user_progress';

-- Check user_progress data
SELECT COUNT(*) as total_user_progress_records FROM user_progress;

-- Check specific user record
SELECT 
    user_id,
    total_xp,
    current_school,
    created_at,
    updated_at
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 3. CHECK POSTS TABLE
-- ========================================

-- Check if posts table exists
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'posts'
) as posts_exists;

-- Show posts table structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'posts'
ORDER BY ordinal_position;

-- Check total posts count
SELECT COUNT(*) as total_posts FROM posts;

-- Check posts by level
SELECT 
    COALESCE(level, 'no_level') as level,
    COUNT(*) as post_count
FROM posts 
GROUP BY level
ORDER BY 
    CASE level 
        WHEN 'ignition' THEN 1
        WHEN 'insight' THEN 2
        WHEN 'transformation' THEN 3
        WHEN 'god mode' THEN 4
        ELSE 5
    END;

-- Check posts with StellarNexus required columns
SELECT 
    id,
    title,
    level,
    difficulty,
    constellation_family,
    constellation,
    xp_reward,
    youtube_id,
    is_published,
    created_at
FROM posts 
WHERE is_published = true
ORDER BY created_at DESC
LIMIT 20;

-- ========================================
-- 4. CHECK PROFILES TABLE
-- ========================================

-- Check if profiles table exists
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'profiles'
) as profiles_exists;

-- Show profiles table structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'profiles'
ORDER BY ordinal_position;

-- Check profiles count
SELECT COUNT(*) as total_profiles FROM profiles;

-- Check specific user profile
SELECT 
    id,
    display_name,
    email,
    created_at,
    updated_at
FROM profiles 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 5. CHECK USER_ROLES TABLE
-- ========================================

-- Check if user_roles table exists
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'user_roles'
) as user_roles_exists;

-- Show user_roles table structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'user_roles'
ORDER BY ordinal_position;

-- Check user roles count
SELECT COUNT(*) as total_user_roles FROM user_roles;

-- Check specific user roles
SELECT 
    user_id,
    role,
    created_at
FROM user_roles 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 6. CHECK OTHER RELEVANT TABLES
-- ========================================

-- Check for habits table
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'habits'
) as habits_exists;

-- Check for habit_logs table
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'habit_logs'
) as habit_logs_exists;

-- Check for video_watching_sessions table
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'video_watching_sessions'
) as video_sessions_exists;

-- Check for skills related tables
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'user_skills'
) as user_skills_exists;

SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'skills'
) as skills_exists;

-- ========================================
-- 7. CHECK AUTH USERS
-- ========================================

-- Check auth.users count (this might be limited by RLS)
SELECT COUNT(*) as auth_users_count FROM auth.users;

-- Check if our test user exists in auth
SELECT 
    id,
    email,
    created_at,
    last_sign_in_at
FROM auth.users 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 8. CHECK TRIGGERS AND FUNCTIONS
-- ========================================

-- Check for triggers
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers 
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- Check for functions
SELECT 
    routine_name,
    routine_type,
    data_type
FROM information_schema.routines 
WHERE routine_schema = 'public'
AND routine_name LIKE '%user%' OR routine_name LIKE '%progress%' OR routine_name LIKE '%auth%'
ORDER BY routine_name;

-- ========================================
-- 9. SUMMARY REPORT
-- ========================================

-- Create a summary of what we found
SELECT 
    'DATABASE STATE SUMMARY' as info,
    '=====================' as separator;

SELECT 
    'Tables found:' as category,
    COUNT(*) as count
FROM information_schema.tables 
WHERE table_schema = 'public';

SELECT 
    'User progress records:' as category,
    COUNT(*) as count
FROM user_progress;

SELECT 
    'Posts with level data:' as category,
    COUNT(*) as count
FROM posts 
WHERE level IS NOT NULL;

SELECT 
    'Published posts:' as category,
    COUNT(*) as count
FROM posts 
WHERE is_published = true;

SELECT 
    'User profiles:' as category,
    COUNT(*) as count
FROM profiles;

SELECT 
    'User roles:' as category,
    COUNT(*) as count
FROM user_roles;
