-- Complete Skill System Setup and Test
-- ====================================

-- 1. First, let's check what skill rewards exist
SELECT 'CHECKING_EXISTING_SKILL_REWARDS' as section;

SELECT 
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.skill_value_increase as skill_points
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
ORDER BY sr.activity_type, sr.activity_id, s.display_name;

-- 2. Create skill rewards for Inner Voyage if they don't exist
SELECT 'CREATING_SKILL_REWARDS' as section;

-- Inner Voyage (12 skill points - very complex activity)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'inner_voyage', s.id, 18, 12  -- 12 skill points
FROM skills s WHERE s.name = 'meditation_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'inner_voyage', s.id, 18, 12  -- 12 skill points
FROM skills s WHERE s.name = 'awareness_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'inner_voyage', s.id, 18, 12  -- 12 skill points
FROM skills s WHERE s.name = 'psychology_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Prana Pulse (10 skill points - complex activity)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'prana_pulse', s.id, 15, 10  -- 10 skill points
FROM skills s WHERE s.name = 'breathwork_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'prana_pulse', s.id, 15, 10  -- 10 skill points
FROM skills s WHERE s.name = 'awareness_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Elixir Lab (8 skill points - moderate activity)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'elixir_lab', s.id, 12, 8  -- 8 skill points
FROM skills s WHERE s.name = 'nutrition_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'elixir_lab', s.id, 12, 8  -- 8 skill points
FROM skills s WHERE s.name = 'consistency_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Spark Rituals (6 skill points - moderate activity)
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'spark_rituals', s.id, 9, 6  -- 6 skill points
FROM skills s WHERE s.name = 'consistency_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'spark_rituals', s.id, 9, 6  -- 6 skill points
FROM skills s WHERE s.name = 'habit_tracking_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase)
SELECT 'habit_pattern', 'spark_rituals', s.id, 9, 6  -- 6 skill points
FROM skills s WHERE s.name = 'awareness_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- 3. Verify skill rewards were created
SELECT 'VERIFYING_SKILL_REWARDS' as section;

SELECT 
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.skill_value_increase as skill_points
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type = 'habit_pattern'
ORDER BY sr.activity_id, s.display_name;

-- 4. Create the calculate_chart_value function
CREATE OR REPLACE FUNCTION calculate_chart_value(total_skill_points INTEGER)
RETURNS INTEGER AS $$
BEGIN
    -- Convert skill points to chart value (0-100 scale)
    -- 10 skill points = 10 chart points
    -- 100 skill points = 100 chart points (max)
    RETURN LEAST(total_skill_points, 100);
END;
$$ LANGUAGE plpgsql;

-- 5. Create the update_user_skill_from_iterations function
CREATE OR REPLACE FUNCTION update_user_skill_from_iterations(
    user_uuid UUID,
    skill_name VARCHAR(255),
    activity_type VARCHAR(255),
    activity_id VARCHAR(255)
)
RETURNS VOID AS $$
DECLARE
    skill_points INTEGER;
    current_iterations INTEGER;
    new_total_points INTEGER;
    previous_value INTEGER;
BEGIN
    -- Get skill points for this activity
    SELECT sr.skill_value_increase INTO skill_points
    FROM skill_rewards sr
    JOIN skills s ON sr.skill_id = s.id
    WHERE sr.activity_type = update_user_skill_from_iterations.activity_type
        AND sr.activity_id = update_user_skill_from_iterations.activity_id
        AND s.name = update_user_skill_from_iterations.skill_name;
    
    IF skill_points IS NULL THEN
        RAISE EXCEPTION 'No skill reward found for activity: % % %', activity_type, activity_id, skill_name;
    END IF;
    
    -- Get current total skill points for this user and skill
    SELECT us.total_xp_earned INTO current_iterations
    FROM user_skills us
    JOIN skills s ON us.skill_id = s.id
    WHERE us.user_id = update_user_skill_from_iterations.user_uuid
        AND s.name = update_user_skill_from_iterations.skill_name;
    
    -- Calculate new total
    new_total_points := COALESCE(current_iterations, 0) + skill_points;
    
    -- Store previous value for history
    previous_value := COALESCE(current_iterations, 0);
    
    -- Update user_skills table
    UPDATE user_skills 
    SET 
        total_xp_earned = new_total_points,
        current_value = calculate_chart_value(new_total_points)
    FROM skills s
    WHERE user_skills.user_id = update_user_skill_from_iterations.user_uuid
        AND user_skills.skill_id = s.id
        AND s.name = update_user_skill_from_iterations.skill_name;
    
    -- Log the progress with previous_value
    INSERT INTO skill_progress_history (
        user_id, 
        skill_id, 
        xp_earned, 
        activity_type, 
        activity_id, 
        previous_value,
        new_value,
        created_at
    )
    SELECT 
        update_user_skill_from_iterations.user_uuid,
        s.id,
        skill_points,
        update_user_skill_from_iterations.activity_type,
        update_user_skill_from_iterations.activity_id,
        previous_value,
        new_total_points,
        NOW()
    FROM skills s
    WHERE s.name = update_user_skill_from_iterations.skill_name;
    
END;
$$ LANGUAGE plpgsql;

-- 6. Create the update_master_stats_from_skills function
CREATE OR REPLACE FUNCTION update_master_stats_from_skills(user_uuid UUID)
RETURNS VOID AS $$
BEGIN
    -- Update each master stat based on average of its skills
    UPDATE user_master_stats 
    SET calculated_value = (
        SELECT AVG(us.current_value)
        FROM user_skills us
        JOIN skills s ON us.skill_id = s.id
        WHERE us.user_id = user_uuid
            AND s.master_stat_id = user_master_stats.master_stat_id
    )
    WHERE user_id = user_uuid;
END;
$$ LANGUAGE plpgsql;

-- 7. Test the complete system with Inner Voyage completion
SELECT 'TESTING_COMPLETE_SYSTEM' as section, 'Testing Inner Voyage completion with all functions' as description;

-- Complete Inner Voyage once (should add 12 points to each skill)
SELECT update_user_skill_from_iterations(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126'::UUID,
    'meditation_habit'::VARCHAR(255),
    'habit_pattern'::VARCHAR(255),
    'inner_voyage'::VARCHAR(255)
);

SELECT update_user_skill_from_iterations(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126'::UUID,
    'awareness_habit'::VARCHAR(255),
    'habit_pattern'::VARCHAR(255),
    'inner_voyage'::VARCHAR(255)
);

SELECT update_user_skill_from_iterations(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126'::UUID,
    'psychology_habit'::VARCHAR(255),
    'habit_pattern'::VARCHAR(255),
    'inner_voyage'::VARCHAR(255)
);

-- Update master stats
SELECT update_master_stats_from_skills('30d7e7b8-2f26-4079-ba98-9d2e9e974126'::UUID);

-- 8. Check results after completion
SELECT 'AFTER_COMPLETION' as section, 
       s.display_name as skill_name,
       us.total_xp_earned as total_skill_points,
       us.current_value as chart_value,
       ms.display_name as master_stat,
       ums.calculated_value as master_stat_value
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
JOIN user_master_stats ums ON ms.id = ums.master_stat_id AND ums.user_id = us.user_id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit')
ORDER BY s.display_name;

-- 9. Show progress history with previous and new values
SELECT 'PROGRESS_HISTORY' as section, 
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
ORDER BY sph.created_at DESC; 