-- Check toolbox skill rewards
-- ========================================

-- 1. Check if "Prana Pulse" exists in toolbox_items
SELECT 
    'toolbox_items' as test_type,
    id,
    title,
    description,
    category
FROM toolbox_items 
WHERE title ILIKE '%prana%' OR title ILIKE '%pulse%';

-- 2. Check all toolbox items
SELECT 
    'all_toolbox_items' as test_type,
    id,
    title,
    category
FROM toolbox_items 
ORDER BY title;

-- 3. Check skill rewards for toolbox items
SELECT 
    'skill_rewards_toolbox' as test_type,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.xp_reward
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type = 'toolbox_item'
ORDER BY sr.activity_id;

-- 4. Check if there are any skill rewards for "Prana Pulse"
SELECT 
    'prana_pulse_rewards' as test_type,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.xp_reward
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_id ILIKE '%prana%' OR sr.activity_id ILIKE '%pulse%';

-- 5. Check what skills exist for breathwork/meditation
SELECT 
    'breathwork_skills' as test_type,
    s.name,
    s.display_name,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE s.name ILIKE '%breath%' OR s.name ILIKE '%meditation%' OR s.name ILIKE '%awareness%'; 