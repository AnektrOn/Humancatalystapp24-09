-- Debug script to understand the data structure
-- Run this in Supabase SQL Editor

-- Check what's in course_content
SELECT 
    'course_content' as table_name,
    COUNT(*) as total_rows,
    COUNT(DISTINCT attached_to_course) as unique_courses,
    COUNT(DISTINCT attached_to_chapter) as unique_chapters,
    COUNT(DISTINCT chapter_id) as unique_chapter_ids
FROM course_content;

-- Check what's in courses_metadata
SELECT 
    'courses_metadata' as table_name,
    COUNT(*) as total_rows,
    COUNT(DISTINCT course_id) as unique_courses
FROM courses_metadata;

-- Check what's in course_structure
SELECT 
    'course_structure' as table_name,
    COUNT(*) as total_rows,
    COUNT(DISTINCT course_id) as unique_courses
FROM course_structure;

-- Show sample data from course_content
SELECT 
    attached_to_course,
    attached_to_chapter,
    chapter_id,
    lesson_title,
    COUNT(*) as lesson_count
FROM course_content 
GROUP BY attached_to_course, attached_to_chapter, chapter_id, lesson_title
ORDER BY attached_to_course, attached_to_chapter
LIMIT 10;

-- Show sample data from course_structure
SELECT 
    course_id,
    chapter_title_1,
    chapter_title_2,
    chapter_id_1,
    chapter_id_2,
    chapter_count
FROM course_structure
LIMIT 5;

-- Check if chapter_id values in course_content match chapter_id_X in course_structure
SELECT 
    cc.attached_to_course,
    cc.attached_to_chapter,
    cc.chapter_id as content_chapter_id,
    cs.chapter_id_1,
    cs.chapter_id_2,
    cs.chapter_id_3,
    CASE 
        WHEN cc.chapter_id = cs.chapter_id_1 THEN 'matches chapter_id_1'
        WHEN cc.chapter_id = cs.chapter_id_2 THEN 'matches chapter_id_2'
        WHEN cc.chapter_id = cs.chapter_id_3 THEN 'matches chapter_id_3'
        ELSE 'no match'
    END as match_status
FROM course_content cc
LEFT JOIN course_structure cs ON CAST(cc.attached_to_course AS INTEGER) = cs.course_id
LIMIT 10;
