-- ========================================
-- UPDATE EXISTING LEVEL THRESHOLDS TABLE
-- ========================================
-- This migration updates the existing level_thresholds table
-- Enables analytics on user distribution across levels

-- The table already exists, so we just need to ensure indexes are in place
CREATE INDEX IF NOT EXISTS idx_level_thresholds_level ON public.level_thresholds USING btree (level) TABLESPACE pg_default;
CREATE INDEX IF NOT EXISTS idx_level_thresholds_xp ON public.level_thresholds USING btree (xp_threshold) TABLESPACE pg_default;

-- Update existing level data with the correct titles and thresholds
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

-- Create function to get level from XP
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

-- Create function to get next level info
CREATE OR REPLACE FUNCTION get_next_level_info(user_xp INTEGER)
RETURNS TABLE(
  next_level INTEGER,
  next_title TEXT,
  xp_to_next INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
  current_level INTEGER;
BEGIN
  -- Get current level
  SELECT level INTO current_level
  FROM public.level_thresholds
  WHERE user_xp >= xp_threshold
  ORDER BY xp_threshold DESC
  LIMIT 1;
  
  -- Get next level info
  RETURN QUERY
  SELECT 
    lt.level as next_level,
    lt.title as next_title,
    (lt.xp_threshold - user_xp) as xp_to_next
  FROM public.level_thresholds lt
  WHERE lt.level = current_level + 1
  LIMIT 1;
END;
$$;

-- Create function to get level progress
CREATE OR REPLACE FUNCTION get_level_progress(user_xp INTEGER)
RETURNS TABLE(
  current_level INTEGER,
  current_title TEXT,
  progress_xp INTEGER,
  progress_percentage NUMERIC(5,2),
  next_level INTEGER,
  next_title TEXT,
  xp_to_next INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
  current_level_info RECORD;
  next_level_info RECORD;
  current_level_xp INTEGER;
  next_level_xp INTEGER;
BEGIN
  -- Get current level info
  SELECT * INTO current_level_info
  FROM get_level_from_xp(user_xp)
  LIMIT 1;
  
  -- Get next level info
  SELECT * INTO next_level_info
  FROM get_next_level_info(user_xp)
  LIMIT 1;
  
  -- Get XP thresholds for progress calculation
  SELECT xp_threshold INTO current_level_xp
  FROM public.level_thresholds
  WHERE level = current_level_info.level;
  
  SELECT xp_threshold INTO next_level_xp
  FROM public.level_thresholds
  WHERE level = COALESCE(next_level_info.next_level, current_level_info.level + 1);
  
  RETURN QUERY
  SELECT 
    current_level_info.level as current_level,
    current_level_info.title as current_title,
    (user_xp - current_level_xp) as progress_xp,
    CASE 
      WHEN (next_level_xp - current_level_xp) > 0 
      THEN ROUND(((user_xp - current_level_xp)::NUMERIC / (next_level_xp - current_level_xp)::NUMERIC) * 100, 2)
      ELSE 100.00
    END as progress_percentage,
    COALESCE(next_level_info.next_level, current_level_info.level) as next_level,
    COALESCE(next_level_info.next_title, 'Max Level') as next_title,
    COALESCE(next_level_info.xp_to_next, 0) as xp_to_next;
END;
$$;

-- Create view for level analytics
CREATE OR REPLACE VIEW level_analytics AS
SELECT 
  lt.level,
  lt.title,
  lt.xp_threshold,
  COUNT(up.user_id) as user_count,
  ROUND(
    (COUNT(up.user_id)::NUMERIC / (SELECT COUNT(*) FROM public.user_progress)::NUMERIC) * 100, 
    2
  ) as percentage_of_users
FROM public.level_thresholds lt
LEFT JOIN public.user_progress up ON (
  up.total_xp >= lt.xp_threshold AND 
  up.total_xp < COALESCE(
    (SELECT xp_threshold FROM public.level_thresholds WHERE level = lt.level + 1),
    2147483647
  )
)
GROUP BY lt.level, lt.title, lt.xp_threshold
ORDER BY lt.level;

-- Grant permissions
GRANT SELECT ON public.level_thresholds TO authenticated;
GRANT SELECT ON public.level_analytics TO authenticated;
GRANT EXECUTE ON FUNCTION get_level_from_xp(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_next_level_info(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_level_progress(INTEGER) TO authenticated;

-- ========================================
-- UPDATE USER_PROGRESS AND PROFILES TABLES
-- ========================================

-- Create function to calculate level from XP using level_thresholds table
CREATE OR REPLACE FUNCTION calculate_user_level(user_xp INTEGER)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
  calculated_level INTEGER;
BEGIN
  SELECT level INTO calculated_level
  FROM public.level_thresholds
  WHERE user_xp >= xp_threshold
  ORDER BY xp_threshold DESC
  LIMIT 1;
  
  RETURN COALESCE(calculated_level, 1);
END;
$$;

-- Create trigger to update current_level in user_progress when total_xp changes
CREATE OR REPLACE FUNCTION update_user_progress_level()
RETURNS TRIGGER AS $$
BEGIN
  -- Update current_level based on total_xp using level_thresholds table
  NEW.current_level = calculate_user_level(NEW.total_xp);
  
  -- Update last_activity_date
  NEW.last_activity_date = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for user_progress
DROP TRIGGER IF EXISTS trigger_update_user_progress_level ON public.user_progress;
CREATE TRIGGER trigger_update_user_progress_level
  BEFORE INSERT OR UPDATE OF total_xp ON public.user_progress
  FOR EACH ROW
  EXECUTE FUNCTION update_user_progress_level();

-- Create trigger to sync level to profiles table when user_progress changes
CREATE OR REPLACE FUNCTION sync_level_to_profiles()
RETURNS TRIGGER AS $$
BEGIN
  -- Update level in profiles table
  UPDATE public.profiles
  SET 
    level = NEW.current_level,
    total_xp = NEW.total_xp,
    updated_at = NOW()
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for profiles sync
DROP TRIGGER IF EXISTS trigger_sync_level_to_profiles ON public.user_progress;
CREATE TRIGGER trigger_sync_level_to_profiles
  AFTER INSERT OR UPDATE OF total_xp, current_level ON public.user_progress
  FOR EACH ROW
  EXECUTE FUNCTION sync_level_to_profiles();

-- Update existing user_progress records to use level_thresholds
UPDATE public.user_progress 
SET current_level = calculate_user_level(total_xp)
WHERE current_level IS NULL OR current_level = 0;

-- Update existing profiles records to use level_thresholds
UPDATE public.profiles 
SET level = calculate_user_level(total_xp)
WHERE level IS NULL OR level = 0;

-- Verification queries
SELECT 'LEVEL THRESHOLDS TABLE UPDATED' as status;
SELECT COUNT(*) as total_levels FROM public.level_thresholds;
SELECT 'LEVEL ANALYTICS VIEW CREATED' as status;
SELECT 'LEVEL FUNCTIONS CREATED' as status;
SELECT 'USER_PROGRESS AND PROFILES INTEGRATION COMPLETE' as status;
