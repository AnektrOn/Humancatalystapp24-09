-- ========================================
-- FIX LESSON COMPLETION SYSTEM
-- ========================================
-- This script ensures the lesson completion system works properly
-- by updating the user_progress table with completed lessons

-- First, let's check what tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('user_progress', 'user_lesson_progress', 'user_course_progress');

-- Check the structure of user_progress table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'user_progress' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Check if user_progress table has lessons_completed field
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'user_progress' 
AND table_schema = 'public'
AND column_name = 'lessons_completed';

-- If user_progress table doesn't exist or doesn't have lessons_completed, create/update it
DO $$
BEGIN
    -- Check if user_progress table exists
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_progress' AND table_schema = 'public') THEN
        -- Create user_progress table
        CREATE TABLE public.user_progress (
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
        
        -- Create RLS policies
        ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
        
        CREATE POLICY "Users can view own progress" ON public.user_progress
            FOR SELECT USING (auth.uid() = user_id);
            
        CREATE POLICY "Users can update own progress" ON public.user_progress
            FOR UPDATE USING (auth.uid() = user_id);
            
        CREATE POLICY "Users can insert own progress" ON public.user_progress
            FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
    
    -- Check if lessons_completed column exists, if not add it
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'user_progress' AND column_name = 'lessons_completed' AND table_schema = 'public') THEN
        ALTER TABLE public.user_progress ADD COLUMN lessons_completed TEXT[] DEFAULT '{}';
    END IF;
    
    -- Check if total_lessons_completed column exists, if not add it
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'user_progress' AND column_name = 'total_lessons_completed' AND table_schema = 'public') THEN
        ALTER TABLE public.user_progress ADD COLUMN total_lessons_completed INTEGER DEFAULT 0;
    END IF;
END $$;

-- Create a function to mark lesson as completed
CREATE OR REPLACE FUNCTION mark_lesson_completed(
    p_user_id UUID,
    p_lesson_id TEXT,
    p_course_id INTEGER,
    p_chapter_number INTEGER,
    p_lesson_number INTEGER,
    p_xp_earned INTEGER DEFAULT 50
) RETURNS BOOLEAN AS $$
DECLARE
    current_lessons TEXT[];
    current_xp INTEGER;
    current_total_lessons INTEGER;
BEGIN
    -- Get current user progress or create if doesn't exist
    INSERT INTO public.user_progress (user_id, total_xp, lessons_completed, total_lessons_completed)
    VALUES (p_user_id, 0, '{}', 0)
    ON CONFLICT (user_id) DO NOTHING;
    
    -- Get current lessons completed and XP
    SELECT lessons_completed, total_xp, total_lessons_completed
    INTO current_lessons, current_xp, current_total_lessons
    FROM public.user_progress
    WHERE user_id = p_user_id;
    
    -- Check if lesson is already completed
    IF p_lesson_id = ANY(current_lessons) THEN
        RETURN FALSE; -- Already completed
    END IF;
    
    -- Add lesson to completed list
    current_lessons := current_lessons || p_lesson_id;
    
    -- Update user progress
    UPDATE public.user_progress
    SET 
        lessons_completed = current_lessons,
        total_xp = current_xp + p_xp_earned,
        total_lessons_completed = current_total_lessons + 1,
        last_activity_date = NOW(),
        updated_at = NOW()
    WHERE user_id = p_user_id;
    
    RETURN TRUE; -- Successfully completed
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to check if lesson is completed
CREATE OR REPLACE FUNCTION is_lesson_completed(
    p_user_id UUID,
    p_lesson_id TEXT
) RETURNS BOOLEAN AS $$
DECLARE
    lesson_exists BOOLEAN;
BEGIN
    -- Check if lesson is in completed list
    SELECT p_lesson_id = ANY(lessons_completed)
    INTO lesson_exists
    FROM public.user_progress
    WHERE user_id = p_user_id;
    
    RETURN COALESCE(lesson_exists, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION mark_lesson_completed(UUID, TEXT, INTEGER, INTEGER, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION is_lesson_completed(UUID, TEXT) TO authenticated;
