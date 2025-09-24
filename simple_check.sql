-- Simple Database Check
-- ====================

-- 1. Check if tables exist and have data
SELECT 'SKILLS_TABLE' as table_name, COUNT(*) as row_count FROM skills;
SELECT 'MASTER_STATS_TABLE' as table_name, COUNT(*) as row_count FROM master_stats;
SELECT 'USER_SKILLS_TABLE' as table_name, COUNT(*) as row_count FROM user_skills;
SELECT 'SKILL_REWARDS_TABLE' as table_name, COUNT(*) as row_count FROM skill_rewards;
SELECT 'TOOLBOX_ITEMS_TABLE' as table_name, COUNT(*) as row_count FROM toolbox_items;

-- 2. Check if your user exists in user_skills
SELECT 'YOUR_USER_SKILLS' as section, COUNT(*) as count 
FROM user_skills 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- 3. Show first 5 skills
SELECT 'FIRST_5_SKILLS' as section, name, display_name FROM skills LIMIT 5;

-- 4. Show first 5 master_stats
SELECT 'FIRST_5_MASTER_STATS' as section, name, display_name FROM master_stats LIMIT 5;

-- 5. Show first 5 user_skills for your user
SELECT 'FIRST_5_USER_SKILLS' as section, skill_id, current_value, total_xp_earned 
FROM user_skills 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126' 
LIMIT 5;

-- 6. Show first 5 skill_rewards
SELECT 'FIRST_5_SKILL_REWARDS' as section, activity_type, activity_id, skill_id, xp_reward 
FROM skill_rewards 
LIMIT 5;

-- 7. Check if Inner Voyage exists in toolbox_items
SELECT 'INNER_VOYAGE_CHECK' as section, title, description 
FROM toolbox_items 
WHERE title LIKE '%Inner%' OR title LIKE '%Voyage%';

-- 8. Check if any skill_rewards exist for inner_voyage
SELECT 'INNER_VOYAGE_REWARDS_CHECK' as section, COUNT(*) as count 
FROM skill_rewards 
WHERE activity_id = 'inner_voyage'; 