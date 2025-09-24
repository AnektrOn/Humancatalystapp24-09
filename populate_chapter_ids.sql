-- Populate Chapter IDs in course_structure and course_description tables
-- This script adds chapter_id columns and populates them from course_content.attached_to_chapter

-- ========================================
-- STEP 1: BACKUP CURRENT DATA
-- ========================================

-- Create backup tables before making changes
CREATE TABLE IF NOT EXISTS course_structure_backup AS 
SELECT * FROM course_structure;

CREATE TABLE IF NOT EXISTS course_description_backup AS 
SELECT * FROM course_description;

CREATE TABLE IF NOT EXISTS course_content_backup AS 
SELECT * FROM course_content;

-- ========================================
-- STEP 2: ADD CHAPTER_ID COLUMNS
-- ========================================

-- Add chapter_id columns to course_structure table
ALTER TABLE course_structure 
ADD COLUMN IF NOT EXISTS chapter_id_1 VARCHAR(50),
ADD COLUMN IF NOT EXISTS chapter_id_2 VARCHAR(50),
ADD COLUMN IF NOT EXISTS chapter_id_3 VARCHAR(50),
ADD COLUMN IF NOT EXISTS chapter_id_4 VARCHAR(50),
ADD COLUMN IF NOT EXISTS chapter_id_5 VARCHAR(50);

-- Add chapter_id columns to course_description table
ALTER TABLE course_description 
ADD COLUMN IF NOT EXISTS chapter_id_1 VARCHAR(50),
ADD COLUMN IF NOT EXISTS chapter_id_2 VARCHAR(50),
ADD COLUMN IF NOT EXISTS chapter_id_3 VARCHAR(50),
ADD COLUMN IF NOT EXISTS chapter_id_4 VARCHAR(50),
ADD COLUMN IF NOT EXISTS chapter_id_5 VARCHAR(50);

-- Verify columns were added
SELECT 'Verifying chapter_id columns were added:' as step;
SELECT 
    table_name,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name IN ('course_structure', 'course_description')
AND column_name LIKE 'chapter_id%'
ORDER BY table_name, column_name;

-- ========================================
-- STEP 3: ANALYZE CURRENT DATA STRUCTURE
-- ========================================

-- Check what chapter titles and IDs exist in course_content
SELECT 'Chapter data found in course_content:' as step;
SELECT 
    course_id,
    chapter_id,
    attached_to_chapter as chapter_title,
    COUNT(*) as lesson_count,
    STRING_AGG(DISTINCT lesson_title, ' | ') as sample_lessons
FROM course_content 
WHERE attached_to_chapter IS NOT NULL AND chapter_id IS NOT NULL
GROUP BY course_id, chapter_id, attached_to_chapter
ORDER BY course_id, chapter_id;

-- Show all unique chapter titles in course_content for reference
SELECT 'All unique chapter titles in course_content:' as step;
SELECT DISTINCT 
    course_id,
    attached_to_chapter as chapter_title,
    chapter_id
FROM course_content 
WHERE attached_to_chapter IS NOT NULL AND chapter_id IS NOT NULL
ORDER BY course_id, attached_to_chapter;

-- Check current course_structure data
SELECT 'Current course_structure data:' as step;
SELECT 
    course_id,
    chapter_count,
    chapter_title_1,
    chapter_title_2,
    chapter_title_3,
    chapter_title_4,
    chapter_title_5
FROM course_structure
ORDER BY course_id;

-- Show potential matches between course_structure titles and course_content
-- This will help us see which chapter_ids should be assigned to which course positions
SELECT 'Potential matches between course_structure and course_content:' as step;
SELECT 
    cs.course_id,
    cs.chapter_title_1,
    cc1.chapter_id as potential_chapter_id_1,
    cs.chapter_title_2,
    cc2.chapter_id as potential_chapter_id_2,
    cs.chapter_title_3,
    cc3.chapter_id as potential_chapter_id_3,
    cs.chapter_title_4,
    cc4.chapter_id as potential_chapter_id_4,
    cs.chapter_title_5,
    cc5.chapter_id as potential_chapter_id_5
FROM course_structure cs
LEFT JOIN course_content cc1 ON cs.chapter_title_1 = cc1.attached_to_chapter
LEFT JOIN course_content cc2 ON cs.chapter_title_2 = cc2.attached_to_chapter
LEFT JOIN course_content cc3 ON cs.chapter_title_3 = cc3.attached_to_chapter
LEFT JOIN course_content cc4 ON cs.chapter_title_4 = cc4.attached_to_chapter
LEFT JOIN course_content cc5 ON cs.chapter_title_5 = cc5.attached_to_chapter
ORDER BY cs.course_id;

-- ========================================
-- STEP 4: POPULATE CHAPTER_ID COLUMNS IN COURSE_STRUCTURE
-- ========================================

-- Update course_structure with chapter IDs by matching chapter titles
-- Note: This approach uses chapter_id as the primary identifier, not course_id
UPDATE course_structure 
SET 
    chapter_id_1 = (
        SELECT DISTINCT cc.chapter_id 
        FROM course_content cc 
        WHERE cc.attached_to_chapter = course_structure.chapter_title_1
        LIMIT 1
    ),
    chapter_id_2 = (
        SELECT DISTINCT cc.chapter_id 
        FROM course_content cc 
        WHERE cc.attached_to_chapter = course_structure.chapter_title_2
        LIMIT 1
    ),
    chapter_id_3 = (
        SELECT DISTINCT cc.chapter_id 
        FROM course_content cc 
        WHERE cc.attached_to_chapter = course_structure.chapter_title_3
        LIMIT 1
    ),
    chapter_id_4 = (
        SELECT DISTINCT cc.chapter_id 
        FROM course_content cc 
        WHERE cc.attached_to_chapter = course_structure.chapter_title_4
        LIMIT 1
    ),
    chapter_id_5 = (
        SELECT DISTINCT cc.chapter_id 
        FROM course_content cc 
        WHERE cc.attached_to_chapter = course_structure.chapter_title_5
        LIMIT 1
    );

-- ========================================
-- STEP 5: POPULATE CHAPTER_ID COLUMNS IN COURSE_DESCRIPTION
-- ========================================

-- Update course_description with chapter IDs by matching with course_structure
UPDATE course_description 
SET 
    chapter_id_1 = (
        SELECT cs.chapter_id_1 
        FROM course_structure cs 
        WHERE cs.course_id = course_description.course_id
    ),
    chapter_id_2 = (
        SELECT cs.chapter_id_2 
        FROM course_structure cs 
        WHERE cs.course_id = course_description.course_id
    ),
    chapter_id_3 = (
        SELECT cs.chapter_id_3 
        FROM course_structure cs 
        WHERE cs.course_id = course_description.course_id
    ),
    chapter_id_4 = (
        SELECT cs.chapter_id_4 
        FROM course_structure cs 
        WHERE cs.course_id = course_description.course_id
    ),
    chapter_id_5 = (
        SELECT cs.chapter_id_5 
        FROM course_structure cs 
        WHERE cs.course_id = course_description.course_id
    );

-- ========================================
-- STEP 6: SHOW HOW TO FIND COURSE FROM CHAPTER_ID
-- ========================================

-- This query shows how to find which course a chapter_id belongs to
-- (useful for when course_id is removed from course_content)
SELECT 'How to find course from chapter_id:' as step;
SELECT 
    cc.chapter_id,
    cc.attached_to_chapter as chapter_title,
    cs.course_id as belongs_to_course,
    cm.course_title
FROM course_content cc
LEFT JOIN course_structure cs ON (
    cc.chapter_id = cs.chapter_id_1 OR 
    cc.chapter_id = cs.chapter_id_2 OR 
    cc.chapter_id = cs.chapter_id_3 OR 
    cc.chapter_id = cs.chapter_id_4 OR 
    cc.chapter_id = cs.chapter_id_5
)
LEFT JOIN courses_metadata cm ON cs.course_id = cm.course_id
ORDER BY cc.chapter_id;

-- ========================================
-- STEP 7: VERIFY THE POPULATION
-- ========================================

-- Check the updated course_structure
SELECT 'Updated course_structure with chapter IDs:' as step;
SELECT 
    course_id,
    chapter_count,
    chapter_id_1,
    chapter_title_1,
    chapter_id_2,
    chapter_title_2,
    chapter_id_3,
    chapter_title_3,
    chapter_id_4,
    chapter_title_4,
    chapter_id_5,
    chapter_title_5
FROM course_structure
ORDER BY course_id;

-- Check the updated course_description
SELECT 'Updated course_description with chapter IDs:' as step;
SELECT 
    course_id,
    chapter_id_1,
    chapter_1_description,
    chapter_id_2,
    chapter_2_description,
    chapter_id_3,
    chapter_3_description,
    chapter_id_4,
    chapter_4_description,
    chapter_id_5,
    chapter_5_description
FROM course_description
ORDER BY course_id;

-- ========================================
-- STEP 7: VALIDATION QUERIES
-- ========================================

-- Validate that chapter IDs match between tables
SELECT 'Validation: Chapter ID consistency check:' as step;
SELECT 
    cs.course_id,
    cs.chapter_id_1 as structure_ch1,
    cd.chapter_id_1 as description_ch1,
    CASE 
        WHEN cs.chapter_id_1 = cd.chapter_id_1 THEN '✅ Match'
        WHEN cs.chapter_id_1 IS NULL AND cd.chapter_id_1 IS NULL THEN '✅ Both NULL'
        ELSE '❌ Mismatch'
    END as ch1_status,
    cs.chapter_id_2 as structure_ch2,
    cd.chapter_id_2 as description_ch2,
    CASE 
        WHEN cs.chapter_id_2 = cd.chapter_id_2 THEN '✅ Match'
        WHEN cs.chapter_id_2 IS NULL AND cd.chapter_id_2 IS NULL THEN '✅ Both NULL'
        ELSE '❌ Mismatch'
    END as ch2_status
FROM course_structure cs
LEFT JOIN course_description cd ON cs.course_id = cd.course_id
ORDER BY cs.course_id;

-- Check if all chapter IDs from course_content are represented
SELECT 'Validation: Missing chapter IDs in structure tables:' as step;
SELECT 
    cc.course_id,
    cc.chapter_id as missing_chapter_id,
    cc.attached_to_chapter as chapter_title,
    COUNT(*) as lesson_count
FROM course_content cc
LEFT JOIN course_structure cs ON cc.course_id = cs.course_id 
    AND (cc.chapter_id = cs.chapter_id_1 
         OR cc.chapter_id = cs.chapter_id_2 
         OR cc.chapter_id = cs.chapter_id_3 
         OR cc.chapter_id = cs.chapter_id_4 
         OR cc.chapter_id = cs.chapter_id_5)
WHERE cs.course_id IS NULL
GROUP BY cc.course_id, cc.chapter_id, cc.attached_to_chapter
ORDER BY cc.course_id, cc.chapter_id;

-- ========================================
-- STEP 8: UTILITY FUNCTIONS
-- ========================================

-- Function to get chapter ID by position for a course
CREATE OR REPLACE FUNCTION get_chapter_id_by_position(
    p_course_id INTEGER,
    p_position INTEGER
) RETURNS VARCHAR(50) AS $$
DECLARE
    chapter_id VARCHAR(50);
BEGIN
    CASE p_position
        WHEN 1 THEN
            SELECT chapter_id_1 INTO chapter_id FROM course_structure WHERE course_id = p_course_id;
        WHEN 2 THEN
            SELECT chapter_id_2 INTO chapter_id FROM course_structure WHERE course_id = p_course_id;
        WHEN 3 THEN
            SELECT chapter_id_3 INTO chapter_id FROM course_structure WHERE course_id = p_course_id;
        WHEN 4 THEN
            SELECT chapter_id_4 INTO chapter_id FROM course_structure WHERE course_id = p_course_id;
        WHEN 5 THEN
            SELECT chapter_id_5 INTO chapter_id FROM course_structure WHERE course_id = p_course_id;
        ELSE
            chapter_id := NULL;
    END CASE;
    
    RETURN chapter_id;
END;
$$ LANGUAGE plpgsql;

-- Function to get lesson count for a specific chapter
CREATE OR REPLACE FUNCTION get_lesson_count_for_chapter(
    p_course_id INTEGER,
    p_chapter_id VARCHAR(50)
) RETURNS INTEGER AS $$
DECLARE
    lesson_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO lesson_count
    FROM course_content 
    WHERE course_id = p_course_id 
    AND chapter_id = p_chapter_id;
    
    RETURN lesson_count;
END;
$$ LANGUAGE plpgsql;

-- Example usage:
-- SELECT get_chapter_id_by_position(1, 1); -- Get first chapter ID for course 1
-- SELECT get_lesson_count_for_chapter(1, 'ch1'); -- Get lesson count for chapter 'ch1' in course 1

-- ========================================
-- STEP 9: FINAL SUMMARY
-- ========================================

SELECT 'FINAL SUMMARY:' as step;
SELECT 
    'Total courses processed' as metric,
    COUNT(*) as value
FROM course_structure

UNION ALL

SELECT 
    'Courses with chapter IDs populated' as metric,
    COUNT(*) as value
FROM course_structure 
WHERE chapter_id_1 IS NOT NULL

UNION ALL

SELECT 
    'Total lessons in course_content' as metric,
    COUNT(*) as value
FROM course_content

UNION ALL

SELECT 
    'Lessons with valid chapter assignments' as metric,
    COUNT(*) as value
FROM course_content 
WHERE chapter_id IS NOT NULL AND attached_to_chapter IS NOT NULL;
