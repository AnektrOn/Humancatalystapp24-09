-- Check what skills exist in the database
-- ========================================

-- 1. List all skills with their master stats
SELECT 
    'all_skills' as test_type,
    s.name,
    s.display_name,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY ms.display_name, s.display_name;

-- 2. Check if the skills we're trying to use exist
SELECT 
    'skill_check' as test_type,
    'meditation_habit' as skill_name,
    CASE WHEN EXISTS (SELECT 1 FROM skills WHERE name = 'meditation_habit') THEN 'EXISTS' ELSE 'MISSING' END as status
UNION ALL
SELECT 
    'skill_check' as test_type,
    'workout_habit' as skill_name,
    CASE WHEN EXISTS (SELECT 1 FROM skills WHERE name = 'workout_habit') THEN 'EXISTS' ELSE 'MISSING' END as status
UNION ALL
SELECT 
    'skill_check' as test_type,
    'reading_habit' as skill_name,
    CASE WHEN EXISTS (SELECT 1 FROM skills WHERE name = 'reading_habit') THEN 'EXISTS' ELSE 'MISSING' END as status
UNION ALL
SELECT 
    'skill_check' as test_type,
    'journaling_habit' as skill_name,
    CASE WHEN EXISTS (SELECT 1 FROM skills WHERE name = 'journaling_habit') THEN 'EXISTS' ELSE 'MISSING' END as status
UNION ALL
SELECT 
    'skill_check' as test_type,
    'nutrition_habit' as skill_name,
    CASE WHEN EXISTS (SELECT 1 FROM skills WHERE name = 'nutrition_habit') THEN 'EXISTS' ELSE 'MISSING' END as status
UNION ALL
SELECT 
    'skill_check' as test_type,
    'breathwork_habit' as skill_name,
    CASE WHEN EXISTS (SELECT 1 FROM skills WHERE name = 'breathwork_habit') THEN 'EXISTS' ELSE 'MISSING' END as status
UNION ALL
SELECT 
    'skill_check' as test_type,
    'awareness_habit' as skill_name,
    CASE WHEN EXISTS (SELECT 1 FROM skills WHERE name = 'awareness_habit') THEN 'EXISTS' ELSE 'MISSING' END as status; 