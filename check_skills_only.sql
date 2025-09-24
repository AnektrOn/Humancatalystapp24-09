-- Check Skills Table Only
-- =======================

-- Check if skills table exists and count
SELECT COUNT(*) as skills_count FROM skills;
SELECT s.name, s.display_name FROM skills s ORDER BY s.name;

-- Show all existing skills with their details
SELECT 'EXISTING_SKILLS' as section;
SELECT 
    s.id,
    s.name,
    s.display_name,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY s.name;

-- Check if user has any skills data
SELECT 'USER_SKILLS_CHECK' as section;
SELECT COUNT(*) as user_skills_count 
FROM user_skills 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'; 