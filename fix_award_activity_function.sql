-- Fix Award Activity Skill XP Function
-- ====================================
-- This fixes the duplicate key constraint error when awarding skill XP

-- Drop the existing function if it exists
DROP FUNCTION IF EXISTS award_activity_skill_xp(UUID, VARCHAR, UUID);

-- Create the fixed function that properly handles master stats updates
CREATE OR REPLACE FUNCTION award_activity_skill_xp(
    user_uuid UUID,
    activity_type VARCHAR(50),
    activity_id UUID DEFAULT NULL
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
        
        -- Log the skill update
        RAISE NOTICE 'Updated skill %: % -> % (XP: %)', 
            skill_reward.skill_name, 
            current_skill_value, 
            new_skill_value, 
            skill_reward.xp_reward;
    END LOOP;
    
    -- Update master stats using the fixed function
    PERFORM calculate_user_master_stats(user_uuid);
    
    RAISE NOTICE 'Completed skill XP award for user % activity %', user_uuid, activity_type;
END;
$$ LANGUAGE plpgsql;

-- Test the function with a sample activity
-- (This will only work if you have skill_rewards data for the activity)
-- SELECT award_activity_skill_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'habit', '11111111-1111-1111-1111-111111111111');

-- Verify the function was created
SELECT 
    routine_name, 
    routine_type 
FROM information_schema.routines 
WHERE routine_name = 'award_activity_skill_xp'; 