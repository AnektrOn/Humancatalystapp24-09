-- ========================================
-- FIX CIRCULAR TRIGGER ISSUE
-- ========================================
-- The problem: Circular triggers between profiles and user_progress
-- Solution: Make profiles the single source of truth, remove circular dependency

-- ========================================
-- 1. DROP THE PROBLEMATIC TRIGGERS
-- ========================================

-- Drop the circular triggers that are causing the stack overflow
DROP TRIGGER IF EXISTS trigger_sync_xp_to_user_progress ON public.profiles;
DROP TRIGGER IF EXISTS trigger_sync_xp_to_profiles ON public.user_progress;

-- Drop the trigger functions
DROP FUNCTION IF EXISTS sync_xp_to_user_progress();
DROP FUNCTION IF EXISTS sync_xp_to_profiles();

-- ========================================
-- 2. CREATE ONE-WAY SYNC ONLY
-- ========================================

-- Only sync FROM profiles TO user_progress (one-way)
CREATE OR REPLACE FUNCTION sync_xp_to_user_progress_only()
RETURNS TRIGGER AS $$
BEGIN
    -- Only update user_progress when profiles.total_xp changes
    -- This prevents the circular dependency
    UPDATE public.user_progress 
    SET total_xp = NEW.total_xp,
        updated_at = NOW()
    WHERE user_id = NEW.id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create only the one-way trigger
CREATE TRIGGER trigger_sync_xp_to_user_progress_only
    AFTER UPDATE OF total_xp ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION sync_xp_to_user_progress_only();

-- ========================================
-- 3. UPDATE THE UNIFIED XP FUNCTION
-- ========================================

-- Update the unified XP award function to only update profiles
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
    
    -- Update ONLY profiles table (source of truth)
    -- The trigger will automatically sync to user_progress
    UPDATE public.profiles
    SET total_xp = new_xp,
        updated_at = NOW()
    WHERE id = user_uuid;
    
    -- Ensure user_progress record exists (but don't update XP here)
    INSERT INTO public.user_progress (user_id, created_at, updated_at)
    VALUES (user_uuid, NOW(), NOW())
    ON CONFLICT (user_id) DO UPDATE SET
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
-- 4. CREATE MANUAL SYNC FUNCTION
-- ========================================

-- Function to manually sync user_progress from profiles (for emergency fixes)
CREATE OR REPLACE FUNCTION sync_user_progress_from_profiles(user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    profile_xp INTEGER;
BEGIN
    -- Get XP from profiles
    SELECT total_xp INTO profile_xp
    FROM public.profiles
    WHERE id = user_uuid;
    
    IF profile_xp IS NULL THEN
        RETURN false;
    END IF;
    
    -- Update user_progress to match
    UPDATE public.user_progress 
    SET total_xp = profile_xp,
        updated_at = NOW()
    WHERE user_id = user_uuid;
    
    RETURN true;
END;
$$;

-- ========================================
-- 5. CREATE BULK SYNC FUNCTION
-- ========================================

-- Function to sync all users at once
CREATE OR REPLACE FUNCTION sync_all_user_progress_from_profiles()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_record RECORD;
    synced_count INTEGER := 0;
BEGIN
    -- Loop through all profiles and sync their user_progress
    FOR user_record IN 
        SELECT id, total_xp 
        FROM public.profiles 
        WHERE total_xp IS NOT NULL
    LOOP
        UPDATE public.user_progress 
        SET total_xp = user_record.total_xp,
            updated_at = NOW()
        WHERE user_id = user_record.id;
        
        synced_count := synced_count + 1;
    END LOOP;
    
    RETURN synced_count;
END;
$$;

-- ========================================
-- 6. GRANT PERMISSIONS
-- ========================================

GRANT EXECUTE ON FUNCTION sync_user_progress_from_profiles(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION sync_all_user_progress_from_profiles() TO authenticated;

-- ========================================
-- 7. VERIFICATION QUERIES
-- ========================================

-- Check current sync status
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
ORDER BY sync_status DESC, p.total_xp DESC
LIMIT 10;

-- Show summary
SELECT 
    COUNT(*) as total_users,
    COUNT(CASE WHEN p.total_xp = up.total_xp THEN 1 END) as synced_users,
    COUNT(CASE WHEN p.total_xp != up.total_xp OR p.total_xp IS NULL OR up.total_xp IS NULL THEN 1 END) as unsynced_users
FROM public.profiles p
LEFT JOIN public.user_progress up ON p.id = up.user_id;
