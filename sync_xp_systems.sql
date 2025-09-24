-- ========================================
-- XP SYSTEM SYNCHRONIZATION
-- ========================================
-- This script ensures all XP systems are synchronized:
-- 1. profiles.total_xp (the real source of truth)
-- 2. user_progress.total_xp (should match profiles)
-- 3. Creates triggers to keep them in sync
-- 4. Fixes any existing discrepancies

-- ========================================
-- 1. SYNC EXISTING DATA
-- ========================================

-- First, sync user_progress.total_xp from profiles.total_xp
UPDATE public.user_progress 
SET total_xp = p.total_xp
FROM public.profiles p
WHERE user_progress.user_id = p.id 
  AND p.total_xp IS NOT NULL
  AND (user_progress.total_xp IS NULL OR user_progress.total_xp != p.total_xp);

-- Then, sync profiles.total_xp from user_progress.total_xp (for any missing profiles)
UPDATE public.profiles 
SET total_xp = up.total_xp
FROM public.user_progress up
WHERE profiles.id = up.user_id 
  AND up.total_xp IS NOT NULL
  AND (profiles.total_xp IS NULL OR profiles.total_xp != up.total_xp);

-- ========================================
-- 2. CREATE SYNCHRONIZATION TRIGGERS
-- ========================================

-- Function to sync XP from profiles to user_progress
CREATE OR REPLACE FUNCTION sync_xp_to_user_progress()
RETURNS TRIGGER AS $$
BEGIN
    -- Update user_progress when profiles.total_xp changes
    UPDATE public.user_progress 
    SET total_xp = NEW.total_xp,
        updated_at = NOW()
    WHERE user_id = NEW.id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to sync XP from user_progress to profiles
CREATE OR REPLACE FUNCTION sync_xp_to_profiles()
RETURNS TRIGGER AS $$
BEGIN
    -- Update profiles when user_progress.total_xp changes
    UPDATE public.profiles 
    SET total_xp = NEW.total_xp,
        updated_at = NOW()
    WHERE id = NEW.user_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================
-- 3. CREATE TRIGGERS
-- ========================================

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS trigger_sync_xp_to_user_progress ON public.profiles;
DROP TRIGGER IF EXISTS trigger_sync_xp_to_profiles ON public.user_progress;

-- Create trigger on profiles table
CREATE TRIGGER trigger_sync_xp_to_user_progress
    AFTER UPDATE OF total_xp ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION sync_xp_to_user_progress();

-- Create trigger on user_progress table
CREATE TRIGGER trigger_sync_xp_to_profiles
    AFTER UPDATE OF total_xp ON public.user_progress
    FOR EACH ROW
    EXECUTE FUNCTION sync_xp_to_profiles();

-- ========================================
-- 4. CREATE UNIFIED XP AWARD FUNCTION
-- ========================================

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS award_xp_unified(UUID, INTEGER, TEXT);

-- Create unified XP award function that updates both tables
CREATE OR REPLACE FUNCTION award_xp_unified(
    user_uuid UUID,
    xp_amount INTEGER,
    source_description TEXT DEFAULT 'manual'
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
    FROM public.profiles
    WHERE id = user_uuid;
    
    IF old_xp IS NULL THEN
        -- Create profile if it doesn't exist
        INSERT INTO public.profiles (id, total_xp, created_at, updated_at)
        VALUES (user_uuid, 0, NOW(), NOW())
        ON CONFLICT (id) DO NOTHING;
        old_xp := 0;
    END IF;
    
    -- Calculate new XP (ensure it doesn't go negative)
    new_xp := GREATEST(old_xp + xp_amount, 0);
    
    -- Update profiles table (source of truth)
    UPDATE public.profiles
    SET total_xp = new_xp,
        updated_at = NOW()
    WHERE id = user_uuid;
    
    -- The trigger will automatically sync to user_progress
    
    -- Ensure user_progress record exists
    INSERT INTO public.user_progress (user_id, total_xp, created_at, updated_at)
    VALUES (user_uuid, new_xp, NOW(), NOW())
    ON CONFLICT (user_id) DO UPDATE SET
        total_xp = EXCLUDED.total_xp,
        updated_at = EXCLUDED.updated_at;
    
    -- Log XP award for audit trail
    BEGIN
        INSERT INTO public.xp_award_log (
            user_id, xp_amount, source_description, 
            old_xp, new_xp, awarded_at
        ) VALUES (
            user_uuid, xp_amount, source_description,
            old_xp, new_xp, NOW()
        );
    EXCEPTION
        WHEN undefined_table THEN
            -- xp_award_log table doesn't exist, skip logging
            NULL;
    END;
    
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
-- 5. CREATE XP GETTER FUNCTION
-- ========================================

-- Function to get current XP from the source of truth (profiles)
CREATE OR REPLACE FUNCTION get_user_xp(user_uuid UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_xp INTEGER;
BEGIN
    -- Get XP from profiles (source of truth)
    SELECT total_xp INTO current_xp
    FROM public.profiles
    WHERE id = user_uuid;
    
    RETURN COALESCE(current_xp, 0);
END;
$$;

-- ========================================
-- 6. GRANT PERMISSIONS
-- ========================================

GRANT EXECUTE ON FUNCTION award_xp_unified(UUID, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_xp(UUID) TO authenticated;

-- ========================================
-- 7. VERIFICATION QUERIES
-- ========================================

-- Check for any remaining discrepancies
SELECT 
    p.id as user_id,
    p.total_xp as profiles_xp,
    up.total_xp as user_progress_xp,
    CASE 
        WHEN p.total_xp = up.total_xp THEN '✅ SYNCED'
        WHEN p.total_xp IS NULL AND up.total_xp IS NULL THEN '✅ BOTH NULL'
        WHEN p.total_xp IS NULL THEN '❌ PROFILES NULL'
        WHEN up.total_xp IS NULL THEN '❌ USER_PROGRESS NULL'
        ELSE '❌ MISMATCH'
    END as sync_status
FROM public.profiles p
LEFT JOIN public.user_progress up ON p.id = up.user_id
ORDER BY sync_status DESC, p.total_xp DESC;

-- Show summary
SELECT 
    COUNT(*) as total_users,
    COUNT(CASE WHEN p.total_xp = up.total_xp THEN 1 END) as synced_users,
    COUNT(CASE WHEN p.total_xp != up.total_xp OR p.total_xp IS NULL OR up.total_xp IS NULL THEN 1 END) as unsynced_users
FROM public.profiles p
LEFT JOIN public.user_progress up ON p.id = up.user_id;
