-- Add Inner Voyage Skill Rewards
-- ==============================

-- First, let's check what skills should be rewarded for inner_voyage
SELECT 
    'INNER_VOYAGE_SKILLS' as section,
    s.name as skill_name,
    s.display_name as skill_display,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit')
ORDER BY s.display_name;

-- Add skill rewards for inner_voyage activity
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'inner_voyage' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit')
ON CONFLICT (activity_type, activity_id, skill_id) DO UPDATE SET
    xp_reward = EXCLUDED.xp_reward,
    skill_value_increase = EXCLUDED.skill_value_increase;

-- Verify the rewards were added
SELECT 
    'VERIFY_INNER_VOYAGE_REWARDS' as section,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_id = 'inner_voyage'
ORDER BY s.display_name;

-- Test the function with inner_voyage
SELECT 
    'TEST_INNER_VOYAGE' as section,
    'Testing award_activity_skill_xp for inner_voyage' as description;

SELECT award_activity_skill_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'habit_pattern', 'inner_voyage');

-- Check the results
SELECT 
    'INNER_VOYAGE_RESULTS' as section,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit')
ORDER BY s.display_name;
