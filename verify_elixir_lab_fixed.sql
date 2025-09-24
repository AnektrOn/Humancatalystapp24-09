-- Verify Fixed Elixir Lab Completion
-- ===================================

-- 1. Check the most recent Elixir Lab completion
SELECT 'MOST_RECENT_ELIXIR_LAB_COMPLETION' as section;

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
    AND sph.activity_id = 'elixir_lab'
    AND sph.created_at >= NOW() - INTERVAL '30 minutes'
ORDER BY sph.created_at DESC;

-- 2. Check current skill values for Elixir Lab skills (Consistency and Nutrition)
SELECT 'CURRENT_ELIXIR_LAB_SKILLS' as section;

SELECT 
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
    AND s.name IN ('consistency_habit', 'nutrition_habit')
ORDER BY s.display_name;

-- 3. Check all recent progress (last 30 minutes)
SELECT 'ALL_RECENT_PROGRESS' as section;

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
    AND sph.created_at >= NOW() - INTERVAL '30 minutes'
ORDER BY sph.created_at DESC;

-- 4. Verify Elixir Lab skill rewards exist and are correct
SELECT 'ELIXIR_LAB_SKILL_REWARDS_VERIFICATION' as section;

SELECT 
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.skill_value_increase as skill_points,
    sr.xp_reward
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_id = 'elixir_lab'
ORDER BY sr.activity_type, s.display_name;

-- 5. Summary of all Elixir Lab completions
SELECT 'ELIXIR_LAB_COMPLETION_SUMMARY' as section;

SELECT 
    COUNT(*) as total_completions,
    SUM(sph.xp_earned) as total_skill_points_awarded,
    MIN(sph.created_at) as first_completion,
    MAX(sph.created_at) as last_completion
FROM skill_progress_history sph
WHERE sph.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND sph.activity_id = 'elixir_lab'; 