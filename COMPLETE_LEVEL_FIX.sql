-- 🎯 COMPLETE LEVEL FIX: Fix the "level 1" and "unknown" issues

-- 1. First, let's check what's actually in the database
SELECT 'CURRENT STATE CHECK:' as debug_step;
SELECT COUNT(*) as level_thresholds_count FROM public.level_thresholds;
SELECT COUNT(*) as user_progress_count FROM public.user_progress;
SELECT COUNT(*) as profiles_count FROM public.profiles;

-- 2. Check if level_thresholds has the correct data
SELECT 'LEVEL_THRESHOLDS CHECK:' as debug_step;
SELECT level, title, xp_threshold FROM public.level_thresholds ORDER BY level LIMIT 10;

-- 3. Check user_progress data
SELECT 'USER_PROGRESS CHECK:' as debug_step;
SELECT user_id, total_xp, current_level FROM public.user_progress LIMIT 5;

-- 4. Fix the level_thresholds table if it's missing data
-- Insert the correct level data
INSERT INTO public.level_thresholds (idx, level, title, xp_threshold) VALUES
(0, 0, 'Uninitiated', 0),
(1, 1, 'Spark of Inquiry', 1000),
(2, 2, 'Seeker of Fragments', 2500),
(3, 3, 'Mindful Observer', 4500),
(4, 4, 'Newborn Awakened', 7000),
(5, 5, 'Stellar Apprentice', 10000),
(6, 6, 'Acolyte of Insight', 13500),
(7, 7, 'Thought Collector', 17500),
(8, 8, 'Habit Architect', 22000),
(9, 9, 'Pattern Weaver', 27000),
(10, 10, 'Nexus Initiate', 33000),
(11, 11, 'Thought Catalyst', 40000),
(12, 12, 'Mind Sculptor', 48000),
(13, 13, 'Stellar Cartographer', 57000),
(14, 14, 'Knowledge Engineer', 67000),
(15, 15, 'Guardian of Lore', 78000),
(16, 16, 'Will Shaper', 90000),
(17, 17, 'Reality Prober', 103000),
(18, 18, 'Insight Forger', 117000),
(19, 19, 'Nexus Adept', 132000),
(20, 20, 'Cosmic Shaper', 150000),
(21, 21, 'Star-Treader', 170000),
(22, 22, 'Celestial Pilgrim', 192000),
(23, 23, 'Ethereal Conduit', 215000),
(24, 24, 'Oracle of the Nexus', 240000),
(25, 25, 'Ascendant', 270000),
(26, 26, 'Master of Whispers', 300000),
(27, 27, 'Dream Architect', 335000),
(28, 28, 'Void Navigator', 370000),
(29, 29, 'Stellar Sage', 410000),
(30, 30, 'Transcendent', 450000),
(31, 31, 'Echo of Infinity', 500000),
(32, 32, 'Weaver of Fates', 555000),
(33, 33, 'Cosmic Sovereign', 615000),
(34, 34, 'Celestial Forgemaster', 680000),
(35, 35, 'Keeper of Paradox', 750000),
(36, 36, 'Galactic Chronicler', 825000),
(37, 37, 'Master of Constants', 905000),
(38, 38, 'Void Theorist', 1000000),
(39, 39, 'Nexus Embodied', 1100000),
(40, 40, 'Beacon of Insight', 1250000),
(41, 41, 'The Prime Catalyst', 1400000),
(42, 42, 'Architect of Reality', 1560000),
(43, 43, 'Unbound', 1730000),
(44, 44, 'Living Constellation', 1910000),
(45, 45, 'The Penultimate', 2100000),
(46, 46, 'Harbinger of Dawn', 2300000),
(47, 47, 'Glimpse of Godhood', 2550000),
(48, 48, 'The Infinite Mind', 2800000),
(49, 49, 'Master of the Echo', 3100000),
(50, 50, 'The Human Catalyst', 3500000)
ON CONFLICT (idx) DO UPDATE SET
  level = EXCLUDED.level,
  title = EXCLUDED.title,
  xp_threshold = EXCLUDED.xp_threshold;

-- 5. Create a simple function to get level from XP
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

-- 6. Create a function to get level progress
CREATE OR REPLACE FUNCTION get_level_progress(user_xp INTEGER)
RETURNS TABLE(
  current_level INTEGER,
  current_title TEXT,
  next_level INTEGER,
  next_title TEXT,
  progress_xp INTEGER,
  xp_to_next INTEGER,
  progress_percentage NUMERIC
)
LANGUAGE plpgsql
AS $$
DECLARE
  current_level_info RECORD;
  next_level_info RECORD;
BEGIN
  -- Get current level
  SELECT * INTO current_level_info
  FROM get_level_from_xp(user_xp);
  
  -- Get next level
  SELECT * INTO next_level_info
  FROM public.level_thresholds
  WHERE level > current_level_info.level
  ORDER BY level ASC
  LIMIT 1;
  
  -- Calculate progress
  RETURN QUERY
  SELECT 
    current_level_info.level,
    current_level_info.title,
    COALESCE(next_level_info.level, current_level_info.level),
    COALESCE(next_level_info.title, current_level_info.title),
    user_xp - current_level_info.xp_threshold,
    COALESCE(next_level_info.xp_threshold - user_xp, 0),
    CASE 
      WHEN next_level_info.level IS NOT NULL THEN
        ((user_xp - current_level_info.xp_threshold)::NUMERIC / 
         (next_level_info.xp_threshold - current_level_info.xp_threshold)::NUMERIC) * 100
      ELSE 100.0
    END;
END;
$$;

-- 7. Update user_progress with correct levels
UPDATE public.user_progress 
SET current_level = (
  SELECT level 
  FROM get_level_from_xp(total_xp)
)
WHERE current_level IS NULL OR current_level = 0;

-- 8. Grant permissions
GRANT EXECUTE ON FUNCTION get_level_from_xp(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_level_progress(INTEGER) TO authenticated;

-- 9. Test the functions
SELECT 'TESTING FUNCTIONS:' as debug_step;
SELECT * FROM get_level_from_xp(1000);
SELECT * FROM get_level_from_xp(5000);
SELECT * FROM get_level_progress(1000);
SELECT * FROM get_level_progress(5000);

-- 10. Final verification
SELECT 'FINAL VERIFICATION:' as debug_step;
SELECT 
  up.user_id,
  up.total_xp,
  up.current_level,
  lt.title as level_title
FROM public.user_progress up
LEFT JOIN public.level_thresholds lt ON up.current_level = lt.level
LIMIT 5;
