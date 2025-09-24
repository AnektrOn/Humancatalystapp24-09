-- ========================================
-- COURSE STRUCTURE DATABASE SCHEMA
-- ========================================
-- This schema stores the course overview structure from the JSON data
-- Includes courses, chapters, lessons, and their relationships

-- ========================================
-- 1. SCHOOLS TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS public.schools (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    xp_required INTEGER DEFAULT 0,
    order_index INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- 2. COURSES TABLE (Enhanced)
-- ========================================

-- Add school_id column to existing courses table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'courses' AND column_name = 'school_id') THEN
        ALTER TABLE public.courses ADD COLUMN school_id UUID REFERENCES public.schools(id);
    END IF;
END $$;

-- Update courses table with additional fields from JSON
ALTER TABLE public.courses 
ADD COLUMN IF NOT EXISTS chapter_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS lesson_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_duration_hours DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS difficulty_level TEXT DEFAULT 'beginner',
ADD COLUMN IF NOT EXISTS prerequisites TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS learning_objectives TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

-- ========================================
-- 3. CHAPTERS TABLE (Enhanced)
-- ========================================

-- Add additional fields to chapters table
ALTER TABLE public.chapters 
ADD COLUMN IF NOT EXISTS lesson_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS chapter_duration_hours DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS learning_objectives TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS prerequisites TEXT[] DEFAULT '{}';

-- ========================================
-- 4. LESSONS TABLE (Enhanced)
-- ========================================

-- Add additional fields to lessons table
ALTER TABLE public.lessons 
ADD COLUMN IF NOT EXISTS lesson_type TEXT DEFAULT 'video', -- video, text, quiz, interactive
ADD COLUMN IF NOT EXISTS content_type TEXT DEFAULT 'lesson', -- lesson, quiz, assignment, resource
ADD COLUMN IF NOT EXISTS difficulty_level TEXT DEFAULT 'beginner',
ADD COLUMN IF NOT EXISTS prerequisites TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS learning_objectives TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS estimated_duration_minutes INTEGER DEFAULT 30;

-- ========================================
-- 5. CREATE INDEXES FOR PERFORMANCE
-- ========================================

-- Schools indexes
CREATE INDEX IF NOT EXISTS idx_schools_name ON public.schools(name);
CREATE INDEX IF NOT EXISTS idx_schools_order ON public.schools(order_index);
CREATE INDEX IF NOT EXISTS idx_schools_active ON public.schools(is_active);

-- Courses indexes
CREATE INDEX IF NOT EXISTS idx_courses_school_id ON public.courses(school_id);
CREATE INDEX IF NOT EXISTS idx_courses_published ON public.courses(is_published);
CREATE INDEX IF NOT EXISTS idx_courses_order ON public.courses(order_index);
CREATE INDEX IF NOT EXISTS idx_courses_difficulty ON public.courses(difficulty_level);

-- Chapters indexes
CREATE INDEX IF NOT EXISTS idx_chapters_course_id ON public.chapters(course_id);
CREATE INDEX IF NOT EXISTS idx_chapters_order ON public.chapters(order_index);

-- Lessons indexes
CREATE INDEX IF NOT EXISTS idx_lessons_chapter_id ON public.lessons(chapter_id);
CREATE INDEX IF NOT EXISTS idx_lessons_course_id ON public.lessons(course_id);
CREATE INDEX IF NOT EXISTS idx_lessons_order ON public.lessons(order_index);
CREATE INDEX IF NOT EXISTS idx_lessons_type ON public.lessons(lesson_type);

-- ========================================
-- 6. CREATE FUNCTIONS FOR DATA MANAGEMENT
-- ========================================

-- Function to update course counts when chapters/lessons change
CREATE OR REPLACE FUNCTION update_course_counts()
RETURNS TRIGGER AS $$
BEGIN
    -- Update chapter count
    UPDATE public.courses 
    SET chapter_count = (
        SELECT COUNT(*) 
        FROM public.chapters 
        WHERE course_id = COALESCE(NEW.course_id, OLD.course_id)
    )
    WHERE id = COALESCE(NEW.course_id, OLD.course_id);
    
    -- Update lesson count
    UPDATE public.courses 
    SET lesson_count = (
        SELECT COUNT(*) 
        FROM public.lessons 
        WHERE course_id = COALESCE(NEW.course_id, OLD.course_id)
    )
    WHERE id = COALESCE(NEW.course_id, OLD.course_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Function to update chapter counts when lessons change
CREATE OR REPLACE FUNCTION update_chapter_counts()
RETURNS TRIGGER AS $$
BEGIN
    -- Update lesson count
    UPDATE public.chapters 
    SET lesson_count = (
        SELECT COUNT(*) 
        FROM public.lessons 
        WHERE chapter_id = COALESCE(NEW.chapter_id, OLD.chapter_id)
    )
    WHERE id = COALESCE(NEW.chapter_id, OLD.chapter_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- 7. CREATE TRIGGERS
-- ========================================

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS trigger_update_course_counts ON public.chapters;
DROP TRIGGER IF EXISTS trigger_update_course_counts_lessons ON public.lessons;
DROP TRIGGER IF EXISTS trigger_update_chapter_counts ON public.lessons;

-- Create triggers for automatic count updates
CREATE TRIGGER trigger_update_course_counts
    AFTER INSERT OR UPDATE OR DELETE ON public.chapters
    FOR EACH ROW
    EXECUTE FUNCTION update_course_counts();

CREATE TRIGGER trigger_update_course_counts_lessons
    AFTER INSERT OR UPDATE OR DELETE ON public.lessons
    FOR EACH ROW
    EXECUTE FUNCTION update_course_counts();

CREATE TRIGGER trigger_update_chapter_counts
    AFTER INSERT OR UPDATE OR DELETE ON public.lessons
    FOR EACH ROW
    EXECUTE FUNCTION update_chapter_counts();

-- ========================================
-- 8. INSERT SAMPLE DATA FROM JSON
-- ========================================

-- Insert the school from the JSON
INSERT INTO public.schools (name, description, xp_required, order_index) 
VALUES (
    'School of Foundational Knowledge',
    'Begin your journey with foundational knowledge and core principles',
    0,
    1
) ON CONFLICT (name) DO NOTHING;

-- Get the school ID
DO $$
DECLARE
    school_uuid UUID;
BEGIN
    SELECT id INTO school_uuid FROM public.schools WHERE name = 'School of Foundational Knowledge';
    
    -- Insert the course from the JSON
    INSERT INTO public.courses (
        title,
        description,
        school_id,
        difficulty,
        duration_hours,
        xp_reward,
        is_published,
        order_index,
        chapter_count,
        lesson_count,
        tags
    ) VALUES (
        'A Practical Guide to Psychic Healing Modalities',
        'Learn the principles and techniques of psychic healing including pranic healing, thought-force healing, and spiritual healing methods.',
        school_uuid,
        'beginner',
        6.0,
        500,
        true,
        1,
        3,
        12,
        ARRAY['healing', 'psychic', 'energy', 'prana', 'spiritual']
    ) ON CONFLICT (title) DO NOTHING;
END $$;

-- ========================================
-- 9. CREATE VIEW FOR COURSE OVERVIEW
-- ========================================

CREATE OR REPLACE VIEW course_overview AS
SELECT 
    c.id as course_id,
    c.title as course_title,
    s.name as school_name,
    c.chapter_count,
    c.lesson_count,
    c.duration_hours,
    c.xp_reward,
    c.difficulty,
    c.is_published,
    c.order_index,
    c.created_at,
    c.updated_at
FROM public.courses c
LEFT JOIN public.schools s ON c.school_id = s.id
WHERE c.is_published = true
ORDER BY s.order_index, c.order_index;

-- ========================================
-- 10. CREATE FUNCTION TO GET COURSE STRUCTURE
-- ========================================

CREATE OR REPLACE FUNCTION get_course_structure(course_uuid UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'course_id', c.id,
        'course_title', c.title,
        'school_name', s.name,
        'chapter_count', c.chapter_count,
        'lesson_count', c.lesson_count,
        'duration_hours', c.duration_hours,
        'xp_reward', c.xp_reward,
        'difficulty', c.difficulty,
        'chapters', COALESCE(
            (SELECT json_agg(
                json_build_object(
                    'chapter_id', ch.id,
                    'chapter_title', ch.title,
                    'lesson_count', ch.lesson_count,
                    'lessons', COALESCE(
                        (SELECT json_agg(
                            json_build_object(
                                'lesson_id', l.id,
                                'lesson_title', l.title,
                                'lesson_type', l.lesson_type,
                                'duration_minutes', l.estimated_duration_minutes,
                                'xp_reward', l.xp_reward
                            )
                        ) FROM public.lessons l WHERE l.chapter_id = ch.id ORDER BY l.order_index),
                        '[]'::json
                    )
                )
            ) FROM public.chapters ch WHERE ch.course_id = c.id ORDER BY ch.order_index),
            '[]'::json
        )
    ) INTO result
    FROM public.courses c
    LEFT JOIN public.schools s ON c.school_id = s.id
    WHERE c.id = course_uuid;
    
    RETURN result;
END;
$$;

-- ========================================
-- 11. GRANT PERMISSIONS
-- ========================================

GRANT SELECT ON public.schools TO authenticated;
GRANT SELECT ON public.courses TO authenticated;
GRANT SELECT ON public.chapters TO authenticated;
GRANT SELECT ON public.lessons TO authenticated;
GRANT SELECT ON course_overview TO authenticated;
GRANT EXECUTE ON FUNCTION get_course_structure(UUID) TO authenticated;

-- ========================================
-- 12. VERIFICATION QUERIES
-- ========================================

-- Check if tables were created/updated correctly
SELECT 
    'schools' as table_name,
    COUNT(*) as record_count
FROM public.schools
UNION ALL
SELECT 
    'courses' as table_name,
    COUNT(*) as record_count
FROM public.courses
UNION ALL
SELECT 
    'chapters' as table_name,
    COUNT(*) as record_count
FROM public.chapters
UNION ALL
SELECT 
    'lessons' as table_name,
    COUNT(*) as record_count
FROM public.lessons;

-- Show the course overview
SELECT * FROM course_overview;
