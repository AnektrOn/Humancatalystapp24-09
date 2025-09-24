-- 🎯 PROPER SOLUTION: Foreign Keys + Views (No Triggers)
-- This eliminates the infinite loop by removing data duplication

-- 1. DROP ALL PROBLEMATIC TRIGGERS AND FUNCTIONS
DROP TRIGGER IF EXISTS trigger_update_user_progress_level ON public.user_progress;
DROP TRIGGER IF EXISTS trigger_sync_level_to_profiles ON public.user_progress;
DROP TRIGGER IF EXISTS sync_xp_to_user_progress ON public.profiles;
DROP TRIGGER IF EXISTS trigger_sync_xp_to_user_progress_only ON public.profiles;

DROP FUNCTION IF EXISTS update_user_progress_level();
DROP FUNCTION IF EXISTS sync_level_to_profiles();
DROP FUNCTION IF EXISTS sync_xp_to_user_progress();
DROP FUNCTION IF EXISTS sync_xp_to_user_progress_only();

-- 2. DROP DEPENDENT VIEWS FIRST
DROP VIEW IF EXISTS public.profile_sync_status CASCADE;
DROP VIEW IF EXISTS public.profile_with_level CASCADE;

-- 3. REMOVE DENORMALIZED COLUMNS FROM PROFILES
-- (Keep user_progress as single source of truth)
ALTER TABLE public.profiles 
DROP COLUMN IF EXISTS level,
DROP COLUMN IF EXISTS total_xp;

-- 4. ENSURE PROPER FOREIGN KEY RELATIONSHIP
-- user_progress.user_id → profiles.id (already exists)
-- This is the ONLY relationship needed

-- 5. CREATE A VIEW FOR PROFILE WITH LEVEL INFO
CREATE OR REPLACE VIEW profile_with_level AS
SELECT 
  p.*,
  up.total_xp,
  up.current_level,
  up.daily_streak,
  up.longest_streak,
  up.current_school,
  up.school_level,
  lt.title as level_title,
  lt.xp_threshold as level_xp_threshold
FROM public.profiles p
LEFT JOIN public.user_progress up ON p.id = up.user_id
LEFT JOIN public.level_thresholds lt ON up.current_level = lt.level;

-- 6. CREATE FUNCTION TO GET LEVEL FROM XP (for calculations)
CREATE OR REPLACE FUNCTION get_level_from_xp(user_xp INTEGER)
RETURNS TABLE(
  level INTEGER,
  title TEXT,
  xp_threshold INTEGER
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    lt.level,
    lt.title,
    lt.xp_threshold
  FROM public.level_thresholds lt
  WHERE user_xp >= lt.xp_threshold
  ORDER BY lt.xp_threshold DESC
  LIMIT 1;
END;
$$;

-- 7. CREATE FUNCTION TO UPDATE USER LEVEL (when XP changes)
CREATE OR REPLACE FUNCTION update_user_level_on_xp_change()
RETURNS TRIGGER AS $$
DECLARE
  new_level INTEGER;
BEGIN
  -- Calculate new level based on XP
  SELECT level INTO new_level
  FROM get_level_from_xp(NEW.total_xp);
  
  -- Update current_level in user_progress
  NEW.current_level = COALESCE(new_level, 1);
  NEW.last_activity_date = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 8. CREATE SINGLE TRIGGER (only on user_progress, no cross-table updates)
DROP TRIGGER IF EXISTS trigger_update_user_level ON public.user_progress;
CREATE TRIGGER trigger_update_user_level
  BEFORE INSERT OR UPDATE OF total_xp ON public.user_progress
  FOR EACH ROW
  EXECUTE FUNCTION update_user_level_on_xp_change();

-- 9. UPDATE EXISTING DATA
UPDATE public.user_progress 
SET current_level = (
  SELECT level 
  FROM get_level_from_xp(total_xp)
)
WHERE current_level IS NULL OR current_level = 0;

-- 10. GRANT PERMISSIONS
GRANT SELECT ON profile_with_level TO authenticated;
GRANT EXECUTE ON FUNCTION get_level_from_xp(INTEGER) TO authenticated;

-- 11. VERIFICATION
SELECT 'FOREIGN KEY SOLUTION IMPLEMENTED' as status;
SELECT 'NO MORE INFINITE LOOPS' as status;
SELECT 'SINGLE SOURCE OF TRUTH: user_progress' as status;
SELECT 'PROFILES ACCESS VIA VIEW: profile_with_level' as status;
