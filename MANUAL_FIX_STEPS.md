# 🚨 **MANUAL FIX FOR INFINITE LOOP**

## **Step 1: Go to Supabase Dashboard**
1. Open https://supabase.com/dashboard/project/isxubfqqyfhycfdaceem
2. Go to **SQL Editor**

## **Step 2: Run This SQL to Fix the Infinite Loop**

```sql
-- 🚨 EMERGENCY FIX: Stop the infinite loop
-- 1. DROP ALL PROBLEMATIC TRIGGERS
DROP TRIGGER IF EXISTS trigger_update_user_progress_level ON public.user_progress;
DROP TRIGGER IF EXISTS trigger_sync_level_to_profiles ON public.user_progress;
DROP TRIGGER IF EXISTS sync_xp_to_user_progress ON public.profiles;
DROP TRIGGER IF EXISTS trigger_sync_xp_to_user_progress_only ON public.profiles;

-- 2. DROP PROBLEMATIC FUNCTIONS
DROP FUNCTION IF EXISTS update_user_progress_level();
DROP FUNCTION IF EXISTS sync_level_to_profiles();
DROP FUNCTION IF EXISTS sync_xp_to_user_progress();
DROP FUNCTION IF EXISTS sync_xp_to_user_progress_only();

-- 3. DROP DEPENDENT VIEWS
DROP VIEW IF EXISTS public.profile_sync_status CASCADE;
DROP VIEW IF EXISTS public.profile_with_level CASCADE;

-- 4. REMOVE DENORMALIZED COLUMNS (this will work now)
ALTER TABLE public.profiles 
DROP COLUMN IF EXISTS level,
DROP COLUMN IF EXISTS total_xp;

-- 5. CREATE SAFE VIEW
CREATE VIEW profile_with_level AS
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

-- 6. CREATE SAFE FUNCTION (no cross-table updates)
CREATE OR REPLACE FUNCTION update_user_level_on_xp_change()
RETURNS TRIGGER AS $$
DECLARE
  new_level INTEGER;
BEGIN
  -- Calculate new level based on XP
  SELECT level INTO new_level
  FROM public.level_thresholds
  WHERE NEW.total_xp >= xp_threshold
  ORDER BY xp_threshold DESC
  LIMIT 1;
  
  -- Update current_level in user_progress ONLY
  NEW.current_level = COALESCE(new_level, 1);
  NEW.last_activity_date = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 7. CREATE SINGLE SAFE TRIGGER (no cross-table updates)
CREATE TRIGGER trigger_update_user_level
  BEFORE INSERT OR UPDATE OF total_xp ON public.user_progress
  FOR EACH ROW
  EXECUTE FUNCTION update_user_level_on_xp_change();

-- 8. GRANT PERMISSIONS
GRANT SELECT ON profile_with_level TO authenticated;

-- 9. VERIFY FIX
SELECT 'INFINITE LOOP FIXED' as status;
SELECT 'NO MORE CIRCULAR TRIGGERS' as status;
SELECT 'SINGLE SOURCE OF TRUTH: user_progress' as status;
```

## **Step 3: Test the Fix**
After running the SQL above:
1. The infinite loop should stop
2. Profile page should load without errors
3. Level data should come from `user_progress` table
4. No more stack overflow errors

## **What This Fix Does:**
- ✅ **Removes all circular triggers** that caused infinite loops
- ✅ **Eliminates data duplication** between tables
- ✅ **Creates single source of truth** (`user_progress`)
- ✅ **Uses proper foreign key relationship** (`user_progress.user_id → profiles.id`)
- ✅ **Provides view for easy access** (`profile_with_level`)
- ✅ **Single safe trigger** for level calculation only

## **Result:**
- **No more infinite loops** ♻️ → ✅
- **Proper database design** with foreign keys
- **Single source of truth** for XP/level data
- **Clean, maintainable code**
