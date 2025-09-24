-- Debug: Check newly added courses and their status
-- Run this to see what status your courses have

-- 1. Check all courses and their status
SELECT 
    course_id,
    course_title,
    status,
    masterschool,
    created_at,
    xp_threshold
FROM courses_metadata 
ORDER BY created_at DESC 
LIMIT 10;

-- 2. Check status distribution
SELECT 
    status,
    COUNT(*) as count
FROM courses_metadata 
GROUP BY status;

-- 3. Check if any courses are not published
SELECT 
    course_id,
    course_title,
    status,
    masterschool
FROM courses_metadata 
WHERE status != 'published'
ORDER BY created_at DESC;

-- 4. Check for required related data
SELECT 
    cm.course_id,
    cm.course_title,
    cm.status,
    CASE 
        WHEN cs.course_id IS NULL THEN 'Missing course_structure'
        WHEN cd.course_id IS NULL THEN 'Missing course_description'
        ELSE 'Complete'
    END as data_status
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
LEFT JOIN course_description cd ON cm.course_id = cd.course_id
ORDER BY cm.created_at DESC
LIMIT 10;
