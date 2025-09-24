-- Add RPG-style leveling system to the Human Catalyst Beacon
-- This migration adds level and title columns to profiles and creates level_thresholds table

-- 1. Add level and title columns to the profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS level integer DEFAULT 0 NOT NULL,
ADD COLUMN IF NOT EXISTS title text DEFAULT 'Uninitiated' NOT NULL;

-- 2. Create level_thresholds table to store level progression data
CREATE TABLE IF NOT EXISTS public.level_thresholds (
    level integer PRIMARY KEY,
    title text NOT NULL,
    xp_threshold integer NOT NULL
);

-- 3. Enable RLS on level_thresholds table
ALTER TABLE public.level_thresholds ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS policy for level_thresholds (public read access)
CREATE POLICY "Anyone can view level thresholds" ON public.level_thresholds
FOR SELECT USING (true);

-- 5. Insert all level progression data
INSERT INTO public.level_thresholds (level, title, xp_threshold) VALUES
  (0, 'Uninitiated', 0),
  (1, 'Spark of Inquiry', 1000),
  (2, 'Seeker of Fragments', 2500),
  (3, 'Mindful Observer', 4500),
  (4, 'Newborn Awakened', 7000),
  (5, 'Stellar Apprentice', 10000),
  (6, 'Acolyte of Insight', 13500),
  (7, 'Thought Collector', 17500),
  (8, 'Habit Architect', 22000),
  (9, 'Pattern Weaver', 27000),
  (10, 'Nexus Initiate', 33000),
  (11, 'Thought Catalyst', 40000),
  (12, 'Mind Sculptor', 48000),
  (13, 'Stellar Cartographer', 57000),
  (14, 'Knowledge Engineer', 67000),
  (15, 'Guardian of Lore', 78000),
  (16, 'Will Shaper', 90000),
  (17, 'Reality Prober', 103000),
  (18, 'Insight Forger', 117000),
  (19, 'Nexus Adept', 132000),
  (20, 'Cosmic Shaper', 150000),
  (21, 'Star-Treader', 170000),
  (22, 'Celestial Pilgrim', 192000),
  (23, 'Ethereal Conduit', 215000),
  (24, 'Oracle of the Nexus', 240000),
  (25, 'Ascendant', 270000),
  (26, 'Master of Whispers', 300000),
  (27, 'Dream Architect', 335000),
  (28, 'Void Navigator', 370000),
  (29, 'Stellar Sage', 410000),
  (30, 'Transcendent', 450000),
  (31, 'Echo of Infinity', 500000),
  (32, 'Weaver of Fates', 555000),
  (33, 'Cosmic Sovereign', 615000),
  (34, 'Celestial Forgemaster', 680000),
  (35, 'Keeper of Paradox', 750000),
  (36, 'Galactic Chronicler', 825000),
  (37, 'Master of Constants', 905000),
  (38, 'Void Theorist', 1000000),
  (39, 'Nexus Embodied', 1100000),
  (40, 'Beacon of Insight', 1250000),
  (41, 'The Prime Catalyst', 1400000),
  (42, 'Architect of Reality', 1560000),
  (43, 'Unbound', 1730000),
  (44, 'Living Constellation', 1910000),
  (45, 'The Penultimate', 2100000),
  (46, 'Harbinger of Dawn', 2300000),
  (47, 'Glimpse of Godhood', 2550000),
  (48, 'The Infinite Mind', 2800000),
  (49, 'Master of the Echo', 3100000),
  (50, 'The Human Catalyst', 3500000)
ON CONFLICT (level) DO NOTHING;

-- 6. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_level_thresholds_xp_threshold ON public.level_thresholds (xp_threshold);
CREATE INDEX IF NOT EXISTS idx_profiles_level ON public.profiles (level);

-- 7. Update existing users to have level 0 and title 'Uninitiated' if they don't have values
UPDATE public.profiles 
SET level = 0, title = 'Uninitiated' 
WHERE level IS NULL OR title IS NULL;

-- 8. Add comment for documentation
COMMENT ON TABLE public.level_thresholds IS 'Stores the RPG-style level progression thresholds and titles for the Human Catalyst Beacon leveling system';
COMMENT ON COLUMN public.profiles.level IS 'User current RPG level based on total XP earned';
COMMENT ON COLUMN public.profiles.title IS 'User current RPG title corresponding to their level';
