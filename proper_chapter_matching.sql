-- Proper Chapter Matching Using attached_to_course and attached_to_chapter
-- This script uses the correct fields to match chapters between tables

-- ========================================
-- STEP 1: ANALYZE THE DATA RELATIONSHIPS
-- ========================================

-- Show all unique course and chapter combinations from course_content
SELECT 'All course-chapter combinations from course_content:' as step;
SELECT DISTINCT 
    attached_to_course,
    attached_to_chapter,
    chapter_id,
    COUNT(*) as lesson_count
FROM course_content 
WHERE attached_to_course IS NOT NULL 
  AND attached_to_chapter IS NOT NULL 
  AND chapter_id IS NOT NULL
ORDER BY attached_to_course, attached_to_chapter;

-- ========================================
-- STEP 2: SHOW COURSE STRUCTURE DATA
-- ========================================

SELECT 'Course structure data:' as step;
SELECT 
    course_id,
    chapter_title_1,
    chapter_title_2,
    chapter_title_3,
    chapter_title_4,
    chapter_title_5
FROM course_structure
ORDER BY course_id;

-- ========================================
-- STEP 3: CREATE A MAPPING TABLE
-- ========================================

-- Create a temporary mapping to understand the relationships
SELECT 'Creating course-chapter mapping:' as step;
WITH course_mapping AS (
    -- Map course_content attached_to_course to course_structure course_id
    SELECT DISTINCT
        cc.attached_to_course,
        cc.attached_to_chapter,
        cc.chapter_id,
        cs.course_id as structure_course_id,
        cs.chapter_title_1,
        cs.chapter_title_2,
        cs.chapter_title_3,
        cs.chapter_title_4,
        cs.chapter_title_5
    FROM course_content cc
    CROSS JOIN course_structure cs
    WHERE cc.attached_to_course IS NOT NULL 
      AND cc.attached_to_chapter IS NOT NULL 
      AND cc.chapter_id IS NOT NULL
)
SELECT 
    attached_to_course,
    attached_to_chapter,
    chapter_id,
    structure_course_id,
    CASE 
        WHEN attached_to_chapter = chapter_title_1 THEN 'chapter_1'
        WHEN attached_to_chapter = chapter_title_2 THEN 'chapter_2'
        WHEN attached_to_chapter = chapter_title_3 THEN 'chapter_3'
        WHEN attached_to_chapter = chapter_title_4 THEN 'chapter_4'
        WHEN attached_to_chapter = chapter_title_5 THEN 'chapter_5'
        ELSE 'NO MATCH'
    END as matched_position
FROM course_mapping
WHERE attached_to_chapter IN (chapter_title_1, chapter_title_2, chapter_title_3, chapter_title_4, chapter_title_5)
ORDER BY structure_course_id, matched_position;

-- ========================================
-- STEP 4: MANUAL POPULATION BASED ON ACTUAL DATA
-- ========================================

-- Based on the data provided, here are the correct mappings:

-- Course 498493852 (The Shock Doctrine)
UPDATE course_structure 
SET 
    chapter_id_1 = 'baaf3234',  -- "Foundations of the Shock Doctrine: Origins, Methodology, and Early Experiments"
    chapter_id_2 = '34f1866c',  -- "Disaster Capitalism in Practice: Global Applications, Repression, and Resistance"
    chapter_id_3 = '79e94844'   -- "Contemporary Shocks: The War on Terror, Privatization, and Emerging Resistance"
WHERE course_id = 498493852;

-- Course -1211732545 (The Politics of Ecstasy)
UPDATE course_structure 
SET 
    chapter_id_1 = '061c1782',  -- "Foundations of Ecstasy and Consciousness Expansion"
    chapter_id_2 = '35467cf5',  -- "The Societal, Scientific, and Ethical Dimensions of Psychedelics"
    chapter_id_3 = '846e3080'   -- "From Personal Transformation to Social Evolution"
WHERE course_id = -1211732545;

-- ========================================
-- STEP 5: UPDATE COURSE_DESCRIPTION
-- ========================================

-- Update course_description with the same chapter IDs
UPDATE course_description 
SET 
    chapter_id_1 = cs.chapter_id_1,
    chapter_id_2 = cs.chapter_id_2,
    chapter_id_3 = cs.chapter_id_3,
    chapter_id_4 = cs.chapter_id_4,
    chapter_id_5 = cs.chapter_id_5
FROM course_structure cs
WHERE course_description.course_id = cs.course_id;

-- ========================================
-- STEP 6: VERIFICATION
-- ========================================

SELECT 'Verification - Updated course_structure:' as step;
SELECT 
    course_id,
    chapter_title_1,
    chapter_id_1,
    chapter_title_2,
    chapter_id_2,
    chapter_title_3,
    chapter_id_3
FROM course_structure
WHERE course_id IN (498493852, -1211732545)
ORDER BY course_id;

-- ========================================
-- STEP 7: SHOW HOW TO FIND COURSE FROM CHAPTER_ID
-- ========================================

SELECT 'How to find course from chapter_id (for future use):' as step;
SELECT 
    cc.chapter_id,
    cc.attached_to_chapter as chapter_title,
    cs.course_id as belongs_to_course,
    CASE 
        WHEN cc.chapter_id = cs.chapter_id_1 THEN 'chapter_1'
        WHEN cc.chapter_id = cs.chapter_id_2 THEN 'chapter_2'
        WHEN cc.chapter_id = cs.chapter_id_3 THEN 'chapter_3'
        WHEN cc.chapter_id = cs.chapter_id_4 THEN 'chapter_4'
        WHEN cc.chapter_id = cs.chapter_id_5 THEN 'chapter_5'
        ELSE 'NOT FOUND'
    END as chapter_position
FROM course_content cc
LEFT JOIN course_structure cs ON (
    cc.chapter_id = cs.chapter_id_1 OR 
    cc.chapter_id = cs.chapter_id_2 OR 
    cc.chapter_id = cs.chapter_id_3 OR 
    cc.chapter_id = cs.chapter_id_4 OR 
    cc.chapter_id = cs.chapter_id_5
)
WHERE cc.chapter_id IS NOT NULL
ORDER BY cc.chapter_id;
