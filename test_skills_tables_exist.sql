-- Test if skills tables exist
-- ========================================

-- 1. Check if tables exist
SELECT 
    'table_check' as test_type,
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
    AND table_name IN ('master_stats', 'skills', 'user_skills', 'user_master_stats', 'skill_rewards', 'skill_progress_history')
ORDER BY table_name;

-- 2. Check if the award_skill_xp function exists
SELECT 
    'function_check' as test_type,
    routine_name,
    routine_type
FROM information_schema.routines 
WHERE routine_schema = 'public' 
    AND routine_name = 'award_skill_xp';

-- 3. Check table structures
SELECT 
    'master_stats_structure' as test_type,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'master_stats' 
    AND table_schema = 'public'
ORDER BY ordinal_position;

SELECT 
    'skills_structure' as test_type,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'skills' 
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- 4. Check if there's any data
SELECT 
    'master_stats_count' as test_type,
    COUNT(*) as count
FROM master_stats;

SELECT 
    'skills_count' as test_type,
    COUNT(*) as count
FROM skills; 