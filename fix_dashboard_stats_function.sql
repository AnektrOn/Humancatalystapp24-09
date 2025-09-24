-- ========================================
-- FIX DASHBOARD STATS FUNCTION
-- ========================================
-- This script fixes the get_dashboard_stats RPC function to include user_name
-- which is required by the DashboardHeader component

CREATE OR REPLACE FUNCTION get_dashboard_stats(user_uuid UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
    user_profile RECORD;
    user_progress RECORD;
    xp_to_next INTEGER;
    user_display_name TEXT;
BEGIN
    -- Get user profile data including display_name
    SELECT 
        p.total_xp,
        p.level,
        p.display_name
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
    
    -- Get display name with fallback
    user_display_name := COALESCE(user_profile.display_name, 'Guest');
    
    -- Build result JSON with user_name included
    result := json_build_object(
        'lessons_started', COALESCE(array_length(user_progress.lessons_started, 1), 0),
        'lessons_completed', COALESCE(array_length(user_progress.lessons_completed, 1), 0),
        'study_time_this_week', COALESCE(user_progress.weekly_study_time_minutes, 0),
        'xp_to_next', xp_to_next,
        'total_xp', COALESCE(user_profile.total_xp, 0),
        'day_streak', COALESCE(user_progress.daily_streak, 0),
        'achievements', COALESCE(user_progress.achievements_count, 0),
        'user_name', user_display_name
    );
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================
-- TEST THE FIXED FUNCTION
-- ========================================

-- Test the function with a sample user
DO $$
DECLARE
    sample_user_id uuid;
    test_result JSON;
BEGIN
    SELECT id INTO sample_user_id FROM auth.users LIMIT 1;
    
    IF sample_user_id IS NOT NULL THEN
        RAISE NOTICE 'Testing fixed dashboard stats for user: %', sample_user_id;
        test_result := get_dashboard_stats(sample_user_id);
        RAISE NOTICE 'Result: %', test_result;
    ELSE
        RAISE NOTICE 'No users found for testing';
    END IF;
END $$;

-- ========================================
-- VERIFICATION
-- ========================================

SELECT 'FUNCTION FIXED SUCCESSFULLY' as status;
