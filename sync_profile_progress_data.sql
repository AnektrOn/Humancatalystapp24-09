-- ========================================
-- SYNC PROFILE AND PROGRESS DATA
-- ========================================
-- This script checks and syncs data between profiles and user_progress tables

-- ========================================
-- 1. CHECK CURRENT DATA
-- ========================================

SELECT 'CURRENT DATA COMPARISON' as section;

-- Check profiles data
SELECT 
    'profiles' as table_name,
    id,
    display_name,
    total_xp,
    level
FROM profiles 
WHERE id IN (SELECT user_id FROM user_progress)
ORDER BY total_xp DESC;

-- Check user_progress data
SELECT 
    'user_progress' as table_name,
    user_id,
    total_xp,
    daily_streak,
    lessons_started,
    lessons_completed,
    weekly_study_time_minutes,
    achievements_count
FROM user_progress 
ORDER BY total_xp DESC;

-- ========================================
-- 2. SYNC TOTAL_XP FROM PROFILES TO USER_PROGRESS
-- ========================================

SELECT 'SYNCING TOTAL_XP' as section;

-- Update user_progress.total_xp to match profiles.total_xp
UPDATE user_progress 
SET total_xp = profiles.total_xp
FROM profiles 
WHERE user_progress.user_id = profiles.id 
AND user_progress.total_xp != profiles.total_xp;

-- ========================================
-- 3. SYNC TOTAL_XP FROM USER_PROGRESS TO PROFILES
-- ========================================

SELECT 'SYNCING PROFILES TOTAL_XP' as section;

-- Update profiles.total_xp to match user_progress.total_xp (if user_progress has more data)
UPDATE profiles 
SET total_xp = user_progress.total_xp
FROM user_progress 
WHERE profiles.id = user_progress.user_id 
AND profiles.total_xp < user_progress.total_xp;

-- ========================================
-- 4. CALCULATE XP TO NEXT LEVEL
-- ========================================

SELECT 'CALCULATING XP TO NEXT' as section;

-- Create a function to calculate XP to next level
CREATE OR REPLACE FUNCTION calculate_xp_to_next(user_total_xp INTEGER)
RETURNS INTEGER AS $$
DECLARE
    next_level_xp INTEGER;
BEGIN
    SELECT xp_threshold INTO next_level_xp
    FROM level_thresholds 
    WHERE xp_threshold > user_total_xp
    ORDER BY xp_threshold ASC
    LIMIT 1;
    
    RETURN COALESCE(next_level_xp - user_total_xp, 0);
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- 5. UPDATE SAMPLE DATA FOR CONSISTENCY
-- ========================================

SELECT 'UPDATING SAMPLE DATA' as section;

-- Get the first user
DO $$
DECLARE
    sample_user_id uuid;
BEGIN
    SELECT id INTO sample_user_id FROM auth.users LIMIT 1;
    
    IF sample_user_id IS NOT NULL THEN
        -- Update profiles with consistent data
        UPDATE profiles 
        SET 
            display_name = COALESCE(display_name, 'Note The Founder'),
            total_xp = 50000,
            level = 15
        WHERE id = sample_user_id;
        
        -- Update user_progress with consistent data
        UPDATE user_progress 
        SET 
            total_xp = 50000,
            daily_streak = 7,
            lessons_started = ARRAY['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4', 'lesson-5'],
            lessons_completed = ARRAY['lesson-1', 'lesson-2', 'lesson-3'],
            weekly_study_time_minutes = 120,
            achievements_count = 3,
            updated_at = NOW()
        WHERE user_id = sample_user_id;
        
        RAISE NOTICE 'Updated data for user: %', sample_user_id;
    END IF;
END $$;

-- ========================================
-- 6. VERIFICATION
-- ========================================

SELECT 'VERIFICATION' as section;

-- Check if data is now consistent
SELECT 
    p.id,
    p.display_name,
    p.total_xp as profile_xp,
    up.total_xp as progress_xp,
    up.daily_streak,
    up.lessons_started,
    up.lessons_completed,
    up.weekly_study_time_minutes,
    up.achievements_count,
    calculate_xp_to_next(p.total_xp) as xp_to_next
FROM profiles p
LEFT JOIN user_progress up ON p.id = up.user_id
WHERE p.id IN (SELECT user_id FROM user_progress)
ORDER BY p.total_xp DESC;

-- ========================================
-- 7. TEST XP TO NEXT CALCULATION
-- ========================================

SELECT 'XP TO NEXT TEST' as section;

-- Test the XP to next calculation for different XP values
SELECT 
    50000 as total_xp,
    calculate_xp_to_next(50000) as xp_to_next,
    'Should be 28000 (78000 - 50000 for level 16)' as expected;

SELECT 
    100000 as total_xp,
    calculate_xp_to_next(100000) as xp_to_next,
    'Should be 30000 (130000 - 100000 for level 17)' as expected;
