-- Simple skill system test (no auth.uid() dependency)
-- ========================================

-- 1. Check if skills system exists
SELECT 
    'skills_system' as test_type,
    COUNT(*) as skills_count
FROM skills;

SELECT 
    'master_stats_system' as test_type,
    COUNT(*) as master_stats_count
FROM master_stats;

-- 2. Check if skill rewards exist
SELECT 
    'skill_rewards' as test_type,
    activity_type,
    COUNT(*) as rewards_count
FROM skill_rewards 
GROUP BY activity_type;

-- 3. Show some sample skill rewards
SELECT 
    'sample_rewards' as test_type,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.xp_reward
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
LIMIT 10;

-- 4. Check table structure
SELECT 
    'skill_rewards_structure' as test_type,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name = 'skill_rewards' 
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- 5. Test if the function exists and works
SELECT 
    'function_test' as test_type,
    routine_name,
    routine_type
FROM information_schema.routines 
WHERE routine_name = 'award_skill_xp' 
    AND routine_schema = 'public';

-- 6. Show some sample skills
SELECT 
    'sample_skills' as test_type,
    name,
    display_name,
    max_value
FROM skills 
LIMIT 10;

-- 7. Show some sample master stats
SELECT 
    'sample_master_stats' as test_type,
    name,
    display_name,
    color
FROM master_stats; 