-- Comprehensive Course ID Fix
-- This script matches course_content records to courses_metadata based on course titles and chapter titles
-- Then updates the course_id in course_content to match the correct courses_metadata.course_id

-- ========================================
-- STEP 1: BACKUP CURRENT DATA
-- ========================================

CREATE TABLE IF NOT EXISTS course_content_backup_comprehensive AS 
SELECT * FROM course_content;

-- ========================================
-- STEP 2: ANALYZE ALL DATA
-- ========================================

-- Show all course_content data with attached_to_course
SELECT 'All course_content data:' as step;
SELECT 
    course_id as current_course_id,
    attached_to_course,
    attached_to_chapter,
    chapter_id,
    COUNT(*) as lesson_count
FROM course_content 
GROUP BY course_id, attached_to_course, attached_to_chapter, chapter_id
ORDER BY attached_to_course, attached_to_chapter;

-- Show all courses_metadata data
SELECT 'All courses_metadata data:' as step;
SELECT 
    course_id,
    course_title
FROM courses_metadata
ORDER BY course_id;

-- ========================================
-- STEP 3: MATCH BY COURSE TITLE
-- ========================================

-- Create a mapping table to match course_content.attached_to_course with courses_metadata.course_title
SELECT 'Course title matching analysis:' as step;
WITH course_matches AS (
    SELECT 
        cc.attached_to_course,
        cc.course_id as current_course_id,
        cm.course_id as correct_course_id,
        cm.course_title,
        COUNT(*) as lesson_count,
        -- Calculate match quality
        CASE 
            WHEN cc.attached_to_course = cm.course_title THEN 'EXACT_MATCH'
            WHEN cc.attached_to_course ILIKE '%' || cm.course_title || '%' THEN 'CONTAINS_TITLE'
            WHEN cm.course_title ILIKE '%' || cc.attached_to_course || '%' THEN 'TITLE_CONTAINS'
            WHEN cc.attached_to_course ILIKE '%Shock Doctrine%' AND cm.course_title ILIKE '%Shock%' THEN 'SHOCK_DOCTRINE_MATCH'
            WHEN cc.attached_to_course ILIKE '%Ecstasy%' AND cm.course_title ILIKE '%Ecstasy%' THEN 'ECSTASY_MATCH'
            WHEN cc.attached_to_course ILIKE '%Attention%' AND cm.course_title ILIKE '%Attention%' THEN 'ATTENTION_MATCH'
            WHEN cc.attached_to_course = '1' AND cm.course_title ILIKE '%Shock%' THEN 'COURSE_1_TO_SHOCK'
            ELSE 'NO_MATCH'
        END as match_type
    FROM course_content cc
    CROSS JOIN courses_metadata cm
    WHERE cc.attached_to_course IS NOT NULL
    GROUP BY cc.attached_to_course, cc.course_id, cm.course_id, cm.course_title
)
SELECT 
    attached_to_course,
    current_course_id,
    correct_course_id,
    course_title,
    lesson_count,
    match_type
FROM course_matches
WHERE match_type != 'NO_MATCH'
ORDER BY match_type, lesson_count DESC;

-- ========================================
-- STEP 4: MATCH BY CHAPTER TITLES
-- ========================================

-- Also check if we can match by chapter titles in course_structure
SELECT 'Chapter title matching analysis:' as step;
WITH chapter_matches AS (
    SELECT 
        cc.attached_to_course,
        cc.attached_to_chapter,
        cc.course_id as current_course_id,
        cs.course_id as structure_course_id,
        cm.course_id as metadata_course_id,
        cm.course_title,
        COUNT(*) as lesson_count
    FROM course_content cc
    CROSS JOIN course_structure cs
    JOIN courses_metadata cm ON cs.course_id = cm.course_id
    WHERE cc.attached_to_chapter IN (cs.chapter_title_1, cs.chapter_title_2, cs.chapter_title_3, cs.chapter_title_4, cs.chapter_title_5)
    GROUP BY cc.attached_to_course, cc.attached_to_chapter, cc.course_id, cs.course_id, cm.course_id, cm.course_title
)
SELECT 
    attached_to_course,
    attached_to_chapter,
    current_course_id,
    metadata_course_id,
    course_title,
    lesson_count
FROM chapter_matches
ORDER BY lesson_count DESC;

-- ========================================
-- STEP 5: COMPREHENSIVE UPDATES
-- ========================================

-- Update course_id based on course title matching
-- "The Shock Doctrine: The Rise of Disaster Capitalism"
UPDATE course_content 
SET course_id = (
    SELECT course_id 
    FROM courses_metadata 
    WHERE course_title ILIKE '%Shock Doctrine%'
    LIMIT 1
)
WHERE attached_to_course = 'The Shock Doctrine: The Rise of Disaster Capitalism';

-- "The Politics of Ecstasy: Psychedelics, Consciousness, and Society"
UPDATE course_content 
SET course_id = (
    SELECT course_id 
    FROM courses_metadata 
    WHERE course_title ILIKE '%Politics of Ecstasy%'
    LIMIT 1
)
WHERE attached_to_course = 'The Politics of Ecstasy: Psychedelics, Consciousness, and Society';

-- "The Evolution and Influence of the Attention Economy"
UPDATE course_content 
SET course_id = (
    SELECT course_id 
    FROM courses_metadata 
    WHERE course_title ILIKE '%Attention Economy%'
    LIMIT 1
)
WHERE attached_to_course = 'The Evolution and Influence of the Attention Economy';

-- Handle the "1" case - try to match by chapter titles
UPDATE course_content 
SET course_id = (
    SELECT DISTINCT cm.course_id
    FROM course_structure cs
    JOIN courses_metadata cm ON cs.course_id = cm.course_id
    WHERE course_content.attached_to_chapter IN (cs.chapter_title_1, cs.chapter_title_2, cs.chapter_title_3, cs.chapter_title_4, cs.chapter_title_5)
    LIMIT 1
)
WHERE attached_to_course = '1';

-- ========================================
-- STEP 6: VERIFICATION
-- ========================================

-- Check if all course_id values now exist in courses_metadata
SELECT 'Verification - Orphaned records after update:' as step;
SELECT 
    cc.course_id,
    cc.attached_to_course,
    COUNT(*) as lesson_count
FROM course_content cc
LEFT JOIN courses_metadata cm ON cc.course_id = cm.course_id
WHERE cm.course_id IS NULL
GROUP BY cc.course_id, cc.attached_to_course;

-- Show final course_content structure
SELECT 'Final course_content structure:' as step;
SELECT 
    course_id,
    attached_to_course,
    COUNT(*) as lesson_count,
    STRING_AGG(DISTINCT attached_to_chapter, ' | ') as chapter_titles
FROM course_content 
GROUP BY course_id, attached_to_course
ORDER BY course_id;

-- ========================================
-- STEP 7: TEST FOREIGN KEY CONSTRAINT
-- ========================================

-- Try to add the foreign key constraint back (this will fail if there are still orphaned records)
SELECT 'Testing foreign key constraint:' as step;
DO $$
BEGIN
    BEGIN
        ALTER TABLE course_content ADD CONSTRAINT course_content_course_id_fkey_test 
        FOREIGN KEY (course_id) REFERENCES courses_metadata (course_id) ON DELETE CASCADE;
        RAISE NOTICE 'Foreign key constraint added successfully!';
        ALTER TABLE course_content DROP CONSTRAINT course_content_course_id_fkey_test;
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE 'Foreign key constraint failed: %', SQLERRM;
    END;
END $$;
