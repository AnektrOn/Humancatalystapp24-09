-- ========================================
-- COURSE STRUCTURE DATABASE SCHEMA
-- ========================================

-- 1. SCHOOLS TABLE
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

-- 2. ENHANCE COURSES TABLE
ALTER TABLE public.courses 
ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES public.schools(id),
ADD COLUMN IF NOT EXISTS chapter_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS lesson_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_duration_hours DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS difficulty_level TEXT DEFAULT 'beginner',
ADD COLUMN IF NOT EXISTS prerequisites TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS learning_objectives TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

-- 3. ENHANCE CHAPTERS TABLE
ALTER TABLE public.chapters 
ADD COLUMN IF NOT EXISTS lesson_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS chapter_duration_hours DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS learning_objectives TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS prerequisites TEXT[] DEFAULT '{}';

-- 4. ENHANCE LESSONS TABLE
ALTER TABLE public.lessons 
ADD COLUMN IF NOT EXISTS lesson_type TEXT DEFAULT 'video',
ADD COLUMN IF NOT EXISTS content_type TEXT DEFAULT 'lesson',
ADD COLUMN IF NOT EXISTS difficulty_level TEXT DEFAULT 'beginner',
ADD COLUMN IF NOT EXISTS prerequisites TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS learning_objectives TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS estimated_duration_minutes INTEGER DEFAULT 30;

-- 5. INSERT SAMPLE DATA
INSERT INTO public.schools (name, description, xp_required, order_index) 
VALUES (
    'School of Foundational Knowledge',
    'Begin your journey with foundational knowledge and core principles',
    0,
    1
) ON CONFLICT (name) DO NOTHING;

-- 6. CREATE INDEXES
CREATE INDEX IF NOT EXISTS idx_courses_school_id ON public.courses(school_id);
CREATE INDEX IF NOT EXISTS idx_chapters_course_id ON public.chapters(course_id);
CREATE INDEX IF NOT EXISTS idx_lessons_chapter_id ON public.lessons(chapter_id);

-- 7. GRANT PERMISSIONS
GRANT SELECT ON public.schools TO authenticated;
GRANT SELECT ON public.courses TO authenticated;
GRANT SELECT ON public.chapters TO authenticated;
GRANT SELECT ON public.lessons TO authenticated;
