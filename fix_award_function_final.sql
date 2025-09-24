-- Final Fix for Award Activity Skill XP Function
-- ===============================================
-- This fixes the function signature to match frontend calls

-- Drop all existing versions of the function
DROP FUNCTION IF EXISTS award_activity_skill_xp(UUID, VARCHAR, UUID);
DROP FUNCTION IF EXISTS award_activity_skill_xp(UUID, VARCHAR, VARCHAR);

-- Create the correct function that matches frontend calls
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
    reward_count INTEGER := 0;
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
        WHERE sr.activity_type = award_activity_skill_xp.activity_type 
        AND sr.activity_id = award_activity_skill_xp.activity_id
    LOOP
        reward_count := reward_count + 1;
        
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
        
        -- Log the skill update
        RAISE NOTICE 'Updated skill %: % -> % (XP: %)', 
            skill_reward.skill_name, 
            current_skill_value, 
            new_skill_value, 
            skill_reward.xp_reward;
    END LOOP;
    
    -- Check if any rewards were found
    IF reward_count = 0 THEN
        RAISE NOTICE 'No skill rewards found for activity: % %', activity_type, activity_id;
    ELSE
        -- Update master stats using the fixed function
        PERFORM calculate_user_master_stats(user_uuid);
        RAISE NOTICE 'Completed skill XP award for user % activity % (% rewards)', user_uuid, activity_type, reward_count;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Test the function with a habit pattern
SELECT award_activity_skill_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'habit_pattern', 'nutrition');

-- Show the results
SELECT s.display_name, us.current_value, ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY s.display_name;
