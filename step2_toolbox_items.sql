-- STEP 2: Create Toolbox Items and Link to Skills
-- ===============================================

-- 1. Clear existing toolbox items and skill rewards to start fresh
DELETE FROM skill_rewards;
DELETE FROM toolbox_items;

-- 2. Create the 4 Toolbox Items
INSERT INTO toolbox_items (title, description, category, content, tags, created_at, updated_at)
VALUES 
    ('Prana Pulse', 'A set of science-backed breathing protocols to balance autonomic tone.', 'breathwork', 'Breathing exercises for nervous system balance', ARRAY['breathwork', 'awareness', 'resilience'], NOW(), NOW()),
    ('Elixir Lab', 'Recipes for anti-inflammatory smoothies and quantum-inspired elixirs.', 'nutrition', 'Healthy drink recipes for cellular regeneration', ARRAY['nutrition', 'consistency', 'vitality'], NOW(), NOW()),
    ('Inner Voyage', 'Layered journeys blending focused attention, open awareness & visualization.', 'meditation', 'Meditation techniques for meta-awareness', ARRAY['meditation', 'awareness', 'psychology'], NOW(), NOW()),
    ('Spark Rituals', 'Quick reset rituals: cold showers, gratitude scans, mindful walking prompts.', 'awareness', 'Quick mindfulness practices for daily presence', ARRAY['consistency', 'habit_tracking', 'awareness'], NOW(), NOW());

-- 3. Create skill rewards for Prana Pulse (Breathwork, Awareness)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'prana_pulse', s.id, 15, 3
FROM skills s WHERE s.name = 'breathwork_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'prana_pulse', s.id, 15, 3
FROM skills s WHERE s.name = 'awareness_habit';

-- 4. Create skill rewards for Elixir Lab (Nutrition, Consistency)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'elixir_lab', s.id, 15, 3
FROM skills s WHERE s.name = 'nutrition_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'elixir_lab', s.id, 15, 3
FROM skills s WHERE s.name = 'consistency_habit';

-- 5. Create skill rewards for Inner Voyage (Meditation, Awareness, Psychology)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'inner_voyage', s.id, 15, 3
FROM skills s WHERE s.name = 'meditation_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'inner_voyage', s.id, 15, 3
FROM skills s WHERE s.name = 'awareness_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'inner_voyage', s.id, 15, 3
FROM skills s WHERE s.name = 'psychology_habit';

-- 6. Create skill rewards for Spark Rituals (Consistency, Habit Tracking, Awareness)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'spark_rituals', s.id, 15, 3
FROM skills s WHERE s.name = 'consistency_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'spark_rituals', s.id, 15, 3
FROM skills s WHERE s.name = 'habit_tracking_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'toolbox_item', 'spark_rituals', s.id, 15, 3
FROM skills s WHERE s.name = 'awareness_habit';

-- 7. Create habit pattern rewards for calendar completion (same skills as above)
-- Prana Pulse habit pattern
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'prana_pulse', s.id, 15, 3
FROM skills s WHERE s.name = 'breathwork_habit';

-- Elixir Lab habit pattern
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'elixir_lab', s.id, 15, 3
FROM skills s WHERE s.name = 'nutrition_habit';

-- Inner Voyage habit pattern
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'inner_voyage', s.id, 15, 3
FROM skills s WHERE s.name = 'meditation_habit';

-- Spark Rituals habit pattern
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'spark_rituals', s.id, 15, 3
FROM skills s WHERE s.name = 'awareness_habit';

-- 8. Verify what was created
SELECT 'STEP 2 VERIFICATION' as section, 'Checking what was created' as description;

SELECT 'TOOLBOX_ITEMS' as table_name, COUNT(*) as count FROM toolbox_items;
SELECT 'SKILL_REWARDS' as table_name, COUNT(*) as count FROM skill_rewards;

-- 9. Show toolbox items created
SELECT 'TOOLBOX_ITEMS_CREATED' as section, title, description, category FROM toolbox_items ORDER BY title;

-- 10. Show skill rewards by toolbox item
SELECT 'TOOLBOX_SKILL_REWARDS' as section, 
       sr.activity_id as toolbox_item,
       s.display_name as skill_name,
       ms.display_name as master_stat,
       sr.xp_reward,
       sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE sr.activity_type = 'toolbox_item'
ORDER BY sr.activity_id, s.display_name;

-- 11. Show habit pattern rewards
SELECT 'HABIT_PATTERN_REWARDS' as section, 
       sr.activity_id as habit_pattern,
       s.display_name as skill_name,
       ms.display_name as master_stat,
       sr.xp_reward,
       sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE sr.activity_type = 'habit_pattern'
ORDER BY sr.activity_id, s.display_name;

-- 12. Summary by activity
SELECT 'SUMMARY_BY_ACTIVITY' as section, 
       sr.activity_type,
       sr.activity_id,
       COUNT(*) as skills_linked,
       STRING_AGG(s.display_name, ', ' ORDER BY s.display_name) as linked_skills
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
GROUP BY sr.activity_type, sr.activity_id
ORDER BY sr.activity_type, sr.activity_id; 