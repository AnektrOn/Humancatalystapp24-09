-- Simple Analysis: Check lesson title patterns
-- Run this first to see how your lesson titles are structured

-- 1. Look at lesson title patterns
SELECT DISTINCT
    cc.course_id,
    cc.lesson_title,
    -- Try to identify chapter info
    CASE 
        WHEN cc.lesson_title ~ '^Chapter [0-9]+' THEN 'Chapter format'
        WHEN cc.lesson_title ~ '^[0-9]+\.' THEN 'Numbered format'
        WHEN cc.lesson_title ~ '^Lesson [0-9]+' THEN 'Lesson format'
        WHEN cc.lesson_title ~ '^[0-9]+:' THEN 'Colon format'
        WHEN cc.lesson_title ~ '^[0-9]+ ' THEN 'Space format'
        ELSE 'Other format'
    END as title_pattern
FROM course_content cc
WHERE cc.course_id IN (SELECT course_id FROM courses_metadata WHERE status = 'published')
ORDER BY cc.course_id, cc.lesson_title
LIMIT 30;

-- 2. Count patterns by course
SELECT 
    cc.course_id,
    cm.course_title,
    COUNT(*) as total_lessons,
    COUNT(CASE WHEN cc.lesson_title ~ '^Chapter [0-9]+' THEN 1 END) as chapter_format,
    COUNT(CASE WHEN cc.lesson_title ~ '^[0-9]+\.' THEN 1 END) as numbered_format,
    COUNT(CASE WHEN cc.lesson_title ~ '^Lesson [0-9]+' THEN 1 END) as lesson_format,
    COUNT(CASE WHEN cc.lesson_title ~ '^[0-9]+:' THEN 1 END) as colon_format,
    COUNT(CASE WHEN cc.lesson_title ~ '^[0-9]+ ' THEN 1 END) as space_format,
    COUNT(CASE WHEN cc.lesson_title !~ '^(Chapter [0-9]+|[0-9]+\.|Lesson [0-9]+|[0-9]+:|[0-9]+ )' THEN 1 END) as other_format
FROM course_content cc
JOIN courses_metadata cm ON cc.course_id = cm.course_id
WHERE cm.status = 'published'
GROUP BY cc.course_id, cm.course_title
ORDER BY cc.course_id;

-- 3. Sample lesson titles by pattern
SELECT 
    'Chapter format' as pattern,
    cc.lesson_title
FROM course_content cc
WHERE cc.lesson_title ~ '^Chapter [0-9]+'
LIMIT 5

UNION ALL

SELECT 
    'Numbered format' as pattern,
    cc.lesson_title
FROM course_content cc
WHERE cc.lesson_title ~ '^[0-9]+\.'
LIMIT 5

UNION ALL

SELECT 
    'Lesson format' as pattern,
    cc.lesson_title
FROM course_content cc
WHERE cc.lesson_title ~ '^Lesson [0-9]+'
LIMIT 5

UNION ALL

SELECT 
    'Other format' as pattern,
    cc.lesson_title
FROM course_content cc
WHERE cc.lesson_title !~ '^(Chapter [0-9]+|[0-9]+\.|Lesson [0-9]+|[0-9]+:|[0-9]+ )'
LIMIT 5;
