-- ========================================
-- SETUP USER PROGRESS TABLE FOR LESSON COMPLETION
-- ========================================
-- Run this in Supabase SQL Editor to set up the lesson completion system

-- Create user_progress table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_progress (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- XP & School System
    total_xp INTEGER DEFAULT 0,
    current_school TEXT DEFAULT 'ignition',
    school_progress JSONB DEFAULT '{"current": 0, "next": 2000, "percentage": 0}',
    
    -- Streak System
    daily_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_activity_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Learning Progress Arrays
    courses_enrolled TEXT[] DEFAULT '{}',
    courses_completed TEXT[] DEFAULT '{}',
    chapters_completed TEXT[] DEFAULT '{}',
    lessons_started TEXT[] DEFAULT '{}',
    lessons_completed TEXT[] DEFAULT '{}',
    lessons_in_progress JSONB DEFAULT '{}',
    quizzes_completed TEXT[] DEFAULT '{}',
    videos_watched TEXT[] DEFAULT '{}',
    
    -- Achievement & Gamification
    achievements_unlocked TEXT[] DEFAULT '{}',
    unlocked_features TEXT[] DEFAULT '{"habits", "courses", "stellar-map"}',
    
    -- Analytics Aggregates
    total_lessons_completed INTEGER DEFAULT 0,
    total_watch_time_minutes INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
DROP POLICY IF EXISTS "Users can view own progress" ON public.user_progress;
CREATE POLICY "Users can view own progress" ON public.user_progress
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own progress" ON public.user_progress;
CREATE POLICY "Users can update own progress" ON public.user_progress
    FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own progress" ON public.user_progress;
CREATE POLICY "Users can insert own progress" ON public.user_progress
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Grant permissions
GRANT ALL ON public.user_progress TO authenticated;
GRANT ALL ON public.user_progress TO service_role;
