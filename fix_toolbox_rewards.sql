-- Fix Toolbox Rewards - Using Exact Frontend Skill Names
-- =====================================================

-- 1. First, let's see what skills we actually have with exact names
SELECT 
    'EXISTING_SKILLS' as section,
    s.name,
    s.display_name,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY ms.display_name, s.display_name;

-- 2. Clear existing rewards to start fresh
DELETE FROM skill_rewards WHERE activity_type = 'toolbox_item';
DELETE FROM skill_rewards WHERE activity_type = 'habit_pattern';

-- 3. Create rewards for Prana Pulse (Breathwork, Awareness, Resilience)
-- Look for exact skill names from frontend
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'prana_pulse' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'breathwork_habit' OR s.display_name = 'Breathwork';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'prana_pulse' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'awareness_habit' OR s.display_name = 'Awareness';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'prana_pulse' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'resilience_habit' OR s.display_name = 'Resilience';

-- 4. Create rewards for Elixir Lab (Nutrition, Consistency, Vitality)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'elixir_lab' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'nutrition_habit' OR s.display_name = 'Nutrition';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'elixir_lab' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'consistency_habit' OR s.display_name = 'Consistency';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'elixir_lab' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'vitality_habit' OR s.display_name = 'Vitality';

-- 5. Create rewards for Inner Voyage (Meditation, Awareness, Psychology)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'inner_voyage' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'meditation_habit' OR s.display_name = 'Meditation';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'inner_voyage' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'awareness_habit' OR s.display_name = 'Awareness';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'inner_voyage' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'psychology_habit' OR s.display_name = 'Psychology';

-- 6. Create rewards for Spark Rituals (Consistency, Habit Tracking, Awareness)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'spark_rituals' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'consistency_habit' OR s.display_name = 'Consistency';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'spark_rituals' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'habit_tracking_habit' OR s.display_name = 'Habit Tracking';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'spark_rituals' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'awareness_habit' OR s.display_name = 'Awareness';

-- 7. Create habit pattern rewards for calendar completion (same skills as above)
-- Prana Pulse habit pattern
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'prana_pulse' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'breathwork_habit' OR s.display_name = 'Breathwork';

-- Elixir Lab habit pattern
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'elixir_lab' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'nutrition_habit' OR s.display_name = 'Nutrition';

-- Inner Voyage habit pattern
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'inner_voyage' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'meditation_habit' OR s.display_name = 'Meditation';

-- Spark Rituals habit pattern
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'spark_rituals' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'awareness_habit' OR s.display_name = 'Awareness';

-- 8. Verify what was created
SELECT 
    'FINAL_TOOLBOX_REWARDS' as section,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    ms.display_name as master_stat,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE sr.activity_type IN ('toolbox_item', 'habit_pattern')
ORDER BY sr.activity_type, sr.activity_id, s.display_name;

-- 9. Summary by activity
SELECT 
    'FINAL_SUMMARY' as section,
    sr.activity_type,
    sr.activity_id,
    COUNT(*) as skills_linked,
    STRING_AGG(s.display_name, ', ' ORDER BY s.display_name) as linked_skills
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type IN ('toolbox_item', 'habit_pattern')
GROUP BY sr.activity_type, sr.activity_id
ORDER BY sr.activity_type, sr.activity_id; 