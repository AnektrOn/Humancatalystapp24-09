-- Simple Skill System Fix
-- =======================

-- 1. Fix the master stats function
DROP FUNCTION IF EXISTS calculate_user_master_stats(UUID);

CREATE OR REPLACE FUNCTION calculate_user_master_stats(user_uuid UUID)
RETURNS VOID AS $$
BEGIN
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

-- 2. Fix the award function
DROP FUNCTION IF EXISTS award_activity_skill_xp(UUID, VARCHAR, VARCHAR);

CREATE OR REPLACE FUNCTION award_activity_skill_xp(
    user_uuid UUID,
    activity_type VARCHAR(50),
    activity_id VARCHAR(255)
)
RETURNS VOID AS $$
DECLARE
    skill_reward RECORD;
    current_skill_value INTEGER;
    new_skill_value INTEGER;
BEGIN
    -- Loop through all skill rewards for this activity
    FOR skill_reward IN 
        SELECT 
            sr.skill_id,
            sr.xp_reward,
            sr.skill_value_increase,
            s.name as skill_name
        FROM skill_rewards sr
        JOIN skills s ON sr.skill_id = s.id
        WHERE sr.activity_type = activity_type 
        AND sr.activity_id = activity_id
    LOOP
        -- Get current skill value
        SELECT COALESCE(us.current_value, 0) INTO current_skill_value
        FROM user_skills us
        WHERE us.user_id = user_uuid AND us.skill_id = skill_reward.skill_id;
        
        -- Calculate new skill value (cap at 100)
        new_skill_value := LEAST(current_skill_value + skill_reward.skill_value_increase, 100);
        
        -- Update or insert user skill
        INSERT INTO user_skills (user_id, skill_id, current_value, total_xp_earned, last_updated)
        VALUES (user_uuid, skill_reward.skill_id, new_skill_value, skill_reward.xp_reward, NOW())
        ON CONFLICT (user_id, skill_id) DO UPDATE SET
            current_value = EXCLUDED.current_value,
            total_xp_earned = user_skills.total_xp_earned + EXCLUDED.total_xp_earned,
            last_updated = EXCLUDED.last_updated;
        
        RAISE NOTICE 'Updated skill %: % -> %', skill_reward.skill_name, current_skill_value, new_skill_value;
    END LOOP;
    
    -- Update master stats
    PERFORM calculate_user_master_stats(user_uuid);
    
    RAISE NOTICE 'Completed skill XP award for user % activity %', user_uuid, activity_type;
END;
$$ LANGUAGE plpgsql;

-- 3. Test the functions
SELECT calculate_user_master_stats('30d7e7b8-2f26-4079-ba98-9d2e9e974126');

-- 4. Show current state
SELECT s.display_name, us.current_value, ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY s.display_name;
