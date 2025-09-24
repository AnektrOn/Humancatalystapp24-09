-- Fix for skill_progress_history function
-- ======================================

-- 1. First, let's check the current table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'skill_progress_history' 
ORDER BY ordinal_position;

-- 2. Update the function to include previous_value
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

-- 3. Test the fixed function
SELECT 'TESTING_FIXED_FUNCTION' as section, 'Testing Inner Voyage completion with fixed function' as description;

-- Complete Inner Voyage once (should add 12 points to each skill)
SELECT update_user_skill_from_iterations(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'meditation_habit',
    'habit_pattern',
    'inner_voyage'
);

SELECT update_user_skill_from_iterations(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'awareness_habit',
    'habit_pattern',
    'inner_voyage'
);

SELECT update_user_skill_from_iterations(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'psychology_habit',
    'habit_pattern',
    'inner_voyage'
);

-- Update master stats
SELECT update_master_stats_from_skills('30d7e7b8-2f26-4079-ba98-9d2e9e974126');

-- 4. Check results after completion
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

-- 5. Show progress history with previous and new values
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