-- ========================================
-- DASHBOARD HEADER DATABASE SETUP
-- ========================================
-- This script sets up the database for the new dashboard header and profile card
-- Part A: Database & Backend Implementation

-- ========================================
-- 1. MODIFY PROFILES TABLE SCHEMA
-- ========================================

-- Add dashboard_image_url column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS dashboard_image_url TEXT;

-- Add comment for documentation
COMMENT ON COLUMN public.profiles.dashboard_image_url IS 'URL for user-uploaded dashboard background image';

-- ========================================
-- 2. CREATE NEW COMPREHENSIVE USER_PROGRESS TABLE
-- ========================================

-- Drop existing user_progress table if it exists
DROP TABLE IF EXISTS public.user_progress CASCADE;

-- Create new comprehensive user_progress table
CREATE TABLE public.user_progress (
    -- Primary Key
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- XP & Level System
    total_xp INTEGER DEFAULT 0,
    current_level INTEGER DEFAULT 0,
    xp_to_next_level INTEGER DEFAULT 1000,
    level_progress_percentage DECIMAL(5,2) DEFAULT 0.0,
    
    -- School System
    current_school TEXT DEFAULT 'ignition',
    school_progress JSONB DEFAULT '{"current": 0, "next": 2000, "percentage": 0}',
    
    -- Streak System
    daily_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_activity_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    streak_last_reset_date DATE DEFAULT CURRENT_DATE,
    
    -- Weekly Progress (resets weekly)
    weekly_xp_earned INTEGER DEFAULT 0,
    weekly_lessons_completed INTEGER DEFAULT 0,
    weekly_study_time_minutes INTEGER DEFAULT 0,
    weekly_reset_date DATE DEFAULT CURRENT_DATE,
    
    -- Learning Progress Arrays
    courses_enrolled TEXT[] DEFAULT '{}',
    courses_completed TEXT[] DEFAULT '{}',
    chapters_completed TEXT[] DEFAULT '{}',
    lessons_started TEXT[] DEFAULT '{}',
    lessons_completed TEXT[] DEFAULT '{}',
    lessons_in_progress JSONB DEFAULT '{}',
    quizzes_completed TEXT[] DEFAULT '{}',
    videos_watched TEXT[] DEFAULT '{}',
    
    -- Current Learning Position
    current_course_id UUID,
    current_chapter_id UUID,
    current_lesson_id UUID,
    
    -- Achievement System
    achievements_count INTEGER DEFAULT 0,
    achievements_unlocked TEXT[] DEFAULT '{}',
    last_achievement_earned_at TIMESTAMP WITH TIME ZONE,
    
    -- Feature Unlocks
    unlocked_features TEXT[] DEFAULT '{"habits", "courses", "stellar-map"}',
    
    -- Challenge & Task Progress
    challenges_completed TEXT[] DEFAULT '{}',
    tasks_completed TEXT[] DEFAULT '{}',
    
    -- Social & Community
    friends_count INTEGER DEFAULT 0,
    groups_joined INTEGER DEFAULT 0,
    posts_created INTEGER DEFAULT 0,
    
    -- Analytics Aggregates
    total_watch_time_minutes INTEGER DEFAULT 0,
    total_habits_completed INTEGER DEFAULT 0,
    total_quizzes_passed INTEGER DEFAULT 0,
    
    -- Activity Timestamps
    last_lesson_started_at TIMESTAMP WITH TIME ZONE,
    last_lesson_completed_at TIMESTAMP WITH TIME ZONE,
    last_study_session_at TIMESTAMP WITH TIME ZONE,
    
    -- Gamification Features
    last_flare_claim TIMESTAMP WITH TIME ZONE,
    streak_shields INTEGER DEFAULT 0,
    streak_frozen_until TIMESTAMP WITH TIME ZONE,
    revealed_nodes TEXT[] DEFAULT '{}',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT user_progress_user_id_key UNIQUE (user_id)
);

-- ========================================
-- 3. CREATE LEVEL_THRESHOLDS TABLE
-- ========================================

-- Create level_thresholds table with the provided data
CREATE TABLE IF NOT EXISTS public.level_thresholds (
    idx INTEGER PRIMARY KEY,
    level INTEGER NOT NULL,
    title TEXT NOT NULL,
    xp_threshold INTEGER NOT NULL
);

-- Insert the level thresholds data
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
-- 4. CREATE INDEXES FOR PERFORMANCE
-- ========================================

-- User progress indexes
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON public.user_progress USING btree (user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_last_activity ON public.user_progress USING btree (last_activity_date);
CREATE INDEX IF NOT EXISTS idx_user_progress_total_xp ON public.user_progress USING btree (total_xp);
CREATE INDEX IF NOT EXISTS idx_user_progress_daily_streak ON public.user_progress USING btree (daily_streak);
CREATE INDEX IF NOT EXISTS idx_user_progress_weekly_reset ON public.user_progress USING btree (weekly_reset_date);
CREATE INDEX IF NOT EXISTS idx_user_progress_school ON public.user_progress USING btree (current_school);

-- Level thresholds indexes
CREATE INDEX IF NOT EXISTS idx_level_thresholds_level ON public.level_thresholds USING btree (level);
CREATE INDEX IF NOT EXISTS idx_level_thresholds_xp ON public.level_thresholds USING btree (xp_threshold);

-- ========================================
-- 5. CREATE RPC FUNCTION FOR DASHBOARD DATA
-- ========================================

-- Function to calculate user level and XP to next
CREATE OR REPLACE FUNCTION calculate_user_level_and_xp(user_total_xp INTEGER)
RETURNS TABLE(current_level INTEGER, current_title TEXT, xp_to_next INTEGER, level_progress_percentage DECIMAL(5,2)) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        lt.level,
        lt.title,
        COALESCE(next_lt.xp_threshold - user_total_xp, 0) as xp_to_next,
        CASE 
            WHEN next_lt.xp_threshold > lt.xp_threshold THEN
                ((user_total_xp - lt.xp_threshold)::DECIMAL / (next_lt.xp_threshold - lt.xp_threshold)::DECIMAL) * 100
            ELSE 100.0
        END as level_progress_percentage
    FROM level_thresholds lt
    LEFT JOIN level_thresholds next_lt ON next_lt.level = lt.level + 1
    WHERE lt.xp_threshold <= user_total_xp
    ORDER BY lt.level DESC
    LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- Main RPC function for dashboard header data
CREATE OR REPLACE FUNCTION get_dashboard_header_data(user_uuid UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
    user_profile RECORD;
    user_progress RECORD;
    level_data RECORD;
    achievements_count INTEGER;
BEGIN
    -- Get user profile data
    SELECT 
        p.id,
        p.display_name,
        p.avatar_url,
        p.dashboard_image_url,
        p.total_xp,
        p.level
    INTO user_profile
    FROM profiles p
    WHERE p.id = user_uuid;
    
    -- Get user progress data
    SELECT 
        up.total_xp,
        up.daily_streak,
        up.weekly_study_time_minutes,
        up.lessons_started,
        up.lessons_completed,
        up.achievements_count
    INTO user_progress
    FROM user_progress up
    WHERE up.user_id = user_uuid;
    
    -- Get level data
    SELECT * INTO level_data
    FROM calculate_user_level_and_xp(COALESCE(user_profile.total_xp, 0));
    
    -- Get achievements count
    SELECT COUNT(*) INTO achievements_count
    FROM user_achievements ua
    WHERE ua.user_id = user_uuid;
    
    -- Build result JSON
    result := json_build_object(
        'lessons_started', COALESCE(array_length(user_progress.lessons_started, 1), 0),
        'lessons_completed', COALESCE(array_length(user_progress.lessons_completed, 1), 0),
        'study_time_this_week', COALESCE(user_progress.weekly_study_time_minutes, 0),
        'xp_to_next', COALESCE(level_data.xp_to_next, 1000),
        'total_xp', COALESCE(user_profile.total_xp, 0),
        'day_streak', COALESCE(user_progress.daily_streak, 0),
        'achievements', COALESCE(achievements_count, 0),
        'user_profile', json_build_object(
            'display_name', COALESCE(user_profile.display_name, 'User'),
            'title', COALESCE(level_data.current_title, 'Uninitiated'),
            'level', COALESCE(level_data.current_level, 0),
            'total_xp', COALESCE(user_profile.total_xp, 0),
            'dashboard_image_url', user_profile.dashboard_image_url,
            'avatar_url', user_profile.avatar_url
        )
    );
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================
-- 6. CREATE STORAGE BUCKET FOR DASHBOARD IMAGES
-- ========================================

-- Note: This requires admin privileges in Supabase
-- The bucket will be created via Supabase Dashboard or CLI
-- For now, we'll create the RLS policies for when the bucket exists

-- Function to create dashboard backgrounds bucket (run as admin)
-- CREATE POLICY "Users can upload their own dashboard images" ON storage.objects
--     FOR INSERT WITH CHECK (
--         bucket_id = 'dashboard_backgrounds' AND 
--         auth.uid()::text = (storage.foldername(name))[1]
--     );

-- CREATE POLICY "Users can view their own dashboard images" ON storage.objects
--     FOR SELECT USING (
--         bucket_id = 'dashboard_backgrounds' AND 
--         auth.uid()::text = (storage.foldername(name))[1]
--     );

-- CREATE POLICY "Users can update their own dashboard images" ON storage.objects
--     FOR UPDATE USING (
--         bucket_id = 'dashboard_backgrounds' AND 
--         auth.uid()::text = (storage.foldername(name))[1]
--     );

-- CREATE POLICY "Users can delete their own dashboard images" ON storage.objects
--     FOR DELETE USING (
--         bucket_id = 'dashboard_backgrounds' AND 
--         auth.uid()::text = (storage.foldername(name))[1]
--     );

-- ========================================
-- 7. ENABLE RLS AND CREATE POLICIES
-- ========================================

-- Enable RLS on user_progress
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_progress
CREATE POLICY "Users can view own progress" ON user_progress
    FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert own progress" ON user_progress
    FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own progress" ON user_progress
    FOR UPDATE USING (auth.uid()::text = user_id::text);

-- Enable RLS on level_thresholds (read-only for all authenticated users)
ALTER TABLE public.level_thresholds ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All users can view level thresholds" ON level_thresholds
    FOR SELECT USING (auth.role() = 'authenticated');

-- ========================================
-- 8. SAMPLE DATA FOR TESTING
-- ========================================

-- Insert sample user progress (replace with actual user_id)
INSERT INTO public.user_progress (
    user_id,
    total_xp,
    daily_streak,
    lessons_started,
    lessons_completed,
    weekly_study_time_minutes,
    achievements_count
) VALUES (
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126', -- Replace with actual user_id
    50000,
    0,
    ARRAY['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4'],
    ARRAY['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4', 'lesson-5'],
    0,
    0
) ON CONFLICT (user_id) DO UPDATE SET
    total_xp = EXCLUDED.total_xp,
    daily_streak = EXCLUDED.daily_streak,
    lessons_started = EXCLUDED.lessons_started,
    lessons_completed = EXCLUDED.lessons_completed,
    weekly_study_time_minutes = EXCLUDED.weekly_study_time_minutes,
    achievements_count = EXCLUDED.achievements_count,
    updated_at = NOW();

-- ========================================
-- 9. TEST THE RPC FUNCTION
-- ========================================

-- Test the function (uncomment to test)
-- SELECT get_dashboard_header_data('30d7e7b8-2f26-4079-ba98-9d2e9e974126');

-- ========================================
-- 10. VERIFICATION QUERIES
-- ========================================

-- Check if tables were created correctly
SELECT 'user_progress' as table_name, COUNT(*) as row_count FROM user_progress
UNION ALL
SELECT 'level_thresholds' as table_name, COUNT(*) as row_count FROM level_thresholds
UNION ALL
SELECT 'profiles' as table_name, COUNT(*) as row_count FROM profiles;

-- Check if the function exists
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name = 'get_dashboard_header_data';
