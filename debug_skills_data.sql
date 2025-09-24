-- Debug Skills Data
-- ================

-- Check if user has any skills data
SELECT COUNT(*) as user_skills_count FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check if user has any master stats data
SELECT 'USER_MASTER_STATS_COUNT' as section, COUNT(*) as count 
FROM user_master_stats 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Show all skills with their current values for this user
SELECT 
    s.name as skill_name,
    s.display_name as skill_display_name,
    us.current_value as chart_value,
    us.total_xp_earned as total_xp,
    ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY s.display_name;

-- Show all master stats with their calculated values for this user
SELECT 
    ms.name as master_stat_name,
    ms.display_name as master_stat_display_name,
    ums.calculated_value as chart_value
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY ms.display_name; 