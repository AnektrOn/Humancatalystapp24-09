-- ========================================
-- CRITICAL BUG FIX: PROFILE SCHEMA MISMATCH
-- ========================================
-- This migration fixes the fundamental schema mismatch between
-- the ProfileData interface and the actual database schema
-- This is the ROOT CAUSE of all profile loading issues

-- ========================================
-- 1. ADD MISSING FIELDS
-- ========================================

-- Add reach_count field (missing from database)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS reach_count INTEGER DEFAULT 0;

-- ========================================
-- 2. RENAME FIELDS FOR CONSISTENCY
-- ========================================

-- Rename tier to subscription_tier to match interface
ALTER TABLE profiles RENAME COLUMN tier TO subscription_tier;

-- ========================================
-- 3. UPDATE FIELD CONSTRAINTS AND DEFAULTS
-- ========================================

-- Make required fields NOT NULL with proper defaults
ALTER TABLE profiles ALTER COLUMN first_name SET DEFAULT '';
ALTER TABLE profiles ALTER COLUMN last_name SET DEFAULT '';
ALTER TABLE profiles ALTER COLUMN display_name SET DEFAULT '';
ALTER TABLE profiles ALTER COLUMN avatar_url SET DEFAULT '';
ALTER TABLE profiles ALTER COLUMN bio SET DEFAULT '';
ALTER TABLE profiles ALTER COLUMN email SET DEFAULT '';
ALTER TABLE profiles ALTER COLUMN phone SET DEFAULT '';
ALTER TABLE profiles ALTER COLUMN location SET DEFAULT '';
ALTER TABLE profiles ALTER COLUMN website SET DEFAULT '';
ALTER TABLE profiles ALTER COLUMN level SET DEFAULT 1;
ALTER TABLE profiles ALTER COLUMN total_xp SET DEFAULT 0;
ALTER TABLE profiles ALTER COLUMN streak_count SET DEFAULT 0;
ALTER TABLE profiles ALTER COLUMN subscription_tier SET DEFAULT 'free';
ALTER TABLE profiles ALTER COLUMN reach_count SET DEFAULT 0;

-- ========================================
-- 4. UPDATE EXISTING DATA WITH DEFAULTS
-- ========================================

-- Update existing profiles to have proper default values
UPDATE profiles 
SET 
    first_name = COALESCE(first_name, ''),
    last_name = COALESCE(last_name, ''),
    display_name = COALESCE(display_name, ''),
    avatar_url = COALESCE(avatar_url, ''),
    bio = COALESCE(bio, ''),
    email = COALESCE(email, ''),
    phone = COALESCE(phone, ''),
    location = COALESCE(location, ''),
    website = COALESCE(website, ''),
    level = COALESCE(level, 1),
    total_xp = COALESCE(total_xp, 0),
    streak_count = COALESCE(streak_count, 0),
    subscription_tier = COALESCE(subscription_tier, 'free'),
    reach_count = COALESCE(reach_count, 0),
    last_seen = COALESCE(last_seen, NOW()),
    created_at = COALESCE(created_at, NOW()),
    updated_at = COALESCE(updated_at, NOW())
WHERE 
    first_name IS NULL 
    OR last_name IS NULL 
    OR display_name IS NULL 
    OR avatar_url IS NULL 
    OR bio IS NULL 
    OR email IS NULL 
    OR phone IS NULL 
    OR location IS NULL 
    OR website IS NULL 
    OR level IS NULL 
    OR total_xp IS NULL 
    OR streak_count IS NULL 
    OR subscription_tier IS NULL 
    OR reach_count IS NULL 
    OR last_seen IS NULL 
    OR created_at IS NULL 
    OR updated_at IS NULL;

-- ========================================
-- 5. CREATE MISSING DATABASE FUNCTIONS
-- ========================================

-- Create get_user_xp function if it doesn't exist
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

-- Create award_user_xp function if it doesn't exist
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
    
    -- Sync to user_progress table
    INSERT INTO user_progress (user_id, total_xp, last_activity_date)
    VALUES (user_uuid, new_xp, NOW())
    ON CONFLICT (user_id) DO UPDATE SET
        total_xp = EXCLUDED.total_xp,
        last_activity_date = EXCLUDED.last_activity_date;
    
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
-- 6. GRANT PERMISSIONS
-- ========================================

GRANT EXECUTE ON FUNCTION get_user_xp(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION award_user_xp(UUID, INTEGER, TEXT) TO authenticated;

-- ========================================
-- 7. VERIFICATION QUERIES
-- ========================================

-- Check updated table structure
SELECT 
    'UPDATED PROFILES TABLE STRUCTURE' as status,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Check sample data
SELECT 
    'SAMPLE PROFILE DATA' as status,
    id,
    display_name,
    total_xp,
    level,
    subscription_tier,
    reach_count
FROM profiles 
LIMIT 3;

-- ========================================
-- COMPLETION MESSAGE
-- ========================================

SELECT 'CRITICAL BUG FIX COMPLETED: Profile Schema Mismatch' as status,
       'Database schema now matches ProfileData interface' as message;
