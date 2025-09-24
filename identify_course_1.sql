-- Identify which course "1" refers to in attached_to_course
-- This script helps map the old numeric course ID to the current course structure

-- ========================================
-- STEP 1: ANALYZE COURSE ID "1" DATA
-- ========================================

SELECT 'Lessons with attached_to_course = "1":' as step;
SELECT 
    lesson_id,
    lesson_title,
    attached_to_chapter,
    chapter_id,
    course_id
FROM course_content 
WHERE attached_to_course = '1'
ORDER BY lesson_id;

-- ========================================
-- STEP 2: COMPARE WITH OTHER COURSE DATA
-- ========================================

SELECT 'All unique attached_to_course values:' as step;
SELECT 
    attached_to_course,
    COUNT(*) as lesson_count,
    STRING_AGG(DISTINCT attached_to_chapter, ' | ') as chapter_titles
FROM course_content 
WHERE attached_to_course IS NOT NULL
GROUP BY attached_to_course
ORDER BY attached_to_course;

-- ========================================
-- STEP 3: CHECK IF "1" MATCHES ANY CURRENT COURSE
-- ========================================

-- Check if the chapters from course "1" match any current course structure
SELECT 'Checking if course "1" chapters match current courses:' as step;
SELECT 
    cs.course_id,
    cs.chapter_title_1,
    cs.chapter_title_2,
    cs.chapter_title_3,
    'Course "1" chapters:' as note,
    STRING_AGG(DISTINCT cc.attached_to_chapter, ' | ') as course_1_chapters
FROM course_structure cs
CROSS JOIN (
    SELECT DISTINCT attached_to_chapter 
    FROM course_content 
    WHERE attached_to_course = '1'
) cc
GROUP BY cs.course_id, cs.chapter_title_1, cs.chapter_title_2, cs.chapter_title_3
ORDER BY cs.course_id;

-- ========================================
-- STEP 4: DETAILED COMPARISON
-- ========================================

SELECT 'Detailed comparison of course "1" with current courses:' as step;
WITH course_1_chapters AS (
    SELECT DISTINCT attached_to_chapter as chapter_title
    FROM course_content 
    WHERE attached_to_course = '1'
),
current_courses AS (
    SELECT 
        course_id,
        chapter_title_1,
        chapter_title_2,
        chapter_title_3
    FROM course_structure
)
SELECT 
    cc.course_id,
    cc.chapter_title_1,
    cc.chapter_title_2,
    cc.chapter_title_3,
    COUNT(c1.chapter_title) as matching_chapters,
    STRING_AGG(c1.chapter_title, ' | ') as matched_chapter_titles
FROM current_courses cc
LEFT JOIN course_1_chapters c1 ON (
    c1.chapter_title = cc.chapter_title_1 OR 
    c1.chapter_title = cc.chapter_title_2 OR 
    c1.chapter_title = cc.chapter_title_3
)
GROUP BY cc.course_id, cc.chapter_title_1, cc.chapter_title_2, cc.chapter_title_3
ORDER BY matching_chapters DESC, cc.course_id;

-- ========================================
-- STEP 5: SUGGESTED MAPPING
-- ========================================

SELECT 'Suggested mapping for course "1":' as step;
SELECT 
    CASE 
        WHEN COUNT(*) = 3 THEN 'LIKELY MATCH: Course "1" appears to be course_id ' || course_id
        WHEN COUNT(*) = 2 THEN 'PARTIAL MATCH: Course "1" might be course_id ' || course_id || ' (missing 1 chapter)'
        WHEN COUNT(*) = 1 THEN 'WEAK MATCH: Course "1" might be course_id ' || course_id || ' (missing 2 chapters)'
        ELSE 'NO MATCH: Course "1" does not match course_id ' || course_id
    END as mapping_suggestion
FROM (
    SELECT 
        cs.course_id,
        COUNT(c1.chapter_title) as matching_chapters
    FROM course_structure cs
    LEFT JOIN (
        SELECT DISTINCT attached_to_chapter as chapter_title
        FROM course_content 
        WHERE attached_to_course = '1'
    ) c1 ON (
        c1.chapter_title = cs.chapter_title_1 OR 
        c1.chapter_title = cs.chapter_title_2 OR 
        c1.chapter_title = cs.chapter_title_3
    )
    GROUP BY cs.course_id
) matches
ORDER BY matching_chapters DESC;
