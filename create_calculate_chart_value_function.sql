-- Create the missing calculate_chart_value function
-- ================================================

-- 1. Create the function to calculate chart value from skill points
CREATE OR REPLACE FUNCTION calculate_chart_value(total_skill_points INTEGER)
RETURNS INTEGER AS $$
BEGIN
    -- Convert skill points to chart value (0-100 scale)
    -- 10 skill points = 10 chart points
    -- 100 skill points = 100 chart points (max)
    RETURN LEAST(total_skill_points, 100);
END;
$$ LANGUAGE plpgsql;

-- 2. Test the function
SELECT 'TESTING_CALCULATE_CHART_VALUE' as section;

SELECT 
    0 as skill_points, 
    calculate_chart_value(0) as chart_value
UNION ALL
SELECT 
    10 as skill_points, 
    calculate_chart_value(10) as chart_value
UNION ALL
SELECT 
    50 as skill_points, 
    calculate_chart_value(50) as chart_value
UNION ALL
SELECT 
    100 as skill_points, 
    calculate_chart_value(100) as chart_value
UNION ALL
SELECT 
    150 as skill_points, 
    calculate_chart_value(150) as chart_value;

-- 3. Now test the fixed update_user_skill_from_iterations function
SELECT 'TESTING_FIXED_FUNCTION' as section, 'Testing Inner Voyage completion with fixed function' as description;

-- Complete Inner Voyage once (should add 12 points to each skill)
SELECT update_user_skill_from_iterations(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'meditation_habit',
    'habit_pattern',
    'inner_voyage'
);

SELECT update_user_skill_from_iterations(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'awareness_habit',
    'habit_pattern',
    'inner_voyage'
);

SELECT update_user_skill_from_iterations(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'psychology_habit',
    'habit_pattern',
    'inner_voyage'
);

-- Update master stats
SELECT update_master_stats_from_skills('30d7e7b8-2f26-4079-ba98-9d2e9e974126');

-- 4. Check results after completion
SELECT 'AFTER_COMPLETION' as section, 
       s.display_name as skill_name,
       us.total_xp_earned as total_skill_points,
       us.current_value as chart_value,
       ms.display_name as master_stat,
       ums.calculated_value as master_stat_value
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
JOIN user_master_stats ums ON ms.id = ums.master_stat_id AND ums.user_id = us.user_id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit')
ORDER BY s.display_name;

-- 5. Show progress history with previous and new values
SELECT 'PROGRESS_HISTORY' as section, 
       s.display_name as skill_name,
       sph.xp_earned as skill_points_earned,
       sph.previous_value,
       sph.new_value,
       sph.activity_type,
       sph.activity_id,
       sph.created_at
FROM skill_progress_history sph
JOIN skills s ON sph.skill_id = s.id
WHERE sph.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY sph.created_at DESC; 