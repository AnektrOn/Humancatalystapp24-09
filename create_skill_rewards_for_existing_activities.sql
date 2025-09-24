-- Create skill rewards for existing habits and toolbox items
-- This script will add skill rewards for activities that already exist in your database

-- ========================================
-- FIRST, LET'S SEE WHAT ACTIVITIES EXIST
-- ========================================

-- Check what habits exist
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits') THEN
        RAISE NOTICE '=== FOUND HABITS TABLE ===';
    ELSE
        RAISE NOTICE '=== NO HABITS TABLE FOUND ===';
    END IF;
END $$;

-- Check what toolbox items exist
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'toolbox_items') THEN
        RAISE NOTICE '=== FOUND TOOLBOX_ITEMS TABLE ===';
    ELSE
        RAISE NOTICE '=== NO TOOLBOX_ITEMS TABLE FOUND ===';
    END IF;
END $$;

-- ========================================
-- CREATE SKILL REWARDS FOR HABITS
-- ========================================

-- Add skill rewards for existing habits
-- This will add rewards for each habit based on common habit types

-- Morning Exercise / Workout habits
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', h.id, s.id, 15, 3
FROM habits h, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits')
  AND s.name = 'movement'
  AND (LOWER(h.title) LIKE '%exercise%' OR LOWER(h.title) LIKE '%workout%' OR LOWER(h.title) LIKE '%gym%' OR LOWER(h.title) LIKE '%run%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', h.id, s.id, 10, 2
FROM habits h, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits')
  AND s.name = 'workout_habit'
  AND (LOWER(h.title) LIKE '%exercise%' OR LOWER(h.title) LIKE '%workout%' OR LOWER(h.title) LIKE '%gym%' OR LOWER(h.title) LIKE '%run%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Meditation habits
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', h.id, s.id, 20, 4
FROM habits h, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits')
  AND s.name = 'meditation_habit'
  AND (LOWER(h.title) LIKE '%meditation%' OR LOWER(h.title) LIKE '%mindfulness%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', h.id, s.id, 15, 3
FROM habits h, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits')
  AND s.name = 'awareness'
  AND (LOWER(h.title) LIKE '%meditation%' OR LOWER(h.title) LIKE '%mindfulness%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Reading habits
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', h.id, s.id, 25, 5
FROM habits h, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits')
  AND s.name = 'reading'
  AND (LOWER(h.title) LIKE '%read%' OR LOWER(h.title) LIKE '%book%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Journaling habits
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', h.id, s.id, 15, 3
FROM habits h, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits')
  AND s.name = 'journaling_habit'
  AND (LOWER(h.title) LIKE '%journal%' OR LOWER(h.title) LIKE '%write%' OR LOWER(h.title) LIKE '%diary%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Nutrition habits
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', h.id, s.id, 15, 3
FROM habits h, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits')
  AND s.name = 'nutrition'
  AND (LOWER(h.title) LIKE '%eat%' OR LOWER(h.title) LIKE '%nutrition%' OR LOWER(h.title) LIKE '%diet%' OR LOWER(h.title) LIKE '%meal%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Breathwork habits
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', h.id, s.id, 15, 3
FROM habits h, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits')
  AND s.name = 'breathwork'
  AND (LOWER(h.title) LIKE '%breath%' OR LOWER(h.title) LIKE '%breathing%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Consistency reward for all habits
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', h.id, s.id, 5, 1
FROM habits h, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits')
  AND s.name = 'consistency'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- ========================================
-- CREATE SKILL REWARDS FOR TOOLBOX ITEMS
-- ========================================

-- Add skill rewards for existing toolbox items
-- This will add rewards based on toolbox item types

-- Meditation tools
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 20, 4
FROM toolbox_items t, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'toolbox_items')
  AND s.name = 'meditation_habit'
  AND (LOWER(t.title) LIKE '%meditation%' OR LOWER(t.title) LIKE '%mindfulness%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 15, 3
FROM toolbox_items t, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'toolbox_items')
  AND s.name = 'awareness'
  AND (LOWER(t.title) LIKE '%meditation%' OR LOWER(t.title) LIKE '%mindfulness%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Breathwork tools
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 15, 3
FROM toolbox_items t, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'toolbox_items')
  AND s.name = 'breathwork'
  AND (LOWER(t.title) LIKE '%breath%' OR LOWER(t.title) LIKE '%breathing%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Creative tools
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 20, 4
FROM toolbox_items t, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'toolbox_items')
  AND s.name = 'creative_expression'
  AND (LOWER(t.title) LIKE '%creative%' OR LOWER(t.title) LIKE '%art%' OR LOWER(t.title) LIKE '%draw%' OR LOWER(t.title) LIKE '%paint%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Learning tools
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 15, 3
FROM toolbox_items t, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'toolbox_items')
  AND s.name = 'reading'
  AND (LOWER(t.title) LIKE '%learn%' OR LOWER(t.title) LIKE '%study%' OR LOWER(t.title) LIKE '%read%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Psychology tools
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 20, 4
FROM toolbox_items t, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'toolbox_items')
  AND s.name = 'psychology'
  AND (LOWER(t.title) LIKE '%psychology%' OR LOWER(t.title) LIKE '%behavior%' OR LOWER(t.title) LIKE '%mind%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Shadow work tools
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 25, 5
FROM toolbox_items t, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'toolbox_items')
  AND s.name = 'shadow_work'
  AND (LOWER(t.title) LIKE '%shadow%' OR LOWER(t.title) LIKE '%unconscious%' OR LOWER(t.title) LIKE '%pattern%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Community tools
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 15, 3
FROM toolbox_items t, skills s 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'toolbox_items')
  AND s.name = 'community_engagement'
  AND (LOWER(t.title) LIKE '%community%' OR LOWER(t.title) LIKE '%social%' OR LOWER(t.title) LIKE '%group%')
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- ========================================
-- SHOW RESULTS
-- ========================================

-- Show all created skill rewards
SELECT 
    'skill_rewards' as table_name,
    activity_type,
    activity_id,
    skill_id,
    xp_reward,
    skill_value_increase
FROM skill_rewards 
ORDER BY activity_type, activity_id;

-- Show count of rewards by activity type
SELECT 
    activity_type,
    COUNT(*) as reward_count
FROM skill_rewards 
GROUP BY activity_type
ORDER BY activity_type;

-- Show rewards with skill names
SELECT 
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
ORDER BY sr.activity_type, sr.activity_id, s.display_name; 