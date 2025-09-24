-- Test Skill System
-- =================
-- Run this to test if the skill system is working properly

-- 1. First, run the master stats function fix
DROP FUNCTION IF EXISTS calculate_user_master_stats(UUID);

CREATE OR REPLACE FUNCTION calculate_user_master_stats(user_uuid UUID)
RETURNS VOID AS $$
BEGIN
    -- Use UPSERT (INSERT ... ON CONFLICT) to handle existing records
    INSERT INTO user_master_stats (user_id, master_stat_id, calculated_value, last_calculated)
    SELECT 
        user_uuid,
        ms.id,
        COALESCE(AVG(us.current_value), 0)::INTEGER,
        NOW()
    FROM master_stats ms
    LEFT JOIN skills s ON s.master_stat_id = ms.id
    LEFT JOIN user_skills us ON us.skill_id = s.id AND us.user_id = user_uuid
    GROUP BY ms.id
    ON CONFLICT (user_id, master_stat_id) DO UPDATE SET
        calculated_value = EXCLUDED.calculated_value,
        last_calculated = EXCLUDED.last_calculated;
END;
$$ LANGUAGE plpgsql;

-- 2. Test the master stats calculation
SELECT calculate_user_master_stats('30d7e7b8-2f26-4079-ba98-9d2e9e974126');

-- 3. Show current skill values
SELECT 
    s.display_name as skill_name,
    us.current_value as chart_value,
    ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY s.display_name;

-- 4. Show master stats
SELECT 
    ms.display_name as master_stat_name,
    ums.calculated_value as chart_value
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY ms.display_name; 