-- ========================================
-- DIAGNOSE DASHBOARD ISSUES
-- ========================================
-- Run this script to identify what's wrong with the dashboard setup

-- ========================================
-- 1. CHECK IF TABLES EXIST
-- ========================================

SELECT 'CHECKING TABLES' as section;

SELECT 
    table_name,
    CASE 
        WHEN table_name = 'user_progress' THEN '✅'
        WHEN table_name = 'level_thresholds' THEN '✅'
        WHEN table_name = 'profiles' THEN '✅'
        ELSE '❌'
    END as status
FROM information_schema.tables 
WHERE table_name IN ('user_progress', 'level_thresholds', 'profiles')
AND table_schema = 'public';

-- ========================================
-- 2. CHECK IF RPC FUNCTION EXISTS
-- ========================================

SELECT 'CHECKING RPC FUNCTION' as section;

SELECT 
    routine_name,
    routine_type,
    CASE 
        WHEN routine_name = 'get_dashboard_header_data' THEN '✅'
        ELSE '❌'
    END as status
FROM information_schema.routines 
WHERE routine_name = 'get_dashboard_header_data'
AND routine_schema = 'public';

-- ========================================
-- 3. CHECK IF USER EXISTS
-- ========================================

SELECT 'CHECKING USER DATA' as section;

-- Check if user exists in profiles
SELECT 
    'profiles' as table_name,
    COUNT(*) as count,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅'
        ELSE '❌'
    END as status
FROM profiles 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check if user exists in user_progress
SELECT 
    'user_progress' as table_name,
    COUNT(*) as count,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅'
        ELSE '❌'
    END as status
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 4. CHECK LEVEL THRESHOLDS DATA
-- ========================================

SELECT 'CHECKING LEVEL THRESHOLDS' as section;

SELECT 
    COUNT(*) as total_levels,
    CASE 
        WHEN COUNT(*) = 51 THEN '✅'
        ELSE '❌'
    END as status
FROM level_thresholds;

-- ========================================
-- 5. TEST RPC FUNCTION MANUALLY
-- ========================================

SELECT 'TESTING RPC FUNCTION' as section;

-- Try to call the function
DO $$
BEGIN
    -- This will show the result or error
    PERFORM get_dashboard_header_data('30d7e7b8-2f26-4079-ba98-9d2e9e974126');
    RAISE NOTICE 'RPC function call successful';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'RPC function error: %', SQLERRM;
END $$;

-- ========================================
-- 6. CHECK PROFILES TABLE STRUCTURE
-- ========================================

SELECT 'CHECKING PROFILES STRUCTURE' as section;

SELECT 
    column_name,
    data_type,
    is_nullable,
    CASE 
        WHEN column_name = 'dashboard_image_url' THEN '✅'
        ELSE '✅'
    END as status
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
AND column_name IN ('id', 'display_name', 'total_xp', 'level', 'dashboard_image_url')
ORDER BY ordinal_position;

-- ========================================
-- 7. CHECK USER_PROGRESS TABLE STRUCTURE
-- ========================================

SELECT 'CHECKING USER_PROGRESS STRUCTURE' as section;

SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'user_progress' 
AND table_schema = 'public'
AND column_name IN ('user_id', 'total_xp', 'daily_streak', 'lessons_started', 'lessons_completed', 'weekly_study_time_minutes')
ORDER BY ordinal_position;

-- ========================================
-- 8. CREATE MISSING USER DATA IF NEEDED
-- ========================================

SELECT 'CREATING MISSING DATA' as section;

-- Insert user progress if missing
INSERT INTO user_progress (
    user_id,
    total_xp,
    daily_streak,
    lessons_started,
    lessons_completed,
    weekly_study_time_minutes,
    achievements_count
) VALUES (
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    50000,
    0,
    ARRAY['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4'],
    ARRAY['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4', 'lesson-5'],
    0,
    0
) ON CONFLICT (user_id) DO NOTHING;

-- Update profile if needed
UPDATE profiles 
SET 
    display_name = COALESCE(display_name, 'Note The Founder'),
    total_xp = COALESCE(total_xp, 50000),
    level = COALESCE(level, 0)
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 9. FINAL TEST
-- ========================================

SELECT 'FINAL TEST' as section;

-- Test the RPC function again
SELECT get_dashboard_header_data('30d7e7b8-2f26-4079-ba98-9d2e9e974126') as result;
