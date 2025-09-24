-- Create comprehensive skill rewards for all habit patterns
-- ========================================

-- 1. Clear existing skill rewards to avoid duplicates
DELETE FROM skill_rewards WHERE activity_type = 'habit_pattern';

-- 2. Insert skill rewards for all habit patterns
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'meditation' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'meditation_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'exercise' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'workout_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'reading' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'reading_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'journaling' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'journaling_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'nutrition' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'nutrition_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'breathwork' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'breathwork_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'awareness' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'awareness_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- 3. Verify all skill rewards were created
SELECT 
    'habit_pattern_rewards' as test_type,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type = 'habit_pattern'
ORDER BY sr.activity_id;

-- 4. Test awarding skill points for "Prana Pulse" (breathwork pattern)
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',  -- Your user ID
    'breathwork_habit',
    15,
    'habit_pattern',
    'breathwork'
);

-- 5. Check if it worked
SELECT 
    'test_result' as test_type,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name = 'breathwork_habit'; 