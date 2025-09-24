-- Debug why new course isn't showing in frontend
-- Run this in Supabase SQL Editor to check the issue

-- 1. Check all courses in courses_metadata
SELECT 
    course_id,
    course_title,
    masterschool,
    status,
    created_at
FROM courses_metadata 
ORDER BY course_id DESC;

-- 2. Check if course has required related tables
SELECT 
    cm.course_id,
    cm.course_title,
    cm.status,
    CASE WHEN cs.course_id IS NOT NULL THEN 'YES' ELSE 'NO' END as has_structure,
    CASE WHEN cd.course_id IS NOT NULL THEN 'YES' ELSE 'NO' END as has_description,
    COUNT(cc.lesson_id) as content_count
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
LEFT JOIN course_description cd ON cm.course_id = cd.course_id
LEFT JOIN course_content cc ON cm.course_id = cc.course_id
GROUP BY cm.course_id, cm.course_title, cm.status, cs.course_id, cd.course_id
ORDER BY cm.course_id DESC;

-- 3. Check the specific course you just added (replace X with your course ID)
-- SELECT * FROM courses_metadata WHERE course_id = X;

-- 4. Check if the courseServiceNew is filtering by status
SELECT 
    course_id,
    course_title,
    status,
    masterschool
FROM courses_metadata 
WHERE status = 'published'
ORDER BY course_id DESC;

-- 5. Check user progress table exists for testing
SELECT 
    u.email,
    up.total_xp
FROM auth.users u
LEFT JOIN user_progress up ON u.id = up.user_id
LIMIT 1;
