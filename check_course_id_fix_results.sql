-- Check Course ID Fix Results
-- This script verifies what happened after running the comprehensive fix

-- ========================================
-- STEP 1: CHECK CURRENT COURSE_CONTENT STATE
-- ========================================

SELECT 'Current course_content state:' as step;
SELECT 
    course_id,
    attached_to_course,
    COUNT(*) as lesson_count,
    STRING_AGG(DISTINCT attached_to_chapter, ' | ') as chapter_titles
FROM course_content 
GROUP BY course_id, attached_to_course
ORDER BY course_id;

-- ========================================
-- STEP 2: CHECK FOR ORPHANED RECORDS
-- ========================================

SELECT 'Orphaned records (course_id not in courses_metadata):' as step;
SELECT 
    cc.course_id,
    cc.attached_to_course,
    COUNT(*) as lesson_count
FROM course_content cc
LEFT JOIN courses_metadata cm ON cc.course_id = cm.course_id
WHERE cm.course_id IS NULL
GROUP BY cc.course_id, cc.attached_to_course;

-- ========================================
-- STEP 3: CHECK COURSES_METADATA
-- ========================================

SELECT 'Available courses in courses_metadata:' as step;
SELECT 
    course_id,
    course_title
FROM courses_metadata
ORDER BY course_id;

-- ========================================
-- STEP 4: DETAILED MATCHING ANALYSIS
-- ========================================

SELECT 'Detailed matching analysis:' as step;
WITH course_matches AS (
    SELECT 
        cc.attached_to_course,
        cc.course_id as current_course_id,
        cm.course_id as available_course_id,
        cm.course_title,
        COUNT(*) as lesson_count,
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
    available_course_id,
    course_title,
    lesson_count,
    match_type
FROM course_matches
WHERE match_type != 'NO_MATCH'
ORDER BY match_type, lesson_count DESC;

-- ========================================
-- STEP 5: TEST FOREIGN KEY CONSTRAINT
-- ========================================

SELECT 'Testing foreign key constraint:' as step;
DO $$
BEGIN
    BEGIN
        ALTER TABLE course_content ADD CONSTRAINT course_content_course_id_fkey_test 
        FOREIGN KEY (course_id) REFERENCES courses_metadata (course_id) ON DELETE CASCADE;
        RAISE NOTICE 'SUCCESS: Foreign key constraint added successfully!';
        ALTER TABLE course_content DROP CONSTRAINT course_content_course_id_fkey_test;
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE 'FAILED: Foreign key constraint failed: %', SQLERRM;
    END;
END $$;
