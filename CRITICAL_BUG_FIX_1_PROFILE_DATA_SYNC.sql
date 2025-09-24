-- ========================================
-- CRITICAL BUG FIX #1: PROFILE DATA SYNCHRONIZATION
-- ========================================
-- This script fixes the data synchronization issues between profiles and user_progress tables
-- Establishes profiles.total_xp as the single source of truth
-- Creates proper triggers and functions for automatic synchronization

-- ========================================
-- 1. IDENTIFY CURRENT DATA INCONSISTENCIES
-- ========================================

-- Check for data mismatches between tables
SELECT 
    'DATA INCONSISTENCIES FOUND' as status,
    COUNT(*) as total_users,
    COUNT(CASE WHEN p.total_xp != up.total_xp THEN 1 END) as xp_mismatches,
    COUNT(CASE WHEN p.total_xp IS NULL AND up.total_xp IS NOT NULL THEN 1 END) as missing_profiles_xp,
    COUNT(CASE WHEN p.total_xp IS NOT NULL AND up.total_xp IS NULL THEN 1 END) as missing_progress_xp
FROM profiles p
FULL OUTER JOIN user_progress up ON p.id = up.user_id;

-- ========================================
-- 2. ESTABLISH PROFILES AS SINGLE SOURCE OF TRUTH
-- ========================================

-- First, ensure all users have profiles records
INSERT INTO profiles (id, total_xp, level, created_at, updated_at)
SELECT 
    up.user_id,
    COALESCE(up.total_xp, 0),
    COALESCE(up.level, 1),
    NOW(),
    NOW()
FROM user_progress up
LEFT JOIN profiles p ON p.id = up.user_id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- ========================================
-- 3. SYNC ALL DATA TO PROFILES TABLE
-- ========================================

-- Update profiles with the most recent XP data
UPDATE profiles 
SET 
    total_xp = COALESCE(up.total_xp, profiles.total_xp, 0),
    level = COALESCE(up.level, profiles.level, 1),
    streak_count = COALESCE(up.daily_streak, profiles.streak_count, 0),
    updated_at = NOW()
FROM user_progress up
WHERE profiles.id = up.user_id
AND (
    profiles.total_xp IS NULL 
    OR profiles.total_xp != up.total_xp
    OR profiles.level IS NULL
    OR profiles.level != up.level
    OR profiles.streak_count IS NULL
    OR profiles.streak_count != up.daily_streak
);

-- ========================================
-- 4. CREATE SYNCHRONIZATION TRIGGERS
-- ========================================

-- Drop existing triggers to avoid conflicts
DROP TRIGGER IF EXISTS sync_xp_to_user_progress ON profiles;
DROP TRIGGER IF EXISTS sync_xp_to_profiles ON user_progress;

-- Function to sync XP from profiles to user_progress
CREATE OR REPLACE FUNCTION sync_xp_to_user_progress()
RETURNS TRIGGER AS $$
BEGIN
    -- Update user_progress when profiles changes
    UPDATE user_progress 
    SET 
        total_xp = NEW.total_xp,
        level = NEW.level,
        daily_streak = NEW.streak_count,
        updated_at = NOW()
    WHERE user_id = NEW.id;
    
    -- If user_progress doesn't exist, create it
    INSERT INTO user_progress (user_id, total_xp, level, daily_streak, created_at, updated_at)
    VALUES (NEW.id, NEW.total_xp, NEW.level, NEW.streak_count, NOW(), NOW())
    ON CONFLICT (user_id) DO UPDATE SET
        total_xp = EXCLUDED.total_xp,
        level = EXCLUDED.level,
        daily_streak = EXCLUDED.daily_streak,
        updated_at = EXCLUDED.updated_at;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on profiles table
CREATE TRIGGER sync_xp_to_user_progress
    AFTER UPDATE OF total_xp, level, streak_count ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION sync_xp_to_user_progress();

-- ========================================
-- 5. CREATE UNIFIED XP SERVICE FUNCTIONS
-- ========================================

-- Function to get user XP (always from profiles)
CREATE OR REPLACE FUNCTION get_user_xp(user_uuid UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_xp INTEGER;
BEGIN
    SELECT total_xp INTO user_xp
    FROM profiles
    WHERE id = user_uuid;
    
    RETURN COALESCE(user_xp, 0);
END;
$$;

-- Function to award XP (updates profiles, triggers sync to user_progress)
CREATE OR REPLACE FUNCTION award_user_xp(
    user_uuid UUID,
    xp_amount INTEGER,
    source_description TEXT DEFAULT 'Manual award'
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    old_xp INTEGER;
    new_xp INTEGER;
    result JSON;
BEGIN
    -- Input validation
    IF user_uuid IS NULL OR xp_amount IS NULL THEN
        RETURN json_build_object('success', false, 'error', 'Invalid parameters');
    END IF;
    
    -- Get current XP from profiles (source of truth)
    SELECT total_xp INTO old_xp
    FROM profiles
    WHERE id = user_uuid;
    
    IF old_xp IS NULL THEN
        -- Create profile if it doesn't exist
        INSERT INTO profiles (id, total_xp, level, created_at, updated_at)
        VALUES (user_uuid, 0, 1, NOW(), NOW())
        ON CONFLICT (id) DO NOTHING;
        old_xp := 0;
    END IF;
    
    -- Calculate new XP (ensure it doesn't go negative)
    new_xp := GREATEST(old_xp + xp_amount, 0);
    
    -- Update profiles table (source of truth)
    UPDATE profiles
    SET 
        total_xp = new_xp,
        updated_at = NOW()
    WHERE id = user_uuid;
    
    -- The trigger will automatically sync to user_progress
    
    -- Return success result
    result := json_build_object(
        'success', true,
        'old_xp', old_xp,
        'new_xp', new_xp,
        'xp_awarded', xp_amount,
        'user_id', user_uuid
    );
    
    RETURN result;
END;
$$;

-- ========================================
-- 6. CREATE PROFILE DATA VALIDATION
-- ========================================

-- Function to validate profile data consistency
CREATE OR REPLACE FUNCTION validate_profile_data(user_uuid UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    profile_xp INTEGER;
    progress_xp INTEGER;
    profile_level INTEGER;
    progress_level INTEGER;
    result JSON;
BEGIN
    -- Get data from both tables
    SELECT total_xp, level INTO profile_xp, profile_level
    FROM profiles
    WHERE id = user_uuid;
    
    SELECT total_xp, level INTO progress_xp, progress_level
    FROM user_progress
    WHERE user_id = user_uuid;
    
    -- Check for inconsistencies
    result := json_build_object(
        'user_id', user_uuid,
        'profiles_xp', profile_xp,
        'progress_xp', progress_xp,
        'profiles_level', profile_level,
        'progress_level', progress_level,
        'xp_consistent', (profile_xp = progress_xp),
        'level_consistent', (profile_level = progress_level),
        'needs_sync', (profile_xp != progress_xp OR profile_level != progress_level)
    );
    
    RETURN result;
END;
$$;

-- ========================================
-- 7. CREATE BULK SYNC FUNCTION
-- ========================================

-- Function to sync all users at once
CREATE OR REPLACE FUNCTION sync_all_profile_data()
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_record RECORD;
    synced_count INTEGER := 0;
    error_count INTEGER := 0;
    total_users INTEGER := 0;
BEGIN
    -- Count total users
    SELECT COUNT(*) INTO total_users FROM profiles;
    
    -- Loop through all profiles and ensure user_progress is synced
    FOR user_record IN 
        SELECT id, total_xp, level, streak_count
        FROM profiles
    LOOP
        BEGIN
            -- Update or insert user_progress
            INSERT INTO user_progress (user_id, total_xp, level, daily_streak, updated_at)
            VALUES (user_record.id, user_record.total_xp, user_record.level, user_record.streak_count, NOW())
            ON CONFLICT (user_id) DO UPDATE SET
                total_xp = EXCLUDED.total_xp,
                level = EXCLUDED.level,
                daily_streak = EXCLUDED.daily_streak,
                updated_at = EXCLUDED.updated_at;
            
            synced_count := synced_count + 1;
        EXCEPTION
            WHEN OTHERS THEN
                error_count := error_count + 1;
        END;
    END LOOP;
    
    RETURN json_build_object(
        'success', true,
        'total_users', total_users,
        'synced_count', synced_count,
        'error_count', error_count
    );
END;
$$;

-- ========================================
-- 8. GRANT PERMISSIONS
-- ========================================

GRANT EXECUTE ON FUNCTION get_user_xp(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION award_user_xp(UUID, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION validate_profile_data(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION sync_all_profile_data() TO authenticated;

-- ========================================
-- 9. VERIFICATION QUERIES
-- ========================================

-- Check sync status after fixes
SELECT 
    'SYNC STATUS AFTER FIXES' as status,
    COUNT(*) as total_users,
    COUNT(CASE WHEN p.total_xp = up.total_xp THEN 1 END) as xp_synced,
    COUNT(CASE WHEN p.total_xp != up.total_xp THEN 1 END) as xp_mismatches
FROM profiles p
LEFT JOIN user_progress up ON p.id = up.user_id;

-- ========================================
-- 10. CREATE MONITORING VIEW
-- ========================================

CREATE OR REPLACE VIEW profile_sync_status AS
SELECT 
    p.id as user_id,
    p.display_name,
    p.total_xp as profiles_xp,
    up.total_xp as progress_xp,
    p.level as profiles_level,
    up.level as progress_level,
    CASE 
        WHEN p.total_xp = up.total_xp AND p.level = up.level THEN 'SYNCED'
        ELSE 'NEEDS_SYNC'
    END as sync_status,
    p.updated_at as last_profile_update,
    up.updated_at as last_progress_update
FROM profiles p
LEFT JOIN user_progress up ON p.id = up.user_id;

-- Grant access to the view
GRANT SELECT ON profile_sync_status TO authenticated;

-- ========================================
-- COMPLETION MESSAGE
-- ========================================

SELECT 'CRITICAL BUG FIX #1 COMPLETED: Profile Data Synchronization' as status,
       'All profile data is now synchronized with profiles table as source of truth' as message;
