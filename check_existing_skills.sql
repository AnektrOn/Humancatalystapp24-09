-- Check what skills actually exist in the database
-- ===============================================

-- Check if skills table exists and has data
SELECT 'SKILLS_TABLE_CHECK' as section;
SELECT COUNT(*) as skills_count FROM skills;

-- Show all existing skills
SELECT 'EXISTING_SKILLS' as section;
SELECT 
    s.id,
    s.name,
    s.display_name,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY s.name;

-- Check if master_stats table exists and has data
SELECT 'MASTER_STATS_CHECK' as section;
SELECT COUNT(*) as master_stats_count FROM master_stats;

-- Show all existing master stats
SELECT 'EXISTING_MASTER_STATS' as section;
SELECT 
    ms.id,
    ms.name,
    ms.display_name
FROM master_stats ms
ORDER BY ms.name; 