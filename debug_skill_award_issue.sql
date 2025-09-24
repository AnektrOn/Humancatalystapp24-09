-- Debug Skill Award Issue
-- =======================

-- 1. Check what skill names exist in the database
SELECT 'AVAILABLE_SKILL_NAMES' as section;

SELECT 
    s.name as skill_name,
    s.display_name as skill_display_name,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY s.name;

-- 2. Check what the RPC function is actually looking for
SELECT 'SKILL_REWARDS_FOR_ELIXIR_LAB' as section;

SELECT 
    sr.activity_type,
    sr.activity_id,
    s.name as skill_name,
    s.display_name as skill_display_name,
    sr.skill_value_increase as skill_points,
    sr.xp_reward
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_id = 'elixir_lab'
ORDER BY sr.activity_type, s.name;

-- 3. Check what happens when we call the function manually
SELECT 'MANUAL_FUNCTION_TEST' as section;

-- Test the function directly with the correct skill names
SELECT update_user_skill_from_iterations(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126'::UUID,
    'consistency_habit'::VARCHAR(255),
    'habit_pattern'::VARCHAR(255),
    'elixir_lab'::VARCHAR(255)
);

SELECT update_user_skill_from_iterations(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126'::UUID,
    'nutrition_habit'::VARCHAR(255),
    'habit_pattern'::VARCHAR(255),
    'elixir_lab'::VARCHAR(255)
);

-- 4. Check if the manual calls worked
SELECT 'AFTER_MANUAL_TEST' as section;

SELECT 
    s.display_name as skill_name,
    us.total_xp_earned as total_skill_points,
    us.current_value as chart_value
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('consistency_habit', 'nutrition_habit')
ORDER BY s.display_name;

-- 5. Check recent progress history
SELECT 'RECENT_PROGRESS_HISTORY' as section;

SELECT 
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
    AND sph.created_at >= NOW() - INTERVAL '10 minutes'
ORDER BY sph.created_at DESC; 