-- 🔍 DEBUG: Why is profile showing level 1 and "unknown" for level name?

-- 1. Check if level_thresholds table has data
SELECT 'LEVEL_THRESHOLDS DATA:' as debug_step;
SELECT COUNT(*) as total_levels FROM public.level_thresholds;
SELECT * FROM public.level_thresholds ORDER BY level LIMIT 5;

-- 2. Check user_progress data
SELECT 'USER_PROGRESS DATA:' as debug_step;
SELECT 
  user_id,
  total_xp,
  current_level,
  daily_streak,
  longest_streak
FROM public.user_progress 
LIMIT 3;

-- 3. Check profiles data
SELECT 'PROFILES DATA:' as debug_step;
SELECT 
  id,
  display_name,
  first_name,
  last_name
FROM public.profiles 
LIMIT 3;

-- 4. Test the profile_with_level view
SELECT 'PROFILE_WITH_LEVEL VIEW TEST:' as debug_step;
SELECT 
  id,
  display_name,
  total_xp,
  current_level,
  level_title,
  level_xp_threshold
FROM public.profile_with_level 
LIMIT 3;

-- 5. Test the get_level_from_xp function
SELECT 'GET_LEVEL_FROM_XP FUNCTION TEST:' as debug_step;
SELECT * FROM get_level_from_xp(1000);
SELECT * FROM get_level_from_xp(5000);
SELECT * FROM get_level_from_xp(10000);

-- 6. Check if there are any users with XP > 0
SELECT 'USERS WITH XP > 0:' as debug_step;
SELECT 
  up.user_id,
  up.total_xp,
  up.current_level,
  p.display_name
FROM public.user_progress up
JOIN public.profiles p ON up.user_id = p.id
WHERE up.total_xp > 0
LIMIT 5;

-- 7. Manual level calculation test
SELECT 'MANUAL LEVEL CALCULATION:' as debug_step;
SELECT 
  up.user_id,
  up.total_xp,
  up.current_level as current_level_in_db,
  lt.level as calculated_level,
  lt.title as calculated_title
FROM public.user_progress up
LEFT JOIN public.level_thresholds lt ON up.total_xp >= lt.xp_threshold
WHERE up.total_xp > 0
ORDER BY up.total_xp, lt.xp_threshold DESC
LIMIT 5;
