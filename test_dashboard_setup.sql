-- ========================================
-- TEST DASHBOARD SETUP
-- ========================================
-- This script tests all dashboard components to ensure they work correctly

-- ========================================
-- 1. TEST USER_PROGRESS TABLE STRUCTURE
-- ========================================

SELECT 'TESTING USER_PROGRESS TABLE' as test_section;

-- Check if all required columns exist
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'user_progress' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- ========================================
-- 2. TEST LEVEL_THRESHOLDS TABLE
-- ========================================

SELECT 'TESTING LEVEL_THRESHOLDS TABLE' as test_section;

-- Check level thresholds data
SELECT 
    level,
    title,
    xp_threshold
FROM level_thresholds 
ORDER BY level 
LIMIT 10;

-- ========================================
-- 3. TEST CALCULATE_USER_LEVEL_AND_XP FUNCTION
-- ========================================

SELECT 'TESTING LEVEL CALCULATION FUNCTION' as test_section;

-- Test level calculation for different XP values
SELECT 
    0 as total_xp,
    (calculate_user_level_and_xp(0)).*;

SELECT 
    5000 as total_xp,
    (calculate_user_level_and_xp(5000)).*;

SELECT 
    50000 as total_xp,
    (calculate_user_level_and_xp(50000)).*;

-- ========================================
-- 4. TEST GET_XP_TO_NEXT_LEVEL FUNCTION
-- ========================================

SELECT 'TESTING XP TO NEXT FUNCTION' as test_section;

SELECT 
    0 as total_xp,
    get_xp_to_next_level(0) as xp_to_next,
    'Should be 1000' as expected;

SELECT 
    50000 as total_xp,
    get_xp_to_next_level(50000) as xp_to_next,
    'Should be 28000' as expected;

-- ========================================
-- 5. TEST GET_DASHBOARD_STATS FUNCTION
-- ========================================

SELECT 'TESTING DASHBOARD STATS FUNCTION' as test_section;

-- Test with a sample user
DO $$
DECLARE
    sample_user_id uuid;
    test_result JSON;
BEGIN
    SELECT id INTO sample_user_id FROM auth.users LIMIT 1;
    
    IF sample_user_id IS NOT NULL THEN
        RAISE NOTICE 'Testing dashboard stats for user: %', sample_user_id;
        test_result := get_dashboard_stats(sample_user_id);
        RAISE NOTICE 'Result: %', test_result;
    ELSE
        RAISE NOTICE 'No users found for testing';
    END IF;
END $$;

-- ========================================
-- 6. TEST PROFILES TABLE
-- ========================================

SELECT 'TESTING PROFILES TABLE' as test_section;

-- Check profiles structure
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
AND column_name IN ('id', 'display_name', 'total_xp', 'level', 'dashboard_image_url')
ORDER BY ordinal_position;

-- ========================================
-- 7. VERIFICATION SUMMARY
-- ========================================

SELECT 'DASHBOARD SETUP VERIFICATION COMPLETE' as status;
