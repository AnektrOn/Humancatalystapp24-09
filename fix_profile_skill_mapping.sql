-- Fix Profile Skill Mapping
-- =========================

-- 1. Check what skill names actually exist in the database
SELECT 'ACTUAL_SKILL_NAMES_IN_DATABASE' as section;

SELECT 
    s.name as skill_name,
    s.display_name as skill_display_name,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY s.name;

-- 2. Check what master stat names exist
SELECT 'ACTUAL_MASTER_STAT_NAMES_IN_DATABASE' as section;

SELECT 
    ms.name as master_stat_name,
    ms.display_name as master_stat_display_name
FROM master_stats ms
ORDER BY ms.name;

-- 3. Check current user skills to see what's available
SELECT 'CURRENT_USER_SKILLS' as section;

SELECT 
    s.name as skill_name,
    s.display_name as skill_display_name,
    us.current_value as chart_value,
    us.total_xp_earned as total_skill_points,
    ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY s.display_name;

-- 4. Check current user master stats
SELECT 'CURRENT_USER_MASTER_STATS' as section;

SELECT 
    ms.name as master_stat_name,
    ms.display_name as master_stat_display_name,
    ums.calculated_value as chart_value
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY ms.display_name; 