-- Check skills after reset to verify they are at 0
-- Run this after running reset_skills_to_zero.sql

-- ========================================
-- CHECK CURRENT SKILL VALUES
-- ========================================

-- Show all user skills with their current values
SELECT 
    'Current Skill Values' as status,
    s.display_name as skill_name,
    us.current_value as value,
    us.total_xp_earned as total_xp,
    CASE 
        WHEN us.current_value = 0 THEN '✅ RESET'
        ELSE '❌ NOT RESET'
    END as reset_status
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = auth.uid()
ORDER BY s.display_name;

-- Show master stats
SELECT 
    'Master Stats' as status,
    ms.display_name as master_stat,
    ums.calculated_value as value,
    CASE 
        WHEN ums.calculated_value = 0 THEN '✅ RESET'
        ELSE '❌ NOT RESET'
    END as reset_status
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = auth.uid()
ORDER BY ms.display_name;

-- ========================================
-- SUMMARY
-- ========================================

-- Count how many skills are at 0
SELECT 
    'Summary' as status,
    COUNT(*) as total_skills,
    COUNT(CASE WHEN us.current_value = 0 THEN 1 END) as zero_value_skills,
    COUNT(CASE WHEN us.current_value > 0 THEN 1 END) as non_zero_skills,
    CASE 
        WHEN COUNT(CASE WHEN us.current_value > 0 THEN 1 END) = 0 THEN '✅ ALL SKILLS RESET TO 0'
        ELSE '❌ SOME SKILLS NOT RESET'
    END as overall_status
FROM user_skills us
WHERE us.user_id = auth.uid(); 