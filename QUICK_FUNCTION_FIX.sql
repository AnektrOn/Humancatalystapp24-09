-- ========================================
-- QUICK FUNCTION FIX
-- ========================================
-- This script fixes the function parameter conflict error
-- Run this first, then run the main COMPREHENSIVE_DATABASE_FIX.sql

-- Drop existing functions that have parameter conflicts
DROP FUNCTION IF EXISTS get_xp_to_next_level(integer);
DROP FUNCTION IF EXISTS get_xp_to_next_level(user_total_xp integer);
DROP FUNCTION IF EXISTS get_dashboard_stats(uuid);
DROP FUNCTION IF EXISTS get_dashboard_stats(user_uuid uuid);

-- Create the correct functions
CREATE OR REPLACE FUNCTION get_xp_to_next_level(current_xp INTEGER)
RETURNS INTEGER AS $$
BEGIN
    -- Simple XP calculation: 100 XP per level
    RETURN 100 - (current_xp % 100);
END;
$$ LANGUAGE plpgsql;

-- Create a simple get_dashboard_stats function for testing
CREATE OR REPLACE FUNCTION get_dashboard_stats(user_uuid UUID)
RETURNS JSON AS $$
BEGIN
    RETURN json_build_object(
        'lessons_started', 0,
        'lessons_completed', 0,
        'study_time_this_week', 0,
        'xp_to_next', 100,
        'total_xp', 0,
        'day_streak', 0,
        'achievements', 0,
        'user_name', 'Guest',
        'level', 1
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Test the functions
SELECT 'Functions created successfully' as status;
SELECT get_xp_to_next_level(50) as xp_test_result;
SELECT get_dashboard_stats('00000000-0000-0000-0000-000000000000'::uuid) as dashboard_test_result;

-- ========================================
-- NEXT STEP
-- ========================================
-- After running this script successfully, run the main
-- COMPREHENSIVE_DATABASE_FIX.sql script
