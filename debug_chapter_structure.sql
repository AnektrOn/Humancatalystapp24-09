-- Debug: Check chapter structure and why chapters aren't clickable
-- Run this to see what's wrong with your chapters

-- 1. Check if chapters exist for your courses
SELECT 
    cm.course_id,
    cm.course_title,
    cs.chapter_id,
    cs.chapter_title,
    cs.chapter_number,
    cs.chapter_description
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
WHERE cm.status = 'published'
ORDER BY cm.course_id, cs.chapter_number;

-- 2. Check if course_content (lessons) exist for chapters
SELECT 
    cs.course_id,
    cs.chapter_id,
    cs.chapter_title,
    COUNT(cc.lesson_id) as lesson_count,
    STRING_AGG(cc.lesson_title, ', ') as lesson_titles
FROM course_structure cs
LEFT JOIN course_content cc ON cs.chapter_id = cc.chapter_id
WHERE cs.course_id IN (
    SELECT course_id FROM courses_metadata WHERE status = 'published'
)
GROUP BY cs.course_id, cs.chapter_id, cs.chapter_title
ORDER BY cs.course_id, cs.chapter_id;

-- 3. Check for missing chapter_id relationships
SELECT 
    cc.lesson_id,
    cc.lesson_title,
    cc.chapter_id,
    cs.chapter_title,
    CASE 
        WHEN cs.chapter_id IS NULL THEN '❌ Chapter not found in course_structure'
        ELSE '✅ Chapter exists'
    END as chapter_status
FROM course_content cc
LEFT JOIN course_structure cs ON cc.chapter_id = cs.chapter_id
WHERE cc.course_id IN (
    SELECT course_id FROM courses_metadata WHERE status = 'published'
)
ORDER BY cc.course_id, cc.chapter_id, cc.lesson_number;

-- 4. Check for the specific error: chapter_id vs chapter_number mismatch
SELECT 
    'course_content table' as table_name,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'course_content' AND column_name = 'chapter_id') 
        THEN '✅ Has chapter_id column'
        ELSE '❌ Missing chapter_id column'
    END as chapter_id_status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'course_content' AND column_name = 'chapter_number') 
        THEN '⚠️ Has old chapter_number column'
        ELSE '✅ No chapter_number column'
    END as chapter_number_status;

-- 5. Sample data check - show first few lessons
SELECT 
    cm.course_title,
    cs.chapter_title,
    cc.lesson_title,
    cc.lesson_number,
    cc.chapter_id
FROM courses_metadata cm
JOIN course_structure cs ON cm.course_id = cs.course_id
JOIN course_content cc ON cs.chapter_id = cc.chapter_id
WHERE cm.status = 'published'
ORDER BY cm.course_id, cs.chapter_id, cc.lesson_number
LIMIT 10;
