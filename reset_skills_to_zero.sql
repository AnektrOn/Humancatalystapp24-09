-- Reset All User Skills to 0
-- ==========================
-- This will set all skills to 0 so you can test the calendar button functionality

-- Update all user skills to 0
UPDATE user_skills 
SET 
    current_value = 0,
    total_xp_earned = 0,
    last_updated = NOW()
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Recalculate master stats (they should all be 0 now)
SELECT calculate_user_master_stats('30d7e7b8-2f26-4079-ba98-9d2e9e974126');

-- Verify all skills are now 0
SELECT 
    s.display_name as skill_name,
    us.current_value as chart_value,
    us.total_xp_earned as total_xp,
    ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY s.display_name;

-- Verify master stats are also 0
SELECT 
    ms.display_name as master_stat_name,
    ums.calculated_value as chart_value
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY ms.display_name; 