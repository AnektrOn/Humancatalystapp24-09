-- Debug Lesson-Chapter Relationship Issues
-- This query helps identify lessons that are not properly associated with chapters
-- Works with course_content and course_content_new tables

-- ========================================
-- STEP 1: CHECK WHICH TABLES EXIST
-- ========================================

SELECT 'Checking which course_content tables exist:' as step;
SELECT table_name, table_type 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%course_content%' 
ORDER BY table_name;

-- ========================================
-- STEP 2: DIAGNOSE COURSE_CONTENT TABLE (OLD STRUCTURE)
-- ========================================

-- Check if course_content table exists and has data
SELECT 'Checking course_content table (old structure):' as step;
SELECT 
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'course_content') 
        THEN 'EXISTS' 
        ELSE 'DOES NOT EXIST' 
    END as table_status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'course_content') 
        THEN (SELECT COUNT(*) FROM course_content)::TEXT
        ELSE 'N/A' 
    END as record_count;

-- Issues with course_content structure (uses chapter_id and attached_to_chapter)
SELECT 'Issues with course_content:' as step;
SELECT 
    'Lessons with NULL chapter_id' as issue_type,
    COUNT(*) as count
FROM course_content 
WHERE chapter_id IS NULL

UNION ALL

SELECT 
    'Lessons with NULL attached_to_chapter' as issue_type,
    COUNT(*) as count
FROM course_content 
WHERE attached_to_chapter IS NULL

UNION ALL

SELECT 
    'Lessons with both chapter_id and attached_to_chapter' as issue_type,
    COUNT(*) as count
FROM course_content 
WHERE chapter_id IS NOT NULL AND attached_to_chapter IS NOT NULL;

-- ========================================
-- STEP 3: CHECK CHAPTER RELATIONSHIPS
-- ========================================

-- Check if chapters table exists and has data
SELECT 'Checking chapters table:' as step;
SELECT 
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'chapters') 
        THEN 'EXISTS' 
        ELSE 'DOES NOT EXIST' 
    END as table_status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'chapters') 
        THEN (SELECT COUNT(*) FROM chapters)::TEXT
        ELSE 'N/A' 
    END as record_count;

-- Check if course_structure and course_description have chapter_id columns
SELECT 'Checking for chapter_id columns in structure tables:' as step;
SELECT 
    table_name,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name IN ('course_structure', 'course_description')
AND column_name LIKE 'chapter_id%'
ORDER BY table_name, column_name;

-- ========================================
-- STEP 4: DETAILED VIEW OF LESSON-CHAPTER RELATIONSHIPS
-- ========================================

-- Show lesson-chapter relationships from course_content
SELECT 'Detailed lesson-chapter relationships (course_content):' as step;
SELECT 
    course_id,
    chapter_id,
    attached_to_chapter as chapter_title,
    COUNT(*) as lesson_count,
    STRING_AGG(
        CONCAT(lesson_number, ': ', lesson_title), 
        ' | ' 
        ORDER BY lesson_number
    ) as lesson_titles
FROM course_content
WHERE chapter_id IS NOT NULL AND attached_to_chapter IS NOT NULL
GROUP BY course_id, chapter_id, attached_to_chapter
ORDER BY course_id, chapter_id;

-- Show course_structure with chapter titles and IDs
SELECT 'Course structure with chapter titles:' as step;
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

-- ========================================
-- STEP 5: SHOW ORPHANED LESSONS
-- ========================================

-- Orphaned lessons in course_content
SELECT 'Orphaned lessons in course_content:' as step;
SELECT 
    cc.lesson_id,
    cc.lesson_title,
    cc.chapter_id,
    cc.course_id,
    cc.attached_to_chapter,
    CASE 
        WHEN cc.chapter_id IS NULL THEN 'No chapter_id assigned'
        WHEN cc.attached_to_chapter IS NULL THEN 'No chapter title assigned'
        ELSE 'Valid assignment'
    END as status
FROM course_content cc
WHERE cc.chapter_id IS NULL OR cc.attached_to_chapter IS NULL
ORDER BY cc.course_id, cc.lesson_id;

-- ========================================
-- STEP 6: SUMMARY STATISTICS
-- ========================================

-- Summary statistics for course_content
SELECT 'Summary statistics for course_content:' as step;
SELECT 
    'course_content' as table_name,
    COUNT(*) as total_lessons,
    COUNT(DISTINCT course_id) as unique_courses,
    COUNT(DISTINCT chapter_id) as unique_chapter_ids,
    COUNT(DISTINCT attached_to_chapter) as unique_chapter_titles,
    COUNT(CASE WHEN chapter_id IS NOT NULL AND attached_to_chapter IS NOT NULL THEN 1 END) as lessons_with_both_id_and_title
FROM course_content;