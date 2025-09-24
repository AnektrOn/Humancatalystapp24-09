-- Simple Step-by-Step System Check
-- ========================================

-- 1. Check if skills table has data
SELECT 
    'SKILLS_COUNT' as test_type,
    COUNT(*) as total_skills
FROM skills;

-- 2. Check if master_stats table has data
SELECT 
    'MASTER_STATS_COUNT' as test_type,
    COUNT(*) as total_master_stats
FROM master_stats;

-- 3. Check if skill_rewards table has data
SELECT 
    'SKILL_REWARDS_COUNT' as test_type,
    COUNT(*) as total_rewards
FROM skill_rewards;

-- 4. Check if toolbox_items table has data
SELECT 
    'TOOLBOX_ITEMS_COUNT' as test_type,
    COUNT(*) as total_toolbox_items
FROM toolbox_items;

-- 5. Check if user_skills table has data for your user
SELECT 
    'USER_SKILLS_COUNT' as test_type,
    COUNT(*) as total_user_skills
FROM user_skills 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- 6. Check if user_master_stats table has data for your user
SELECT 
    'USER_MASTER_STATS_COUNT' as test_type,
    COUNT(*) as total_user_master_stats
FROM user_master_stats 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- 7. List first 5 skills
SELECT 
    'FIRST_5_SKILLS' as test_type,
    s.name,
    s.display_name
FROM skills s
LIMIT 5;

-- 8. List first 5 skill rewards
SELECT 
    'FIRST_5_SKILL_REWARDS' as test_type,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
LIMIT 5;

-- 9. List first 5 toolbox items
SELECT 
    'FIRST_5_TOOLBOX_ITEMS' as test_type,
    title,
    description
FROM toolbox_items 
LIMIT 5;

-- 10. Check if your user exists in user_skills
SELECT 
    'USER_SKILLS_SAMPLE' as test_type,
    s.display_name as skill_name,
    us.current_value
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
LIMIT 5; 