-- Remove Course ID Foreign Key and Validate Chapter-Based Flow
-- This script removes the course_id foreign key constraint and validates the chapter-based flow

-- ========================================
-- STEP 1: REMOVE COURSE_ID FOREIGN KEY CONSTRAINT
-- ========================================

-- First, let's see what foreign key constraints exist
SELECT 'Current foreign key constraints on course_content:' as step;
SELECT 
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
    AND tc.table_name = 'course_content';

-- Remove the foreign key constraint if it exists
DO $$
BEGIN
    -- Try to drop the constraint if it exists
    BEGIN
        ALTER TABLE course_content DROP CONSTRAINT IF EXISTS course_content_course_id_fkey;
        RAISE NOTICE 'SUCCESS: Removed course_content_course_id_fkey constraint';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE 'INFO: No course_content_course_id_fkey constraint found or already removed';
    END;
END $$;

-- ========================================
-- STEP 2: VALIDATE CHAPTER_ID POPULATION
-- ========================================

-- Check course_structure chapter_id_X columns
SELECT 'course_structure chapter_id_X population:' as step;
SELECT 
    course_id,
    chapter_id_1,
    chapter_id_2,
    chapter_id_3,
    chapter_id_4,
    chapter_id_5,
    chapter_title_1,
    chapter_title_2,
    chapter_title_3,
    chapter_title_4,
    chapter_title_5
FROM course_structure
ORDER BY course_id;

-- Check course_description chapter_id_X columns
SELECT 'course_description chapter_id_X population:' as step;
SELECT 
    course_id,
    chapter_id_1,
    chapter_id_2,
    chapter_id_3,
    chapter_id_4,
    chapter_id_5,
    chapter_title_1,
    chapter_title_2,
    chapter_title_3,
    chapter_title_4,
    chapter_title_5
FROM course_description
ORDER BY course_id;

-- ========================================
-- STEP 3: CREATE IDEAL USER FLOW QUERIES
-- ========================================

-- Query 1: Get all courses (for course selection)
SELECT 'Query 1: Get all courses for selection:' as step;
SELECT 
    cm.course_id,
    cm.course_title,
    cm.course_description,
    COUNT(DISTINCT cs.course_id) as has_structure
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
GROUP BY cm.course_id, cm.course_title, cm.course_description
ORDER BY cm.course_id;

-- Query 2: Get chapters for a specific course (for chapter selection)
-- Replace :course_id with actual course_id when using
SELECT 'Query 2: Get chapters for a course (template):' as step;
SELECT 
    cs.course_id,
    cm.course_title,
    cs.chapter_id_1 as chapter_id,
    cs.chapter_title_1 as chapter_title,
    1 as chapter_order
FROM course_structure cs
JOIN courses_metadata cm ON cs.course_id = cm.course_id
WHERE cs.course_id = 1  -- Replace with actual course_id
    AND cs.chapter_id_1 IS NOT NULL

UNION ALL

SELECT 
    cs.course_id,
    cm.course_title,
    cs.chapter_id_2 as chapter_id,
    cs.chapter_title_2 as chapter_title,
    2 as chapter_order
FROM course_structure cs
JOIN courses_metadata cm ON cs.course_id = cm.course_id
WHERE cs.course_id = 1  -- Replace with actual course_id
    AND cs.chapter_id_2 IS NOT NULL

UNION ALL

SELECT 
    cs.course_id,
    cm.course_title,
    cs.chapter_id_3 as chapter_id,
    cs.chapter_title_3 as chapter_title,
    3 as chapter_order
FROM course_structure cs
JOIN courses_metadata cm ON cs.course_id = cm.course_id
WHERE cs.course_id = 1  -- Replace with actual course_id
    AND cs.chapter_id_3 IS NOT NULL

UNION ALL

SELECT 
    cs.course_id,
    cm.course_title,
    cs.chapter_id_4 as chapter_id,
    cs.chapter_title_4 as chapter_title,
    4 as chapter_order
FROM course_structure cs
JOIN courses_metadata cm ON cs.course_id = cm.course_id
WHERE cs.course_id = 1  -- Replace with actual course_id
    AND cs.chapter_id_4 IS NOT NULL

UNION ALL

SELECT 
    cs.course_id,
    cm.course_title,
    cs.chapter_id_5 as chapter_id,
    cs.chapter_title_5 as chapter_title,
    5 as chapter_order
FROM course_structure cs
JOIN courses_metadata cm ON cs.course_id = cm.course_id
WHERE cs.course_id = 1  -- Replace with actual course_id
    AND cs.chapter_id_5 IS NOT NULL

ORDER BY chapter_order;

-- Query 3: Get lessons for a specific chapter (for lesson display)
-- Replace :chapter_id with actual chapter_id when using
SELECT 'Query 3: Get lessons for a chapter (template):' as step;
SELECT 
    cc.lesson_id,
    cc.lesson_title,
    cc.lesson_content,
    cc.attached_to_chapter,
    cc.chapter_id,
    cs.course_id,
    cm.course_title
FROM course_content cc
JOIN course_structure cs ON (
    cc.chapter_id = cs.chapter_id_1 OR 
    cc.chapter_id = cs.chapter_id_2 OR 
    cc.chapter_id = cs.chapter_id_3 OR 
    cc.chapter_id = cs.chapter_id_4 OR 
    cc.chapter_id = cs.chapter_id_5
)
JOIN courses_metadata cm ON cs.course_id = cm.course_id
WHERE cc.chapter_id = 'your-chapter-id-here'  -- Replace with actual chapter_id
ORDER BY cc.lesson_id;

-- ========================================
-- STEP 4: DATA CONSISTENCY VALIDATION
-- ========================================

-- Check if all course_content lessons have valid chapter_ids
SELECT 'Lessons with invalid chapter_ids:' as step;
SELECT 
    cc.lesson_id,
    cc.chapter_id,
    cc.attached_to_chapter,
    'NOT_FOUND_IN_STRUCTURE' as issue
FROM course_content cc
WHERE cc.chapter_id NOT IN (
    SELECT chapter_id_1 FROM course_structure WHERE chapter_id_1 IS NOT NULL
    UNION
    SELECT chapter_id_2 FROM course_structure WHERE chapter_id_2 IS NOT NULL
    UNION
    SELECT chapter_id_3 FROM course_structure WHERE chapter_id_3 IS NOT NULL
    UNION
    SELECT chapter_id_4 FROM course_structure WHERE chapter_id_4 IS NOT NULL
    UNION
    SELECT chapter_id_5 FROM course_structure WHERE chapter_id_5 IS NOT NULL
);

-- Check for orphaned chapter_ids in course_structure
SELECT 'Orphaned chapter_ids in course_structure:' as step;
WITH all_chapter_ids AS (
    SELECT chapter_id_1 as chapter_id FROM course_structure WHERE chapter_id_1 IS NOT NULL
    UNION
    SELECT chapter_id_2 as chapter_id FROM course_structure WHERE chapter_id_2 IS NOT NULL
    UNION
    SELECT chapter_id_3 as chapter_id FROM course_structure WHERE chapter_id_3 IS NOT NULL
    UNION
    SELECT chapter_id_4 as chapter_id FROM course_structure WHERE chapter_id_4 IS NOT NULL
    UNION
    SELECT chapter_id_5 as chapter_id FROM course_structure WHERE chapter_id_5 IS NOT NULL
)
SELECT 
    ac.chapter_id,
    'NO_LESSONS_FOUND' as issue
FROM all_chapter_ids ac
LEFT JOIN course_content cc ON ac.chapter_id = cc.chapter_id
WHERE cc.chapter_id IS NULL;

-- ========================================
-- STEP 5: SUMMARY
-- ========================================

SELECT 'Summary - Course Flow Validation:' as step;
SELECT 
    'Total courses' as metric,
    COUNT(*) as count
FROM courses_metadata

UNION ALL

SELECT 
    'Courses with structure' as metric,
    COUNT(*) as count
FROM course_structure

UNION ALL

SELECT 
    'Total lessons' as metric,
    COUNT(*) as count
FROM course_content

UNION ALL

SELECT 
    'Lessons with valid chapter_ids' as metric,
    COUNT(*) as count
FROM course_content cc
WHERE cc.chapter_id IN (
    SELECT chapter_id_1 FROM course_structure WHERE chapter_id_1 IS NOT NULL
    UNION
    SELECT chapter_id_2 FROM course_structure WHERE chapter_id_2 IS NOT NULL
    UNION
    SELECT chapter_id_3 FROM course_structure WHERE chapter_id_3 IS NOT NULL
    UNION
    SELECT chapter_id_4 FROM course_structure WHERE chapter_id_4 IS NOT NULL
    UNION
    SELECT chapter_id_5 FROM course_structure WHERE chapter_id_5 IS NOT NULL
);
