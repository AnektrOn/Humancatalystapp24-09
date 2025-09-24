-- Examine Table Structure and Content
-- This will show us exactly what we're working with

-- 1. Check table structure for course_structure
SELECT 
    'course_structure' as table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'course_structure'
ORDER BY ordinal_position;

-- 2. Check table structure for course_content
SELECT 
    'course_content' as table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'course_content'
ORDER BY ordinal_position;

-- 3. Check if tables have any data
SELECT 
    'course_structure' as table_name,
    COUNT(*) as row_count
FROM course_structure

UNION ALL

SELECT 
    'course_content' as table_name,
    COUNT(*) as row_count
FROM course_content;

-- 4. Sample data from course_structure (first 10 rows)
SELECT 
    'course_structure sample data:' as info,
    course_id,
    chapter_id,
    chapter_title,
    chapter_number,
    chapter_description
FROM course_structure 
LIMIT 10;

-- 5. Sample data from course_content (first 10 rows)
SELECT 
    'course_content sample data:' as info,
    course_id,
    chapter_id,
    lesson_id,
    lesson_title,
    lesson_number,
    lesson_content
FROM course_content 
LIMIT 10;

-- 6. Check relationships between tables
SELECT 
    'Relationship check:' as info,
    COUNT(DISTINCT cc.course_id) as courses_with_content,
    COUNT(DISTINCT cc.chapter_id) as unique_chapters_in_content,
    COUNT(DISTINCT cs.chapter_id) as unique_chapters_in_structure,
    COUNT(cc.lesson_id) as total_lessons
FROM course_content cc
LEFT JOIN course_structure cs ON cc.course_id = cs.course_id AND cc.chapter_id = cs.chapter_id;

-- 7. Check for orphaned lessons (lessons without matching chapters)
SELECT 
    'Orphaned lessons:' as info,
    cc.course_id,
    cc.chapter_id,
    cc.lesson_title,
    'No matching chapter in course_structure' as issue
FROM course_content cc
LEFT JOIN course_structure cs ON cc.course_id = cs.course_id AND cc.chapter_id = cs.chapter_id
WHERE cs.chapter_id IS NULL
LIMIT 10;

-- 8. Check for orphaned chapters (chapters without lessons)
SELECT 
    'Orphaned chapters:' as info,
    cs.course_id,
    cs.chapter_id,
    cs.chapter_title,
    'No lessons in course_content' as issue
FROM course_structure cs
LEFT JOIN course_content cc ON cs.course_id = cc.course_id AND cs.chapter_id = cc.chapter_id
WHERE cc.lesson_id IS NULL
LIMIT 10;
