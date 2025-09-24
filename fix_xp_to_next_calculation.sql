-- ========================================
-- FIX XP TO NEXT CALCULATION
-- ========================================
-- This script creates a proper RPC function to calculate XP to next level

-- ========================================
-- 1. CREATE RPC FUNCTION FOR XP TO NEXT
-- ========================================

CREATE OR REPLACE FUNCTION get_xp_to_next_level(user_total_xp INTEGER)
RETURNS INTEGER AS $$
DECLARE
    next_level_xp INTEGER;
BEGIN
    -- Find the next level threshold
    SELECT xp_threshold INTO next_level_xp
    FROM level_thresholds 
    WHERE xp_threshold > user_total_xp
    ORDER BY xp_threshold ASC
    LIMIT 1;
    
    -- Return the difference, or 0 if at max level
    RETURN COALESCE(next_level_xp - user_total_xp, 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================
-- 2. CREATE RPC FUNCTION FOR DASHBOARD DATA
-- ========================================

CREATE OR REPLACE FUNCTION get_dashboard_stats(user_uuid UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
    user_profile RECORD;
    user_progress RECORD;
    xp_to_next INTEGER;
BEGIN
    -- Get user profile data
    SELECT 
        p.total_xp,
        p.level
    INTO user_profile
    FROM profiles p
    WHERE p.id = user_uuid;
    
    -- Get user progress data
    SELECT 
        up.total_xp,
        up.daily_streak,
        up.weekly_study_time_minutes,
        up.lessons_started,
        up.lessons_completed,
        up.achievements_count
    INTO user_progress
    FROM user_progress up
    WHERE up.user_id = user_uuid;
    
    -- Calculate XP to next level using the function
    SELECT get_xp_to_next_level(COALESCE(user_profile.total_xp, 0)) INTO xp_to_next;
    
    -- Build result JSON
    result := json_build_object(
        'lessons_started', COALESCE(array_length(user_progress.lessons_started, 1), 0),
        'lessons_completed', COALESCE(array_length(user_progress.lessons_completed, 1), 0),
        'study_time_this_week', COALESCE(user_progress.weekly_study_time_minutes, 0),
        'xp_to_next', xp_to_next,
        'total_xp', COALESCE(user_profile.total_xp, 0),
        'day_streak', COALESCE(user_progress.daily_streak, 0),
        'achievements', COALESCE(user_progress.achievements_count, 0)
    );
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================
-- 3. TEST THE FUNCTIONS
-- ========================================

-- Test XP to next calculation for different levels
SELECT 'TESTING XP TO NEXT CALCULATION' as test_name;

SELECT 
    0 as total_xp,
    get_xp_to_next_level(0) as xp_to_next,
    'Should be 1000 (level 0 to 1)' as expected;

SELECT 
    50000 as total_xp,
    get_xp_to_next_level(50000) as xp_to_next,
    'Should be 28000 (level 15 to 16)' as expected;

SELECT 
    100000 as total_xp,
    get_xp_to_next_level(100000) as xp_to_next,
    'Should be 30000 (level 16 to 17)' as expected;

-- ========================================
-- 4. TEST DASHBOARD STATS FUNCTION
-- ========================================

-- Get the first user to test with
DO $$
DECLARE
    sample_user_id uuid;
BEGIN
    SELECT id INTO sample_user_id FROM auth.users LIMIT 1;
    
    IF sample_user_id IS NOT NULL THEN
        RAISE NOTICE 'Testing dashboard stats for user: %', sample_user_id;
        RAISE NOTICE 'Result: %', get_dashboard_stats(sample_user_id);
    ELSE
        RAISE NOTICE 'No users found';
    END IF;
END $$;

-- ========================================
-- 5. VERIFICATION
-- ========================================

SELECT 'VERIFICATION' as section;

-- Show level thresholds for reference
SELECT 
    level,
    title,
    xp_threshold,
    LAG(xp_threshold) OVER (ORDER BY level) as prev_threshold,
    xp_threshold - LAG(xp_threshold) OVER (ORDER BY level) as xp_needed
FROM level_thresholds 
WHERE level <= 20
ORDER BY level;
