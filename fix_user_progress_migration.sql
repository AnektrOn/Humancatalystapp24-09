-- ========================================
-- FIX USER_PROGRESS TABLE MIGRATION
-- ========================================
-- This script adds all missing columns to the existing user_progress table
-- Based on the comprehensive schema from redefined_user_progress_table.sql
-- This is a NON-DESTRUCTIVE operation that only adds missing fields

-- ========================================
-- STEP 1: ADD XP & LEVEL SYSTEM COLUMNS
-- ========================================

-- Add current_level column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS current_level INTEGER DEFAULT 1;

-- Add xp_to_next_level column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS xp_to_next_level INTEGER DEFAULT 2000;

-- Add level_progress_percentage column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS level_progress_percentage DECIMAL(5,2) DEFAULT 0.0;

-- ========================================
-- STEP 2: ADD SCHOOL SYSTEM COLUMNS
-- ========================================

-- Add current_school column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS current_school TEXT DEFAULT 'ignition';

-- Add school_level column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS school_level INTEGER DEFAULT 1;

-- Add school_xp_required column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS school_xp_required INTEGER DEFAULT 2000;

-- Add school_progress column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS school_progress JSONB DEFAULT '{"current": 0, "next": 2000, "percentage": 0}';

-- ========================================
-- STEP 3: ADD STREAK SYSTEM COLUMNS
-- ========================================

-- Add daily_streak column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS daily_streak INTEGER DEFAULT 0;

-- Add longest_streak column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS longest_streak INTEGER DEFAULT 0;

-- Add streak_last_reset_date column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS streak_last_reset_date DATE DEFAULT CURRENT_DATE;

-- ========================================
-- STEP 4: ADD WEEKLY PROGRESS COLUMNS
-- ========================================

-- Add weekly_xp_earned column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS weekly_xp_earned INTEGER DEFAULT 0;

-- Add weekly_lessons_completed column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS weekly_lessons_completed INTEGER DEFAULT 0;

-- Add weekly_study_time_minutes column (CRITICAL FOR DASHBOARD)
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS weekly_study_time_minutes INTEGER DEFAULT 0;

-- Add weekly_reset_date column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS weekly_reset_date DATE DEFAULT CURRENT_DATE;

-- ========================================
-- STEP 5: ADD LEARNING PROGRESS ARRAYS
-- ========================================

-- Add courses_enrolled column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS courses_enrolled TEXT[] DEFAULT '{}';

-- Add lessons_started column (CRITICAL FOR DASHBOARD)
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS lessons_started TEXT[] DEFAULT '{}';

-- Add lessons_in_progress column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS lessons_in_progress JSONB DEFAULT '{}';

-- Add videos_watched column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS videos_watched TEXT[] DEFAULT '{}';

-- ========================================
-- STEP 6: ADD CURRENT LEARNING POSITION
-- ========================================

-- Add current_course_id column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS current_course_id UUID;

-- Add current_chapter_id column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS current_chapter_id UUID;

-- Add current_lesson_id column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS current_lesson_id UUID;

-- ========================================
-- STEP 7: ADD ACHIEVEMENT SYSTEM COLUMNS
-- ========================================

-- Add achievements_count column (CRITICAL FOR DASHBOARD)
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS achievements_count INTEGER DEFAULT 0;

-- Add achievements_unlocked column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS achievements_unlocked TEXT[] DEFAULT '{}';

-- Add last_achievement_earned_at column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS last_achievement_earned_at TIMESTAMP WITH TIME ZONE;

-- ========================================
-- STEP 8: ADD FEATURE UNLOCKS
-- ========================================

-- Add unlocked_features column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS unlocked_features TEXT[] DEFAULT '{"habits", "courses", "stellar-map"}';

-- ========================================
-- STEP 9: ADD CHALLENGE & TASK PROGRESS
-- ========================================

-- Add challenges_completed column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS challenges_completed TEXT[] DEFAULT '{}';

-- Add tasks_completed column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS tasks_completed TEXT[] DEFAULT '{}';

-- ========================================
-- STEP 10: ADD SOCIAL & COMMUNITY COLUMNS
-- ========================================

-- Add friends_count column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS friends_count INTEGER DEFAULT 0;

-- Add groups_joined column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS groups_joined INTEGER DEFAULT 0;

-- Add posts_created column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS posts_created INTEGER DEFAULT 0;

-- ========================================
-- STEP 11: ADD ANALYTICS AGGREGATES
-- ========================================

-- Add total_watch_time_minutes column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS total_watch_time_minutes INTEGER DEFAULT 0;

-- Add total_habits_completed column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS total_habits_completed INTEGER DEFAULT 0;

-- Add total_quizzes_passed column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS total_quizzes_passed INTEGER DEFAULT 0;

-- ========================================
-- STEP 12: ADD ACTIVITY TIMESTAMPS
-- ========================================

-- Add last_lesson_started_at column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS last_lesson_started_at TIMESTAMP WITH TIME ZONE;

-- Add last_lesson_completed_at column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS last_lesson_completed_at TIMESTAMP WITH TIME ZONE;

-- Add last_study_session_at column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS last_study_session_at TIMESTAMP WITH TIME ZONE;

-- ========================================
-- STEP 13: ADD GAMIFICATION FEATURES
-- ========================================

-- Add last_flare_claim column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS last_flare_claim TIMESTAMP WITH TIME ZONE;

-- Add streak_shields column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS streak_shields INTEGER DEFAULT 0;

-- Add streak_frozen_until column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS streak_frozen_until TIMESTAMP WITH TIME ZONE;

-- Add revealed_nodes column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS revealed_nodes TEXT[] DEFAULT '{}';

-- ========================================
-- STEP 14: ADD TIMESTAMPS
-- ========================================

-- Add created_at column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Add updated_at column
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- ========================================
-- STEP 15: ADD COMPUTED COLUMNS FOR DASHBOARD
-- ========================================

-- Add computed columns for quick dashboard access
ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS total_lessons_started INTEGER GENERATED ALWAYS AS (COALESCE(array_length(lessons_started, 1), 0)) STORED;

ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS total_lessons_completed INTEGER GENERATED ALWAYS AS (COALESCE(array_length(lessons_completed, 1), 0)) STORED;

ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS total_achievements INTEGER GENERATED ALWAYS AS (COALESCE(array_length(achievements_unlocked, 1), 0)) STORED;

ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS total_courses_enrolled INTEGER GENERATED ALWAYS AS (COALESCE(array_length(courses_enrolled, 1), 0)) STORED;

ALTER TABLE public.user_progress 
ADD COLUMN IF NOT EXISTS total_courses_completed INTEGER GENERATED ALWAYS AS (COALESCE(array_length(courses_completed, 1), 0)) STORED;

-- ========================================
-- STEP 16: ADD INDEXES FOR PERFORMANCE
-- ========================================

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON public.user_progress USING btree (user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_last_activity ON public.user_progress USING btree (last_activity_date);
CREATE INDEX IF NOT EXISTS idx_user_progress_total_xp ON public.user_progress USING btree (total_xp);
CREATE INDEX IF NOT EXISTS idx_user_progress_daily_streak ON public.user_progress USING btree (daily_streak);
CREATE INDEX IF NOT EXISTS idx_user_progress_xp_streak ON public.user_progress USING btree (user_id, total_xp, daily_streak);
CREATE INDEX IF NOT EXISTS idx_user_progress_weekly_reset ON public.user_progress USING btree (weekly_reset_date);
CREATE INDEX IF NOT EXISTS idx_user_progress_school ON public.user_progress USING btree (current_school);

-- ========================================
-- STEP 17: ADD TRIGGERS FOR AUTOMATION
-- ========================================

-- Create or replace function to update computed fields
CREATE OR REPLACE FUNCTION update_user_progress_computed_fields()
RETURNS TRIGGER AS $$
BEGIN
    -- Update achievement count
    NEW.achievements_count = COALESCE(array_length(NEW.achievements_unlocked, 1), 0);
    
    -- Update timestamp
    NEW.updated_at = NOW();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for computed fields
DROP TRIGGER IF EXISTS trigger_update_user_progress_computed ON public.user_progress;
CREATE TRIGGER trigger_update_user_progress_computed
    BEFORE INSERT OR UPDATE ON public.user_progress
    FOR EACH ROW
    EXECUTE FUNCTION update_user_progress_computed_fields();

-- Create or replace function to update XP to next level
CREATE OR REPLACE FUNCTION update_xp_to_next_level()
RETURNS TRIGGER AS $$
BEGIN
    -- Calculate XP needed for next level (simplified formula)
    NEW.xp_to_next_level = (NEW.current_level * 1000) - NEW.total_xp;
    
    -- Calculate level progress percentage
    IF NEW.xp_to_next_level > 0 THEN
        NEW.level_progress_percentage = ((NEW.total_xp % 1000) / 1000.0) * 100;
    ELSE
        NEW.level_progress_percentage = 100.0;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for XP to next level
DROP TRIGGER IF EXISTS trigger_update_xp_to_next_level ON public.user_progress;
CREATE TRIGGER trigger_update_xp_to_next_level
    BEFORE INSERT OR UPDATE OF total_xp, current_level ON public.user_progress
    FOR EACH ROW
    EXECUTE FUNCTION update_xp_to_next_level();

-- ========================================
-- STEP 18: ADD WEEKLY RESET FUNCTION
-- ========================================

-- Create or replace function to reset weekly progress
CREATE OR REPLACE FUNCTION reset_weekly_progress()
RETURNS void AS $$
BEGIN
    UPDATE public.user_progress 
    SET 
        weekly_xp_earned = 0,
        weekly_lessons_completed = 0,
        weekly_study_time_minutes = 0,
        weekly_reset_date = CURRENT_DATE
    WHERE weekly_reset_date < CURRENT_DATE - INTERVAL '7 days';
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- STEP 19: VERIFICATION QUERY
-- ========================================

-- Query to verify all columns were added successfully
SELECT 
    'VERIFICATION' as status,
    COUNT(*) as total_columns
FROM information_schema.columns 
WHERE table_schema = 'public' 
    AND table_name = 'user_progress';

-- Query to show all columns in user_progress table
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
    AND table_name = 'user_progress'
ORDER BY ordinal_position;

-- ========================================
-- STEP 20: SAMPLE DATA UPDATE (OPTIONAL)
-- ========================================

-- Update existing user progress with sample data (uncomment if needed)
-- UPDATE public.user_progress 
-- SET 
--     current_level = 1,
--     daily_streak = 0,
--     achievements_count = 0,
--     weekly_study_time_minutes = 0,
--     lessons_started = ARRAY[],
--     updated_at = NOW()
-- WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- MIGRATION COMPLETE
-- ========================================

-- This migration has successfully added all missing columns to user_progress table
-- The dashboard should now work with the following critical columns:
-- ✅ lessons_started (TEXT[])
-- ✅ weekly_study_time_minutes (INTEGER)
-- ✅ achievements_count (INTEGER)
-- ✅ daily_streak (INTEGER)
-- ✅ longest_streak (INTEGER)
-- ✅ current_level (INTEGER)
-- ✅ xp_to_next_level (INTEGER)
-- ✅ And 30+ additional columns for full functionality
