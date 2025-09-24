-- Create skill rewards for toolbox items
-- ========================================

-- 1. Insert skill rewards for toolbox items
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'breathwork_habit' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'breathwork_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'nutrition_habit' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'nutrition_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'meditation_habit' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'meditation_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'awareness_habit' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'awareness_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- 2. Verify the skill rewards were created
SELECT 
    'toolbox_rewards' as test_type,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type = 'toolbox_item'
ORDER BY sr.activity_id;

-- 3. Test awarding skill points for a toolbox item
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',  -- Your user ID
    'breathwork_habit',
    15,
    'toolbox_item',
    'breathwork_habit'
);

-- 4. Check if it worked
SELECT 
    'test_result' as test_type,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name = 'breathwork_habit'; 