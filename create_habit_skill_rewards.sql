-- Create skill rewards for common habits
-- This will allow habit completion to automatically award skill XP

-- ========================================
-- CHECK HABITS TABLE STRUCTURE
-- ========================================
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits') THEN
        RAISE NOTICE '=== HABITS TABLE EXISTS ===';
    ELSE
        RAISE NOTICE '=== CREATING HABITS TABLE ===';
        CREATE TABLE habits (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
            name VARCHAR(255) NOT NULL,
            description TEXT,
            icon VARCHAR(10),
            color VARCHAR(50),
            frequency VARCHAR(50),
            completion_log JSONB DEFAULT '{}',
            streak INTEGER DEFAULT 0,
            total_completed INTEGER DEFAULT 0,
            completed_today BOOLEAN DEFAULT false,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            category VARCHAR(50) DEFAULT 'personal'
        );
    END IF;
END $$;

-- Show current table structure
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'habits' 
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- Also check skill_rewards table structure
SELECT 
    'skill_rewards' as table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'skill_rewards' 
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- ========================================
-- INSERT COMMON HABITS
-- ========================================

-- Note: We'll create skill rewards that work with habit names directly
-- This avoids the user_id constraint issue with the habits table
-- The HabitTracker component will use these skill rewards when habits are completed

-- ========================================
-- CREATE SKILL REWARDS FOR HABITS
-- ========================================

-- Create skill rewards for common habit patterns
-- These will work with any habit that matches the pattern

-- Physical Mastery Habits
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit_pattern', 'meditation', s.id, 20, 4
FROM skills s 
WHERE s.name = 'meditation_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit_pattern', 'meditation', s.id, 15, 3
FROM skills s 
WHERE s.name = 'awareness';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit_pattern', 'exercise', s.id, 20, 4
FROM skills s 
WHERE s.name = 'movement';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit_pattern', 'exercise', s.id, 15, 3
FROM skills s 
WHERE s.name = 'workout_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit_pattern', 'reading', s.id, 25, 5
FROM skills s 
WHERE s.name = 'reading';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit_pattern', 'journaling', s.id, 20, 4
FROM skills s 
WHERE s.name = 'journaling_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit_pattern', 'journaling', s.id, 15, 3
FROM skills s 
WHERE s.name = 'creative_expression';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit_pattern', 'gratitude', s.id, 15, 3
FROM skills s 
WHERE s.name = 'awareness';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit_pattern', 'sleep', s.id, 15, 3
FROM skills s 
WHERE s.name = 'consistency';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit_pattern', 'nutrition', s.id, 15, 3
FROM skills s 
WHERE s.name = 'nutrition';

-- ========================================
-- SHOW RESULTS
-- ========================================

-- Show all skill rewards for habit patterns
SELECT 
    'skill_rewards' as table_name,
    sr.activity_type,
    sr.activity_id as pattern,
    s.display_name as skill_name,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type = 'habit_pattern'
ORDER BY sr.activity_id, s.display_name; 