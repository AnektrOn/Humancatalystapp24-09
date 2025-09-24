-- Diagnostic Check - What's Actually in the Database?
-- =================================================

-- 1. Check if skills table exists and has data
SELECT 
    'SKILLS_TABLE_CHECK' as test_type,
    COUNT(*) as total_skills,
    COUNT(CASE WHEN name IS NOT NULL THEN 1 END) as skills_with_names,
    COUNT(CASE WHEN display_name IS NOT NULL THEN 1 END) as skills_with_display_names
FROM skills;

-- 2. List all skills with their exact names
SELECT 
    'ALL_SKILLS' as test_type,
    id,
    name,
    display_name,
    master_stat_id
FROM skills
ORDER BY name;

-- 3. Check master_stats table
SELECT 
    'MASTER_STATS' as test_type,
    id,
    name,
    display_name
FROM master_stats
ORDER BY name;

-- 4. Check if toolbox_items table exists
SELECT 
    'TOOLBOX_ITEMS_CHECK' as test_type,
    COUNT(*) as total_items
FROM toolbox_items;

-- 5. Check if skill_rewards table exists
SELECT 
    'SKILL_REWARDS_CHECK' as test_type,
    COUNT(*) as total_rewards,
    COUNT(DISTINCT activity_type) as activity_types,
    COUNT(DISTINCT activity_id) as activity_ids
FROM skill_rewards;

-- 6. Check user_skills for your user
SELECT 
    'USER_SKILLS_CHECK' as test_type,
    COUNT(*) as total_user_skills,
    COUNT(CASE WHEN current_value > 0 THEN 1 END) as skills_with_values
FROM user_skills 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- 7. Check if the specific skill names we're looking for exist
SELECT 
    'SPECIFIC_SKILL_CHECK' as test_type,
    'breathwork_habit' as looking_for,
    CASE WHEN EXISTS (SELECT 1 FROM skills WHERE name = 'breathwork_habit') 
         THEN 'EXISTS' ELSE 'NOT_FOUND' END as status;

SELECT 
    'SPECIFIC_SKILL_CHECK' as test_type,
    'awareness_habit' as looking_for,
    CASE WHEN EXISTS (SELECT 1 FROM skills WHERE name = 'awareness_habit') 
         THEN 'EXISTS' ELSE 'NOT_FOUND' END as status;

SELECT 
    'SPECIFIC_SKILL_CHECK' as test_type,
    'nutrition_habit' as looking_for,
    CASE WHEN EXISTS (SELECT 1 FROM skills WHERE name = 'nutrition_habit') 
         THEN 'EXISTS' ELSE 'NOT_FOUND' END as status;

SELECT 
    'SPECIFIC_SKILL_CHECK' as test_type,
    'meditation_habit' as looking_for,
    CASE WHEN EXISTS (SELECT 1 FROM skills WHERE name = 'meditation_habit') 
         THEN 'EXISTS' ELSE 'NOT_FOUND' END as status;

-- 8. Show the actual skill names that contain 'breath'
SELECT 
    'BREATH_SKILLS' as test_type,
    name,
    display_name
FROM skills 
WHERE name LIKE '%breath%' OR display_name LIKE '%breath%';

-- 9. Show the actual skill names that contain 'awareness'
SELECT 
    'AWARENESS_SKILLS' as test_type,
    name,
    display_name
FROM skills 
WHERE name LIKE '%aware%' OR display_name LIKE '%aware%';

-- 10. Show the actual skill names that contain 'nutrition'
SELECT 
    'NUTRITION_SKILLS' as test_type,
    name,
    display_name
FROM skills 
WHERE name LIKE '%nutrition%' OR display_name LIKE '%nutrition%' OR name LIKE '%eat%' OR display_name LIKE '%eat%';

-- 11. Show the actual skill names that contain 'meditation'
SELECT 
    'MEDITATION_SKILLS' as test_type,
    name,
    display_name
FROM skills 
WHERE name LIKE '%meditation%' OR display_name LIKE '%meditation%' OR name LIKE '%mindful%' OR display_name LIKE '%mindful%'; 