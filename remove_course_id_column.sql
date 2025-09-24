-- Remove course_id column from course_content table
-- This script safely removes the course_id column since we're using chapter_id for the flow

-- ========================================
-- STEP 1: BACKUP CURRENT DATA
-- ========================================

-- Create a backup of the current course_content table
CREATE TABLE IF NOT EXISTS course_content_backup_before_course_id_removal AS 
SELECT * FROM course_content;

-- ========================================
-- STEP 2: CHECK CURRENT STATE
-- ========================================

-- Show current course_content structure
SELECT 'Current course_content structure:' as step;
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'course_content' 
ORDER BY ordinal_position;

-- Show sample data before removal
SELECT 'Sample data before course_id removal:' as step;
SELECT 
    course_id,
    chapter_id,
    attached_to_chapter,
    lesson_id,
    lesson_title
FROM course_content 
LIMIT 5;

-- ========================================
-- STEP 3: REMOVE COURSE_ID COLUMN
-- ========================================

-- Remove the course_id column
ALTER TABLE course_content DROP COLUMN IF EXISTS course_id;

-- ========================================
-- STEP 4: VERIFY REMOVAL
-- ========================================

-- Show updated course_content structure
SELECT 'Updated course_content structure:' as step;
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'course_content' 
ORDER BY ordinal_position;

-- Show sample data after removal
SELECT 'Sample data after course_id removal:' as step;
SELECT 
    chapter_id,
    attached_to_chapter,
    lesson_id,
    lesson_title
FROM course_content 
LIMIT 5;

-- ========================================
-- STEP 5: SUMMARY
-- ========================================

SELECT 'Summary - course_id column removal:' as step;
SELECT 
    'course_id column removed successfully' as status,
    'course_content now uses chapter_id for flow' as note;
