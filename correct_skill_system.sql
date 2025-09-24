-- Correct Skill System - Based on User Requirements
-- ================================================

-- 1. Clear existing data to start fresh
DELETE FROM skill_rewards;
DELETE FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
DELETE FROM user_master_stats WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- 2. Create user_skills records with proper structure
INSERT INTO user_skills (user_id, skill_id, current_value, total_xp_earned, created_at)
SELECT 
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126' as user_id,
    s.id as skill_id,
    0 as current_value,  -- This will be calculated from iterations
    0 as total_xp_earned, -- This will be calculated from iterations
    NOW() as created_at
FROM skills s;

-- 3. Create user_master_stats records
INSERT INTO user_master_stats (user_id, master_stat_id, calculated_value, created_at)
SELECT 
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126' as user_id,
    ms.id as master_stat_id,
    0 as calculated_value, -- This will be calculated from skills
    NOW() as created_at
FROM master_stats ms;

-- 4. Create skill rewards with different skill points per activity
-- Prana Pulse (10 skill points - complex activity)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'prana_pulse', s.id, 15, 10  -- 10 skill points
FROM skills s WHERE s.name = 'breathwork_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'prana_pulse', s.id, 15, 10  -- 10 skill points
FROM skills s WHERE s.name = 'awareness_habit';

-- Elixir Lab (8 skill points - moderate activity)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'elixir_lab', s.id, 12, 8  -- 8 skill points
FROM skills s WHERE s.name = 'nutrition_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'elixir_lab', s.id, 12, 8  -- 8 skill points
FROM skills s WHERE s.name = 'consistency_habit';

-- Inner Voyage (12 skill points - very complex activity)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'inner_voyage', s.id, 18, 12  -- 12 skill points
FROM skills s WHERE s.name = 'meditation_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'inner_voyage', s.id, 18, 12  -- 12 skill points
FROM skills s WHERE s.name = 'awareness_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'inner_voyage', s.id, 18, 12  -- 12 skill points
FROM skills s WHERE s.name = 'psychology_habit';

-- Spark Rituals (6 skill points - moderate activity)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'spark_rituals', s.id, 9, 6  -- 6 skill points
FROM skills s WHERE s.name = 'consistency_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'spark_rituals', s.id, 9, 6  -- 6 skill points
FROM skills s WHERE s.name = 'habit_tracking_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'spark_rituals', s.id, 9, 6  -- 6 skill points
FROM skills s WHERE s.name = 'awareness_habit';

-- Simple habits (1-3 skill points - basic activities)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'drink_water', s.id, 3, 1  -- 1 skill point
FROM skills s WHERE s.name = 'nutrition_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'meditation', s.id, 6, 3  -- 3 skill points
FROM skills s WHERE s.name = 'meditation_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'exercise', s.id, 6, 3  -- 3 skill points
FROM skills s WHERE s.name = 'workout_habit';

-- 5. Create habit pattern rewards for toolbox items (same skill points as toolbox_item)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'prana_pulse', s.id, 15, 10  -- 10 skill points
FROM skills s WHERE s.name = 'breathwork_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'elixir_lab', s.id, 12, 8  -- 8 skill points
FROM skills s WHERE s.name = 'nutrition_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'inner_voyage', s.id, 18, 12  -- 12 skill points
FROM skills s WHERE s.name = 'meditation_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'spark_rituals', s.id, 9, 6  -- 6 skill points
FROM skills s WHERE s.name = 'awareness_habit';

-- 6. Verify what was created
SELECT 'SKILL_REWARDS_CREATED' as section, 
       sr.activity_type,
       sr.activity_id,
       s.display_name as skill_name,
       sr.skill_value_increase as skill_points,
       sr.xp_reward
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
ORDER BY sr.activity_type, sr.activity_id, s.display_name;

-- 7. Show summary by activity
SELECT 'ACTIVITY_SUMMARY' as section, 
       sr.activity_id,
       sr.activity_type,
       COUNT(*) as skills_affected,
       SUM(sr.skill_value_increase) as total_skill_points,
       STRING_AGG(s.display_name || ' (+' || sr.skill_value_increase || ')', ', ' ORDER BY s.display_name) as skill_breakdown
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
GROUP BY sr.activity_id, sr.activity_type
ORDER BY sr.activity_type, sr.activity_id; 