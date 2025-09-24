-- Fix RPC Function for Activity Skill Awards
-- ==========================================

-- 1. Create a new RPC function that handles multiple skills per activity
CREATE OR REPLACE FUNCTION award_activity_skill_xp(
    user_uuid UUID,
    activity_type VARCHAR(255),
    activity_id VARCHAR(255)
)
RETURNS VOID AS $$
DECLARE
    skill_reward RECORD;
BEGIN
    -- Loop through all skill rewards for this activity
    FOR skill_reward IN 
        SELECT 
            sr.skill_id,
            s.name as skill_name,
            sr.skill_value_increase,
            sr.xp_reward
        FROM skill_rewards sr
        JOIN skills s ON sr.skill_id = s.id
        WHERE sr.activity_type = award_activity_skill_xp.activity_type
            AND sr.activity_id = award_activity_skill_xp.activity_id
    LOOP
        -- Award skill points for each skill
        PERFORM update_user_skill_from_iterations(
            user_uuid,
            skill_reward.skill_name,
            activity_type,
            activity_id
        );
        
        RAISE NOTICE 'Awarded % skill points to skill: %', 
            skill_reward.skill_value_increase, 
            skill_reward.skill_name;
    END LOOP;
    
    -- Update master stats
    PERFORM update_master_stats_from_skills(user_uuid);
    
    RAISE NOTICE 'Completed skill award for activity: % %', activity_type, activity_id;
END;
$$ LANGUAGE plpgsql;

-- 2. Test the new RPC function
SELECT 'TESTING_NEW_RPC_FUNCTION' as section;

SELECT award_activity_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126'::UUID,
    'habit_pattern'::VARCHAR(255),
    'elixir_lab'::VARCHAR(255)
);

-- 3. Check the results
SELECT 'AFTER_NEW_RPC_TEST' as section;

SELECT 
    s.display_name as skill_name,
    us.total_xp_earned as total_skill_points,
    us.current_value as chart_value
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('consistency_habit', 'nutrition_habit')
ORDER BY s.display_name;

-- 4. Check recent progress history
SELECT 'RECENT_PROGRESS_AFTER_RPC' as section;

SELECT 
    s.display_name as skill_name,
    sph.xp_earned as skill_points_earned,
    sph.previous_value,
    sph.new_value,
    sph.activity_type,
    sph.activity_id,
    sph.created_at
FROM skill_progress_history sph
JOIN skills s ON sph.skill_id = s.id
WHERE sph.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND sph.created_at >= NOW() - INTERVAL '5 minutes'
ORDER BY sph.created_at DESC; 