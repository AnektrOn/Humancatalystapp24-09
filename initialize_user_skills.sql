-- Initialize User Skills Data
-- ===========================
-- Run this in your Supabase SQL Editor to create skills data for the current user

-- First, let's check if the user exists and get their ID
DO $$
DECLARE
    user_id UUID;
BEGIN
    -- Get the current user ID (replace with your actual user ID if needed)
    SELECT id INTO user_id FROM auth.users LIMIT 1;
    
    -- If no user found, use a default one
    IF user_id IS NULL THEN
        user_id := '30d7e7b8-2f26-4079-ba98-9d2e9e974126'::UUID;
    END IF;
    
    RAISE NOTICE 'Using user ID: %', user_id;
    
    -- Insert user skills for all available skills
    INSERT INTO user_skills (user_id, skill_id, current_value, total_xp_earned, last_updated)
    SELECT 
        user_id,
        s.id,
        FLOOR(RANDOM() * 50) + 10, -- Random value between 10-60
        FLOOR(RANDOM() * 200) + 50, -- Random XP between 50-250
        NOW()
    FROM skills s
    ON CONFLICT (user_id, skill_id) DO UPDATE SET
        current_value = EXCLUDED.current_value,
        total_xp_earned = EXCLUDED.total_xp_earned,
        last_updated = NOW();
    
    -- Calculate master stats for the user
    PERFORM calculate_user_master_stats(user_id);
    
    RAISE NOTICE 'User skills initialized for user: %', user_id;
END $$;

-- Verify the data was created
SELECT 
    'USER_SKILLS_CREATED' as status,
    COUNT(*) as skills_count
FROM user_skills 
WHERE user_id = (SELECT id FROM auth.users LIMIT 1);

-- Show the created skills data
SELECT 
    s.display_name as skill_name,
    us.current_value as chart_value,
    us.total_xp_earned as total_xp,
    ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = (SELECT id FROM auth.users LIMIT 1)
ORDER BY s.display_name;

-- Show the calculated master stats
SELECT 
    ms.display_name as master_stat_name,
    ums.calculated_value as chart_value
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = (SELECT id FROM auth.users LIMIT 1)
ORDER BY ms.display_name; 