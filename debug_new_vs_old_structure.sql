-- Debug: Check if you're using the new chapter_id structure vs old chapter_number structure
-- This will help identify which data structure your database is using

-- 1. Check the course_structure table structure
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'course_structure'
ORDER BY ordinal_position;

-- 2. Check the course_content table structure  
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'course_content'
ORDER BY ordinal_position;

-- 3. Check sample data from course_structure (new format)
SELECT course_id, chapter_id, chapter_title, chapter_number, chapter_description
FROM course_structure 
WHERE course_id IN (SELECT course_id FROM courses_metadata WHERE status = 'published')
LIMIT 5;

-- 4. Check sample data from course_content (should have chapter_id)
SELECT course_id, chapter_id, lesson_id, lesson_title, lesson_number
FROM course_content 
WHERE course_id IN (SELECT course_id FROM courses_metadata WHERE status = 'published')
LIMIT 5;

-- 5. Check if old structure data exists in course_structure
SELECT 
    course_id,
    chapter_count,
    chapter_title_1,
    chapter_title_2,
    chapter_title_3
FROM course_structure 
WHERE course_id IN (SELECT course_id FROM courses_metadata WHERE status = 'published')
LIMIT 3;
