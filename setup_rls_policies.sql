-- Setup Row Level Security Policies for Course Tables
-- This allows proper access to course data while maintaining security

-- =====================================================
-- 1. COURSES_METADATA TABLE POLICIES
-- =====================================================

-- Enable RLS on courses_metadata
ALTER TABLE courses_metadata ENABLE ROW LEVEL SECURITY;

-- Policy: Allow all authenticated users to read published courses
CREATE POLICY "Allow authenticated users to read published courses"
ON courses_metadata FOR SELECT
TO authenticated
USING (status = 'published');

-- Policy: Allow service role to manage all course metadata
CREATE POLICY "Allow service role full access to course metadata"
ON courses_metadata FOR ALL
TO service_role
USING (true);

-- Policy: Allow authenticated users to read all courses (for development)
CREATE POLICY "Allow authenticated users to read all courses"
ON courses_metadata FOR SELECT
TO authenticated
USING (true);

-- =====================================================
-- 2. COURSE_STRUCTURE TABLE POLICIES
-- =====================================================

-- Enable RLS on course_structure
ALTER TABLE course_structure ENABLE ROW LEVEL SECURITY;

-- Policy: Allow authenticated users to read course structure
CREATE POLICY "Allow authenticated users to read course structure"
ON course_structure FOR SELECT
TO authenticated
USING (true);

-- Policy: Allow service role to manage course structure
CREATE POLICY "Allow service role full access to course structure"
ON course_structure FOR ALL
TO service_role
USING (true);

-- =====================================================
-- 3. COURSE_CONTENT TABLE POLICIES
-- =====================================================

-- Enable RLS on course_content
ALTER TABLE course_content ENABLE ROW LEVEL SECURITY;

-- Policy: Allow authenticated users to read course content
CREATE POLICY "Allow authenticated users to read course content"
ON course_content FOR SELECT
TO authenticated
USING (true);

-- Policy: Allow service role to manage course content
CREATE POLICY "Allow service role full access to course content"
ON course_content FOR ALL
TO service_role
USING (true);

-- =====================================================
-- 4. USER PROGRESS TABLES POLICIES
-- =====================================================

-- Enable RLS on user_lesson_progress (if it exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_lesson_progress') THEN
        ALTER TABLE user_lesson_progress ENABLE ROW LEVEL SECURITY;
        
        -- Policy: Users can only access their own progress
        CREATE POLICY "Users can access their own lesson progress"
        ON user_lesson_progress FOR ALL
        TO authenticated
        USING (auth.uid() = user_id);
    END IF;
END $$;

-- Enable RLS on user_chapter_progress (if it exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_chapter_progress') THEN
        ALTER TABLE user_chapter_progress ENABLE ROW LEVEL SECURITY;
        
        -- Policy: Users can only access their own progress
        CREATE POLICY "Users can access their own chapter progress"
        ON user_chapter_progress FOR ALL
        TO authenticated
        USING (auth.uid() = user_id);
    END IF;
END $$;

-- Enable RLS on user_course_progress (if it exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_course_progress') THEN
        ALTER TABLE user_course_progress ENABLE ROW LEVEL SECURITY;
        
        -- Policy: Users can only access their own progress
        CREATE POLICY "Users can access their own course progress"
        ON user_course_progress FOR ALL
        TO authenticated
        USING (auth.uid() = user_id);
    END IF;
END $$;

-- =====================================================
-- 5. TEMPORARY: Allow inserts for setup (remove in production)
-- =====================================================

-- Temporary policy to allow inserts during setup
CREATE POLICY "Temporary: Allow inserts for course setup"
ON courses_metadata FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Temporary: Allow inserts for structure setup"
ON course_structure FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Temporary: Allow inserts for content setup"
ON course_content FOR INSERT
TO authenticated
WITH CHECK (true);

-- Note: Remove these temporary policies after initial setup:
-- DROP POLICY "Temporary: Allow inserts for course setup" ON courses_metadata;
-- DROP POLICY "Temporary: Allow inserts for structure setup" ON course_structure;
-- DROP POLICY "Temporary: Allow inserts for content setup" ON course_content;
