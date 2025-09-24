-- Set user XP for testing masterschool progression
-- Run this in Supabase SQL Editor to test different XP levels

-- Option 1: Set XP to 0 (only Ignition unlocked)
-- UPDATE user_progress SET total_xp = 0 WHERE user_id = (SELECT id FROM auth.users LIMIT 1);

-- Option 2: Set XP to 10,000 (only Ignition unlocked, close to Insight)
-- UPDATE user_progress SET total_xp = 10000 WHERE user_id = (SELECT id FROM auth.users LIMIT 1);

-- Option 3: Set XP to 20,000 (Ignition + Insight unlocked)
UPDATE user_progress SET total_xp = 20000 WHERE user_id = (SELECT id FROM auth.users LIMIT 1);

-- Option 4: Set XP to 35,000 (Ignition + Insight + Transformation unlocked)
-- UPDATE user_progress SET total_xp = 35000 WHERE user_id = (SELECT id FROM auth.users LIMIT 1);

-- Option 5: Set XP to 100,000 (All masterschools unlocked including God mode)
-- UPDATE user_progress SET total_xp = 100000 WHERE user_id = (SELECT id FROM auth.users LIMIT 1);

-- Check current XP
SELECT 
    u.email,
    up.total_xp,
    CASE 
        WHEN up.total_xp >= 99999 THEN 'God mode'
        WHEN up.total_xp >= 30000 THEN 'Transformation'
        WHEN up.total_xp >= 15000 THEN 'Insight'
        ELSE 'Ignition'
    END as current_masterschool
FROM auth.users u
LEFT JOIN user_progress up ON u.id = up.user_id
LIMIT 1;
