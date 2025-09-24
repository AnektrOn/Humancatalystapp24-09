-- Complete Toolbox Setup - Clean Version (No ON CONFLICT anywhere)
-- ========================================

-- 1. First, let's see what skills we actually have
SELECT 
    'EXISTING_SKILLS' as test_type,
    s.name,
    s.display_name,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY ms.display_name, s.display_name;

-- 2. Create toolbox items that match the frontend
INSERT INTO toolbox_items (title, description, category, content, tags, created_at, updated_at)
VALUES 
    ('Prana Pulse', 'A set of science-backed breathing protocols to balance autonomic tone.', 'breathwork', 'Breathing exercises for nervous system balance', ARRAY['breathwork', 'awareness', 'resilience'], NOW(), NOW()),
    ('Elixir Lab', 'Recipes for anti-inflammatory smoothies and quantum-inspired elixirs.', 'nutrition', 'Healthy drink recipes for cellular regeneration', ARRAY['nutrition', 'consistency', 'vitality'], NOW(), NOW()),
    ('Inner Voyage', 'Layered journeys blending focused attention, open awareness & visualization.', 'meditation', 'Meditation techniques for meta-awareness', ARRAY['meditation', 'awareness', 'psychology'], NOW(), NOW()),
    ('Spark Rituals', 'Quick reset rituals: cold showers, gratitude scans, mindful walking prompts.', 'awareness', 'Quick mindfulness practices for daily presence', ARRAY['consistency', 'habit_tracking', 'awareness'], NOW(), NOW());

-- 3. Clear existing skill rewards to avoid duplicates
DELETE FROM skill_rewards WHERE activity_type = 'toolbox_item';
DELETE FROM skill_rewards WHERE activity_type = 'habit_pattern';

-- 4. Create skill rewards for Prana Pulse (Breathwork, Awareness)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'prana_pulse' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'breathwork_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'prana_pulse' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'awareness_habit';

-- 5. Create skill rewards for Elixir Lab (Nutrition, Consistency)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'elixir_lab' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'nutrition_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'elixir_lab' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'consistency_habit';

-- 6. Create skill rewards for Inner Voyage (Meditation, Awareness, Psychology)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'inner_voyage' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'meditation_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'inner_voyage' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'awareness_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'inner_voyage' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'psychology_habit';

-- 7. Create skill rewards for Spark Rituals (Consistency, Habit Tracking, Awareness)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'spark_rituals' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'consistency_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'spark_rituals' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'habit_tracking_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'toolbox_item' as activity_type,
    'spark_rituals' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'awareness_habit';

-- 8. Create habit pattern rewards for calendar completion
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'prana_pulse' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'breathwork_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'elixir_lab' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'nutrition_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'inner_voyage' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'meditation_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 
    'habit_pattern' as activity_type,
    'spark_rituals' as activity_id,
    s.id as skill_id,
    15 as xp_reward,
    3 as skill_value_increase
FROM skills s
WHERE s.name = 'awareness_habit';

-- 9. Verify everything was created
SELECT 
    'TOOLBOX_ITEMS_CREATED' as test_type,
    title,
    description,
    category
FROM toolbox_items 
ORDER BY title;

SELECT 
    'SKILL_REWARDS_CREATED' as test_type,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.xp_reward
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type IN ('toolbox_item', 'habit_pattern')
ORDER BY sr.activity_type, sr.activity_id;

-- 10. Test the system
SELECT 
    'TESTING_PRANA_PULSE' as test_type,
    'Testing Prana Pulse completion' as description;
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'breathwork_habit',
    15,
    'habit_pattern',
    'prana_pulse'
);

-- 11. Check results
SELECT 
    'RESULTS_AFTER_TEST' as test_type,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name = 'breathwork_habit'; 