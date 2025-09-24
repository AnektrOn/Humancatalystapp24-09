-- ========================================
-- REDEFINED USER_PROGRESS TABLE
-- ========================================
-- This table addresses all dashboard requirements:
-- - Lessons started vs completed
-- - Study time this week
-- - XP to next level
-- - Total XP
-- - Day streaks
-- - Achievement count
-- - Course/Chapter/Lesson hierarchy

-- Drop existing table and recreate
DROP TABLE IF EXISTS public.user_progress CASCADE;

CREATE TABLE public.user_progress (
    -- Primary Key
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- XP & Level System
    total_xp INTEGER DEFAULT 0,
    current_level INTEGER DEFAULT 1,
    xp_to_next_level INTEGER DEFAULT 2000,
    level_progress_percentage DECIMAL(5,2) DEFAULT 0.0,
    
    -- School System
    current_school TEXT DEFAULT 'ignition', -- ignition, insight, transformation, godhood
    school_level INTEGER DEFAULT 1,
    school_xp_required INTEGER DEFAULT 2000,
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
    lessons_in_progress JSONB DEFAULT '{}', -- Track progress within lessons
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
-- COMPUTED COLUMNS FOR DASHBOARD
-- ========================================

-- Add computed columns for quick dashboard access
ALTER TABLE public.user_progress 
ADD COLUMN total_lessons_started INTEGER GENERATED ALWAYS AS (array_length(lessons_started, 1)) STORED,
ADD COLUMN total_lessons_completed INTEGER GENERATED ALWAYS AS (array_length(lessons_completed, 1)) STORED,
ADD COLUMN total_achievements INTEGER GENERATED ALWAYS AS (array_length(achievements_unlocked, 1)) STORED,
ADD COLUMN total_courses_enrolled INTEGER GENERATED ALWAYS AS (array_length(courses_enrolled, 1)) STORED,
ADD COLUMN total_courses_completed INTEGER GENERATED ALWAYS AS (array_length(courses_completed, 1)) STORED;

-- ========================================
-- INDEXES FOR PERFORMANCE
-- ========================================

CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON public.user_progress USING btree (user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_last_activity ON public.user_progress USING btree (last_activity_date);
CREATE INDEX IF NOT EXISTS idx_user_progress_total_xp ON public.user_progress USING btree (total_xp);
CREATE INDEX IF NOT EXISTS idx_user_progress_daily_streak ON public.user_progress USING btree (daily_streak);
CREATE INDEX IF NOT EXISTS idx_user_progress_xp_streak ON public.user_progress USING btree (user_id, total_xp, daily_streak);
CREATE INDEX IF NOT EXISTS idx_user_progress_weekly_reset ON public.user_progress USING btree (weekly_reset_date);
CREATE INDEX IF NOT EXISTS idx_user_progress_school ON public.user_progress USING btree (current_school);

-- ========================================
-- TRIGGERS FOR AUTOMATION
-- ========================================

-- Trigger to update computed fields
CREATE OR REPLACE FUNCTION update_user_progress_computed_fields()
RETURNS TRIGGER AS $$
BEGIN
    -- Update achievement count
    NEW.achievements_count = array_length(NEW.achievements_unlocked, 1);
    
    -- Update timestamp
    NEW.updated_at = NOW();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_user_progress_computed
    BEFORE INSERT OR UPDATE ON public.user_progress
    FOR EACH ROW
    EXECUTE FUNCTION update_user_progress_computed_fields();

-- Trigger to update XP to next level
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

CREATE TRIGGER trigger_update_xp_to_next_level
    BEFORE INSERT OR UPDATE OF total_xp, current_level ON public.user_progress
    FOR EACH ROW
    EXECUTE FUNCTION update_xp_to_next_level();

-- ========================================
-- WEEKLY RESET FUNCTION
-- ========================================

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
-- SAMPLE DATA FOR TESTING
-- ========================================

-- Insert sample user progress (replace with actual user_id)
INSERT INTO public.user_progress (
    user_id,
    total_xp,
    current_level,
    daily_streak,
    lessons_started,
    lessons_completed,
    weekly_study_time_minutes,
    achievements_count,
    achievements_unlocked
) VALUES (
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126', -- Replace with actual user_id
    50000,
    50,
    0,
    ARRAY['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4'],
    ARRAY['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4', 'lesson-5'],
    0,
    0,
    ARRAY[]
) ON CONFLICT (user_id) DO UPDATE SET
    total_xp = EXCLUDED.total_xp,
    current_level = EXCLUDED.current_level,
    daily_streak = EXCLUDED.daily_streak,
    lessons_started = EXCLUDED.lessons_started,
    lessons_completed = EXCLUDED.lessons_completed,
    weekly_study_time_minutes = EXCLUDED.weekly_study_time_minutes,
    achievements_count = EXCLUDED.achievements_count,
    achievements_unlocked = EXCLUDED.achievements_unlocked,
    updated_at = NOW();

-- ========================================
-- DASHBOARD QUERY EXAMPLE
-- ========================================

-- Query to get all dashboard metrics for a user
SELECT 
    up.total_xp,
    up.xp_to_next_level,
    up.daily_streak,
    up.achievements_count,
    up.total_lessons_started,
    up.total_lessons_completed,
    up.weekly_study_time_minutes,
    up.current_school,
    up.school_progress
FROM public.user_progress up
WHERE up.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'; -- Replace with actual user_id
