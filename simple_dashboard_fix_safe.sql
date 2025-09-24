-- ========================================
-- SIMPLE DASHBOARD FIX (SAFE VERSION)
-- ========================================
-- This script safely adds missing columns and creates basic data

-- ========================================
-- 1. ADD MISSING COLUMNS TO PROFILES
-- ========================================

-- Add dashboard_image_url column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'dashboard_image_url'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN dashboard_image_url TEXT;
        RAISE NOTICE 'Added dashboard_image_url column to profiles';
    ELSE
        RAISE NOTICE 'dashboard_image_url column already exists in profiles';
    END IF;
END $$;

-- Add total_xp column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'total_xp'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN total_xp INTEGER DEFAULT 0;
        RAISE NOTICE 'Added total_xp column to profiles';
    ELSE
        RAISE NOTICE 'total_xp column already exists in profiles';
    END IF;
END $$;

-- Add level column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'level'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN level INTEGER DEFAULT 0;
        RAISE NOTICE 'Added level column to profiles';
    ELSE
        RAISE NOTICE 'level column already exists in profiles';
    END IF;
END $$;

-- ========================================
-- 2. CREATE USER_PROGRESS TABLE IF MISSING
-- ========================================

CREATE TABLE IF NOT EXISTS public.user_progress (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    total_xp integer DEFAULT 0,
    daily_streak integer DEFAULT 0,
    weekly_study_time_minutes integer DEFAULT 0,
    lessons_started text[] DEFAULT '{}',
    lessons_completed text[] DEFAULT '{}',
    achievements_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    UNIQUE(user_id)
);

-- ========================================
-- 3. CREATE LEVEL_THRESHOLDS TABLE IF MISSING
-- ========================================

CREATE TABLE IF NOT EXISTS public.level_thresholds (
    idx integer PRIMARY KEY,
    level integer NOT NULL,
    title text NOT NULL,
    xp_threshold integer NOT NULL
);

-- Insert level thresholds if table is empty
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
ON CONFLICT (idx) DO NOTHING;

-- ========================================
-- 4. ENABLE RLS AND CREATE POLICIES SAFELY
-- ========================================

-- Enable RLS on user_progress
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate them
DROP POLICY IF EXISTS "Users can view their own progress" ON public.user_progress;
DROP POLICY IF EXISTS "Users can update their own progress" ON public.user_progress;
DROP POLICY IF EXISTS "Users can insert their own progress" ON public.user_progress;

-- Create policies for user_progress
CREATE POLICY "Users can view their own progress" ON public.user_progress
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress" ON public.user_progress
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress" ON public.user_progress
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Enable RLS on level_thresholds
ALTER TABLE public.level_thresholds ENABLE ROW LEVEL SECURITY;

-- Drop existing policy if it exists and recreate it
DROP POLICY IF EXISTS "All users can view level thresholds" ON public.level_thresholds;

-- Create policies for level_thresholds
CREATE POLICY "All users can view level thresholds" ON public.level_thresholds
    FOR SELECT USING (auth.role() = 'authenticated');

-- ========================================
-- 5. CREATE SAMPLE DATA FOR TESTING
-- ========================================

-- Get the first user from auth.users to use as sample
DO $$
DECLARE
    sample_user_id uuid;
BEGIN
    -- Get the first user from auth.users
    SELECT id INTO sample_user_id FROM auth.users LIMIT 1;
    
    IF sample_user_id IS NOT NULL THEN
        -- Insert sample user progress
        INSERT INTO public.user_progress (
            user_id,
            total_xp,
            daily_streak,
            lessons_started,
            lessons_completed,
            weekly_study_time_minutes,
            achievements_count
        ) VALUES (
            sample_user_id,
            50000,
            7,
            ARRAY['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4', 'lesson-5'],
            ARRAY['lesson-1', 'lesson-2', 'lesson-3'],
            120,
            3
        ) ON CONFLICT (user_id) DO UPDATE SET
            total_xp = EXCLUDED.total_xp,
            daily_streak = EXCLUDED.daily_streak,
            lessons_started = EXCLUDED.lessons_started,
            lessons_completed = EXCLUDED.lessons_completed,
            weekly_study_time_minutes = EXCLUDED.weekly_study_time_minutes,
            achievements_count = EXCLUDED.achievements_count,
            updated_at = NOW();

        -- Update profile with sample data
        UPDATE public.profiles 
        SET 
            display_name = COALESCE(display_name, 'Note The Founder'),
            total_xp = 50000,
            level = 15
        WHERE id = sample_user_id;
        
        RAISE NOTICE 'Created sample data for user: %', sample_user_id;
    ELSE
        RAISE NOTICE 'No users found in auth.users table';
    END IF;
END $$;

-- ========================================
-- 6. VERIFICATION
-- ========================================

-- Check if everything was created correctly
SELECT 'Tables created successfully' as status;

-- Check user_progress
SELECT COUNT(*) as user_progress_count FROM user_progress;

-- Check level_thresholds
SELECT COUNT(*) as level_thresholds_count FROM level_thresholds;

-- Check profiles structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
AND column_name IN ('dashboard_image_url', 'total_xp', 'level')
ORDER BY column_name;

-- Show sample user data
SELECT 
    p.id,
    p.display_name,
    p.total_xp,
    p.level,
    up.daily_streak,
    up.lessons_started,
    up.lessons_completed,
    up.weekly_study_time_minutes,
    up.achievements_count
FROM profiles p
LEFT JOIN user_progress up ON p.id = up.user_id
LIMIT 5;
