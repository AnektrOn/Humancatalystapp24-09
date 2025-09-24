-- Fix Lesson-Chapter Relationship Issues
-- This script addresses common problems with lesson-chapter associations
-- Works with course_content and course_content_new tables

-- ========================================
-- STEP 1: BACKUP CURRENT DATA
-- ========================================

-- Create backup tables before making changes
CREATE TABLE IF NOT EXISTS course_content_backup AS 
SELECT * FROM course_content;

CREATE TABLE IF NOT EXISTS course_content_new_backup AS 
SELECT * FROM course_content_new;

CREATE TABLE IF NOT EXISTS chapters_backup AS 
SELECT * FROM chapters;

-- ========================================
-- STEP 2: IDENTIFY AND FIX ORPHANED LESSONS
-- ========================================

-- Show current issues
SELECT 'BEFORE FIX - Current Issues:' as status;

-- Check which tables exist and have data
SELECT 'Table Status Check:' as step;
SELECT 
    'course_content' as table_name,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'course_content') 
        THEN 'EXISTS' 
        ELSE 'DOES NOT EXIST' 
    END as status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'course_content') 
        THEN (SELECT COUNT(*) FROM course_content)::TEXT
        ELSE 'N/A' 
    END as record_count

UNION ALL

SELECT 
    'course_content_new' as table_name,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'course_content_new') 
        THEN 'EXISTS' 
        ELSE 'DOES NOT EXIST' 
    END as status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'course_content_new') 
        THEN (SELECT COUNT(*) FROM course_content_new)::TEXT
        ELSE 'N/A' 
    END as record_count;

-- Issues with course_content_new (new structure)
SELECT 'Issues with course_content_new (new structure):' as step;
SELECT 
    'Lessons with NULL chapter_id' as issue_type,
    COUNT(*) as count
FROM course_content_new 
WHERE chapter_id IS NULL

UNION ALL

SELECT 
    'Lessons with invalid chapter_id' as issue_type,
    COUNT(*) as count
FROM course_content_new cc
LEFT JOIN chapters c ON cc.chapter_id = c.chapter_id
WHERE cc.chapter_id IS NOT NULL AND c.chapter_id IS NULL

UNION ALL

SELECT 
    'Chapters without lessons' as issue_type,
    COUNT(*) as count
FROM chapters c
LEFT JOIN course_content_new cc ON c.chapter_id = cc.chapter_id
WHERE cc.chapter_id IS NULL;

-- ========================================
-- STEP 3: FIX ORPHANED LESSONS
-- ========================================

-- Fix orphaned lessons in course_content_new (new structure)
-- Option A: Assign orphaned lessons to the first chapter of their course
UPDATE course_content_new 
SET chapter_id = (
    SELECT c.chapter_id 
    FROM chapters c 
    WHERE c.course_id = course_content_new.course_id 
    ORDER BY c.chapter_number ASC 
    LIMIT 1
)
WHERE chapter_id IS NULL 
  AND course_id IS NOT NULL;

-- Option B: For lessons with invalid chapter_id, try to find a valid chapter
UPDATE course_content_new 
SET chapter_id = (
    SELECT c.chapter_id 
    FROM chapters c 
    WHERE c.course_id = course_content_new.course_id 
    ORDER BY c.chapter_number ASC 
    LIMIT 1
)
WHERE chapter_id IS NOT NULL 
  AND chapter_id NOT IN (SELECT chapter_id FROM chapters)
  AND course_id IS NOT NULL;

-- Fix issues in course_content (old structure) if it exists
-- Ensure chapter_number and attached_to_chapter are consistent
UPDATE course_content 
SET attached_to_chapter = chapter_number
WHERE chapter_number IS NOT NULL 
  AND attached_to_chapter IS NULL;

UPDATE course_content 
SET chapter_number = attached_to_chapter
WHERE attached_to_chapter IS NOT NULL 
  AND chapter_number IS NULL;

-- ========================================
-- STEP 4: VERIFY FIXES
-- ========================================

SELECT 'AFTER FIX - Remaining Issues:' as status;

-- Check if issues are resolved in course_content_new
SELECT 
    'Lessons with NULL chapter_id' as issue_type,
    COUNT(*) as count
FROM course_content_new 
WHERE chapter_id IS NULL

UNION ALL

SELECT 
    'Lessons with invalid chapter_id' as issue_type,
    COUNT(*) as count
FROM course_content_new cc
LEFT JOIN chapters c ON cc.chapter_id = c.chapter_id
WHERE cc.chapter_id IS NOT NULL AND c.chapter_id IS NULL

UNION ALL

SELECT 
    'Chapters without lessons' as issue_type,
    COUNT(*) as count
FROM chapters c
LEFT JOIN course_content_new cc ON c.chapter_id = cc.chapter_id
WHERE cc.chapter_id IS NULL;

-- ========================================
-- STEP 5: SHOW CURRENT LESSON-CHAPTER STRUCTURE
-- ========================================

SELECT 'CURRENT LESSON-CHAPTER STRUCTURE:' as status;

-- Detailed view of all lesson-chapter relationships (course_content_new)
SELECT 
    c.chapter_id,
    c.chapter_title,
    c.course_id,
    c.chapter_number as chapter_order,
    COUNT(cc.id) as lesson_count,
    STRING_AGG(
        CONCAT(cc.lesson_number, ': ', cc.lesson_title), 
        ' | ' 
        ORDER BY cc.lesson_number
    ) as lesson_titles
FROM chapters c
LEFT JOIN course_content_new cc ON c.chapter_id = cc.chapter_id
GROUP BY c.chapter_id, c.chapter_title, c.course_id, c.chapter_number
ORDER BY c.course_id, c.chapter_number;

-- ========================================
-- STEP 6: MANUAL REVIEW QUERIES
-- ========================================

-- Show lessons that might be in wrong chapters based on title analysis
SELECT 
    cc.lesson_id,
    cc.lesson_title,
    cc.chapter_id,
    c.chapter_title as current_chapter_title,
    cc.course_id,
    'Review needed - title mismatch' as note
FROM course_content_new cc
JOIN chapters c ON cc.chapter_id = c.chapter_id
WHERE cc.lesson_title NOT LIKE '%' || c.chapter_title || '%'
  AND cc.lesson_title NOT LIKE '%Chapter%'
  AND cc.lesson_title NOT LIKE '%Lesson%'
  AND cc.lesson_title NOT LIKE '%Introduction%'
  AND cc.lesson_title NOT LIKE '%Overview%'
ORDER BY cc.course_id, c.chapter_number, cc.lesson_number;

-- ========================================
-- STEP 7: UTILITY FUNCTIONS FOR MANUAL FIXES
-- ========================================

-- Function to move a lesson to a different chapter (for course_content_new)
CREATE OR REPLACE FUNCTION move_lesson_to_chapter_new(
    p_lesson_id VARCHAR(50),
    p_new_chapter_id VARCHAR(50)
) RETURNS BOOLEAN AS $$
DECLARE
    lesson_exists BOOLEAN;
    chapter_exists BOOLEAN;
    same_course BOOLEAN;
BEGIN
    -- Check if lesson exists
    SELECT EXISTS(SELECT 1 FROM course_content_new WHERE lesson_id = p_lesson_id) INTO lesson_exists;
    IF NOT lesson_exists THEN
        RAISE EXCEPTION 'Lesson % does not exist', p_lesson_id;
    END IF;
    
    -- Check if chapter exists
    SELECT EXISTS(SELECT 1 FROM chapters WHERE chapter_id = p_new_chapter_id) INTO chapter_exists;
    IF NOT chapter_exists THEN
        RAISE EXCEPTION 'Chapter % does not exist', p_new_chapter_id;
    END IF;
    
    -- Check if lesson and chapter are in the same course
    SELECT EXISTS(
        SELECT 1 
        FROM course_content_new cc 
        JOIN chapters c ON cc.course_id = c.course_id 
        WHERE cc.lesson_id = p_lesson_id AND c.chapter_id = p_new_chapter_id
    ) INTO same_course;
    
    IF NOT same_course THEN
        RAISE EXCEPTION 'Lesson and chapter must be in the same course';
    END IF;
    
    -- Move the lesson
    UPDATE course_content_new 
    SET chapter_id = p_new_chapter_id,
        updated_at = NOW()
    WHERE lesson_id = p_lesson_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Example usage:
-- SELECT move_lesson_to_chapter_new('1-1-1', '1-2');

-- ========================================
-- STEP 8: CLEANUP AND FINAL VERIFICATION
-- ========================================

-- Update lesson counts in chapters (if the column exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'chapters' AND column_name = 'lesson_count') THEN
        UPDATE chapters 
        SET lesson_count = (
            SELECT COUNT(*) 
            FROM course_content_new 
            WHERE chapter_id = chapters.chapter_id
        );
    END IF;
END $$;

-- Final verification query
SELECT 
    'FINAL VERIFICATION' as status,
    COUNT(DISTINCT c.chapter_id) as total_chapters,
    COUNT(DISTINCT cc.id) as total_lessons,
    COUNT(CASE WHEN cc.chapter_id IS NULL THEN 1 END) as orphaned_lessons,
    COUNT(CASE WHEN cc.chapter_id IS NOT NULL AND c.chapter_id IS NULL THEN 1 END) as invalid_references
FROM chapters c
FULL OUTER JOIN course_content_new cc ON c.chapter_id = cc.chapter_id;
