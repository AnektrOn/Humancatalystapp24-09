-- Fix skill_rewards table to support pattern-based activity_id
-- ========================================

-- First, drop the existing unique constraint and index
DROP INDEX IF EXISTS idx_skill_rewards_activity;
ALTER TABLE skill_rewards DROP CONSTRAINT IF EXISTS skill_rewards_activity_type_activity_id_skill_id_key;

-- Change activity_id from UUID to VARCHAR in both tables
ALTER TABLE skill_rewards ALTER COLUMN activity_id TYPE VARCHAR(255);
ALTER TABLE skill_progress_history ALTER COLUMN activity_id TYPE VARCHAR(255);

-- Recreate the unique constraint and index
ALTER TABLE skill_rewards ADD CONSTRAINT skill_rewards_activity_type_activity_id_skill_id_key 
    UNIQUE(activity_type, activity_id, skill_id);
CREATE INDEX idx_skill_rewards_activity ON skill_rewards(activity_type, activity_id);

-- Update the award_skill_xp function to accept VARCHAR activity_id and handle NULL users
CREATE OR REPLACE FUNCTION award_skill_xp(
    user_uuid UUID,
    skill_name VARCHAR(100),
    xp_amount INTEGER,
    activity_type VARCHAR(50),
    activity_id VARCHAR(255) DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
    skill_record RECORD;
    user_skill_record RECORD;
    new_value INTEGER;
    old_value INTEGER;
BEGIN
    -- Check if user_uuid is NULL
    IF user_uuid IS NULL THEN
        RAISE NOTICE 'Cannot award skill XP: user_uuid is NULL';
        RETURN;
    END IF;
    
    -- Get the skill record
    SELECT * INTO skill_record FROM skills WHERE name = skill_name;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Skill % not found', skill_name;
    END IF;
    
    -- Get or create user skill record
    SELECT * INTO user_skill_record FROM user_skills 
    WHERE user_id = user_uuid AND skill_id = skill_record.id;
    
    IF NOT FOUND THEN
        -- Create new user skill record
        INSERT INTO user_skills (user_id, skill_id, current_value, total_xp_earned)
        VALUES (user_uuid, skill_record.id, 0, 0)
        RETURNING * INTO user_skill_record;
    END IF;
    
    -- Calculate new values
    old_value := user_skill_record.current_value;
    new_value := LEAST(skill_record.max_value, old_value + xp_amount);
    
    -- Update user skill
    UPDATE user_skills 
    SET 
        current_value = new_value,
        total_xp_earned = total_xp_earned + xp_amount,
        last_updated = NOW()
    WHERE id = user_skill_record.id;
    
    -- Log progress history
    INSERT INTO skill_progress_history (
        user_id, skill_id, activity_type, activity_id, 
        previous_value, new_value, xp_earned
    ) VALUES (
        user_uuid, skill_record.id, activity_type, activity_id,
        old_value, new_value, xp_amount
    );
    
    -- Trigger master stats recalculation
    PERFORM calculate_user_master_stats(user_uuid);
    
    RAISE NOTICE 'Awarded % XP to skill % for user %. Value: % -> %', 
        xp_amount, skill_name, user_uuid, old_value, new_value;
END;
$$ LANGUAGE plpgsql;

-- Show the updated table structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'skill_rewards' 
    AND table_schema = 'public'
ORDER BY ordinal_position; 