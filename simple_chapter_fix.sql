-- Simple Fix: Create missing chapters
-- Run this if the main fix has any issues

-- 1. Check what's missing
SELECT 
    'Course ' || cc.course_id || ' missing chapter ' || cc.chapter_id as missing_chapter
FROM course_content cc
LEFT JOIN course_structure cs ON cc.course_id = cs.course_id AND cc.chapter_id = cs.chapter_id
WHERE cs.chapter_id IS NULL
LIMIT 10;

-- 2. Simple insert - create chapters with basic info
INSERT INTO course_structure (course_id, chapter_id, chapter_title, chapter_number, chapter_description)
SELECT DISTINCT
    cc.course_id,
    cc.chapter_id,
    'Chapter ' || cc.chapter_id as chapter_title,
    1 as chapter_number,  -- Default to 1, you can update later
    'Chapter content' as chapter_description
FROM course_content cc
LEFT JOIN course_structure cs ON cc.course_id = cs.course_id AND cc.chapter_id = cs.chapter_id
WHERE cs.chapter_id IS NULL
ON CONFLICT (course_id, chapter_id) DO NOTHING;

-- 3. Verify fix
SELECT 
    cm.course_title,
    COUNT(DISTINCT cs.chapter_id) as chapters,
    COUNT(cc.lesson_id) as lessons
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
LEFT JOIN course_content cc ON cs.chapter_id = cc.chapter_id
WHERE cm.status = 'published'
GROUP BY cm.course_id, cm.course_title;
