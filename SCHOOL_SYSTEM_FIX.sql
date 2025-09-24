-- 🎓 SCHOOL SYSTEM FIX: Proper school names and XP thresholds

-- 1. Check current school data in user_progress
SELECT 'CURRENT SCHOOL DATA:' as debug_step;
SELECT 
  user_id,
  current_school,
  school_level,
  total_xp
FROM public.user_progress 
LIMIT 5;

-- 2. Create proper school configuration
-- The schools should be:
-- - ignition (0 XP) - School of Ignition
-- - insight (15,000 XP) - School of Insight  
-- - transformation (30,000 XP) - School of Transformation
-- - godhood (99,999 XP) - School of Godhood

-- 3. Update user_progress with correct school based on XP
UPDATE public.user_progress 
SET 
  current_school = CASE 
    WHEN total_xp >= 99999 THEN 'godhood'
    WHEN total_xp >= 30000 THEN 'transformation'
    WHEN total_xp >= 15000 THEN 'insight'
    ELSE 'ignition'
  END,
  school_level = CASE 
    WHEN total_xp >= 99999 THEN 4
    WHEN total_xp >= 30000 THEN 3
    WHEN total_xp >= 15000 THEN 2
    ELSE 1
  END;

-- 4. Create a function to get school info from XP
CREATE OR REPLACE FUNCTION get_school_from_xp(user_xp INTEGER)
RETURNS TABLE(
  school_name TEXT,
  school_level INTEGER,
  school_display_name TEXT,
  xp_required INTEGER,
  xp_to_next_school INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
  current_school TEXT;
  current_level INTEGER;
  current_display_name TEXT;
  current_xp_required INTEGER;
  next_xp_required INTEGER;
BEGIN
  -- Determine current school based on XP
  IF user_xp >= 99999 THEN
    current_school := 'godhood';
    current_level := 4;
    current_display_name := 'School of Godhood';
    current_xp_required := 99999;
    next_xp_required := NULL; -- Max level
  ELSIF user_xp >= 30000 THEN
    current_school := 'transformation';
    current_level := 3;
    current_display_name := 'School of Transformation';
    current_xp_required := 30000;
    next_xp_required := 99999;
  ELSIF user_xp >= 15000 THEN
    current_school := 'insight';
    current_level := 2;
    current_display_name := 'School of Insight';
    current_xp_required := 15000;
    next_xp_required := 30000;
  ELSE
    current_school := 'ignition';
    current_level := 1;
    current_display_name := 'School of Ignition';
    current_xp_required := 0;
    next_xp_required := 15000;
  END IF;
  
  RETURN QUERY
  SELECT 
    current_school,
    current_level,
    current_display_name,
    current_xp_required,
    COALESCE(next_xp_required - user_xp, 0);
END;
$$;

-- 5. Test the school function
SELECT 'TESTING SCHOOL FUNCTION:' as debug_step;
SELECT * FROM get_school_from_xp(0);
SELECT * FROM get_school_from_xp(10000);
SELECT * FROM get_school_from_xp(20000);
SELECT * FROM get_school_from_xp(50000);
SELECT * FROM get_school_from_xp(100000);

-- 6. Grant permissions
GRANT EXECUTE ON FUNCTION get_school_from_xp(INTEGER) TO authenticated;

-- 7. Final verification
SELECT 'FINAL SCHOOL VERIFICATION:' as debug_step;
SELECT 
  up.user_id,
  up.total_xp,
  up.current_school,
  up.school_level,
  sf.school_display_name,
  sf.xp_to_next_school
FROM public.user_progress up
LEFT JOIN get_school_from_xp(up.total_xp) sf ON true
LIMIT 5;
