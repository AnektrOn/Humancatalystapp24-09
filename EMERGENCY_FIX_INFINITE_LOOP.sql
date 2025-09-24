-- 🚨 EMERGENCY FIX: INFINITE LOOP PREVENTION
-- This script removes the problematic triggers that are causing infinite recursion

-- 1. DROP ALL PROBLEMATIC TRIGGERS
DROP TRIGGER IF EXISTS trigger_update_user_progress_level ON public.user_progress;
DROP TRIGGER IF EXISTS trigger_sync_level_to_profiles ON public.user_progress;
DROP TRIGGER IF EXISTS sync_xp_to_user_progress ON public.profiles;
DROP TRIGGER IF EXISTS trigger_sync_xp_to_user_progress_only ON public.profiles;

-- 2. DROP THE PROBLEMATIC FUNCTIONS
DROP FUNCTION IF EXISTS update_user_progress_level();
DROP FUNCTION IF EXISTS sync_level_to_profiles();
DROP FUNCTION IF EXISTS sync_xp_to_user_progress();
DROP FUNCTION IF EXISTS sync_xp_to_user_progress_only();

-- 3. CREATE A SAFE, SINGLE-DIRECTION SYNC FUNCTION
CREATE OR REPLACE FUNCTION safe_sync_user_progress()
RETURNS TRIGGER AS $$
BEGIN
  -- Only sync FROM user_progress TO profiles (one direction)
  -- This prevents infinite loops
  UPDATE public.profiles
  SET 
    level = NEW.current_level,
    total_xp = NEW.total_xp,
    updated_at = NOW()
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. CREATE A SAFE TRIGGER (ONLY on user_progress updates)
CREATE TRIGGER trigger_safe_sync_user_progress
  AFTER UPDATE OF total_xp, current_level ON public.user_progress
  FOR EACH ROW
  EXECUTE FUNCTION safe_sync_user_progress();

-- 5. MANUALLY SYNC EXISTING DATA (one-time operation)
UPDATE public.profiles p
SET 
  level = up.current_level,
  total_xp = up.total_xp,
  updated_at = NOW()
FROM public.user_progress up
WHERE p.id = up.user_id;

-- 6. VERIFY THE FIX
SELECT 
  'TRIGGERS REMOVED' as status,
  COUNT(*) as remaining_triggers
FROM information_schema.triggers 
WHERE trigger_name IN (
  'trigger_update_user_progress_level',
  'trigger_sync_level_to_profiles', 
  'sync_xp_to_user_progress',
  'trigger_sync_xp_to_user_progress_only'
);

-- 7. TEST THE SAFE FUNCTION
SELECT 
  'SAFE SYNC FUNCTION CREATED' as status,
  routine_name
FROM information_schema.routines 
WHERE routine_name = 'safe_sync_user_progress';
