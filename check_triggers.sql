-- Check for triggers that might be calling award_skill_xp
-- ========================================

-- 1. Check all triggers in the database
SELECT 
    'all_triggers' as check_type,
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers 
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- 2. Check specifically for triggers on user_skills table
SELECT 
    'user_skills_triggers' as check_type,
    trigger_name,
    event_manipulation,
    action_statement
FROM information_schema.triggers 
WHERE trigger_schema = 'public' 
    AND event_object_table = 'user_skills';

-- 3. Check for triggers on skill_progress_history table
SELECT 
    'progress_history_triggers' as check_type,
    trigger_name,
    event_manipulation,
    action_statement
FROM information_schema.triggers 
WHERE trigger_schema = 'public' 
    AND event_object_table = 'skill_progress_history';

-- 4. Check for any function calls in trigger definitions
SELECT 
    'trigger_function_calls' as check_type,
    trigger_name,
    action_statement
FROM information_schema.triggers 
WHERE trigger_schema = 'public' 
    AND action_statement LIKE '%award_skill_xp%';

-- 5. Check if there are any RLS policies that might be causing issues
SELECT 
    'rls_policies' as check_type,
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE schemaname = 'public'
    AND tablename IN ('user_skills', 'skill_progress_history', 'skill_rewards'); 