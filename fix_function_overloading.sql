-- Fix function overloading issue
-- ========================================

-- 1. Drop all existing award_skill_xp functions
DROP FUNCTION IF EXISTS award_skill_xp(uuid, varchar, integer, varchar, uuid);
DROP FUNCTION IF EXISTS award_skill_xp(uuid, varchar, integer, varchar, varchar);
DROP FUNCTION IF EXISTS award_skill_xp(uuid, varchar, integer, varchar);

-- 2. Create the correct function with VARCHAR activity_id
CREATE OR REPLACE FUNCTION award_skill_xp(
    user_uuid UUID,
    skill_name VARCHAR(255),
    xp_amount INTEGER,
    activity_type VARCHAR(255),
    activity_id VARCHAR(255)
) RETURNS VOID AS $$
DECLARE
    skill_record RECORD;
    current_skill_value INTEGER;
    new_skill_value INTEGER;
    skill_id_uuid UUID;
BEGIN
    -- Handle NULL user_uuid gracefully
    IF user_uuid IS NULL THEN
        RAISE NOTICE 'user_uuid is NULL, skipping skill XP award';
        RETURN;
    END IF;

    -- Get the skill ID
    SELECT id INTO skill_id_uuid FROM skills WHERE name = skill_name;
    
    IF NOT FOUND THEN
        RAISE NOTICE 'Skill not found: %', skill_name;
        RETURN;
    END IF;

    -- Get current skill value
    SELECT current_value INTO current_skill_value 
    FROM user_skills 
    WHERE user_id = user_uuid AND skill_id = skill_id_uuid;
    
    -- If no record exists, create one
    IF NOT FOUND THEN
        INSERT INTO user_skills (user_id, skill_id, current_value, total_xp_earned, last_updated)
        VALUES (user_uuid, skill_id_uuid, 0, 0, NOW());
        current_skill_value := 0;
    END IF;

    -- Calculate new value
    new_skill_value := current_skill_value + xp_amount;

    -- Update user skill
    UPDATE user_skills 
    SET 
        current_value = new_skill_value,
        total_xp_earned = total_xp_earned + xp_amount,
        last_updated = NOW()
    WHERE user_id = user_uuid AND skill_id = skill_id_uuid;

    -- Log progress history
    INSERT INTO skill_progress_history (
        user_id, 
        skill_id, 
        activity_type, 
        activity_id, 
        previous_value, 
        new_value, 
        xp_earned, 
        created_at
    ) VALUES (
        user_uuid, 
        skill_id_uuid, 
        activity_type, 
        activity_id, 
        current_skill_value, 
        new_skill_value, 
        xp_amount, 
        NOW()
    );

    -- Trigger master stats recalculation
    PERFORM calculate_user_master_stats(user_uuid);

    RAISE NOTICE 'Awarded % XP to skill % for user %', xp_amount, skill_name, user_uuid;
END;
$$ LANGUAGE plpgsql;

-- 3. Test the function
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',  -- Your user ID
    'meditation_habit',
    10,
    'test',
    'meditation'
);

-- 4. Verify it worked
SELECT 
    'test_result' as test_type,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name = 'meditation_habit'; 