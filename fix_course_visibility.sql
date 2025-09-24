-- Fix: Update course status to make them visible
-- This will help you make your newly added courses visible

-- 1. Update all draft courses to published (if you want them visible)
-- UNCOMMENT the line below if you want to publish all draft courses:
-- UPDATE courses_metadata SET status = 'published' WHERE status = 'draft' OR status IS NULL;

-- 2. Update specific course by title (safer approach)
-- Replace 'Your Course Title' with the actual course title:
-- UPDATE courses_metadata SET status = 'published' WHERE course_title = 'Your Course Title';

-- 3. Update specific course by ID (if you know the course_id)
-- Replace 123 with your actual course_id:
-- UPDATE courses_metadata SET status = 'published' WHERE course_id = 123;

-- 4. Check what will be updated before running
SELECT 
    course_id,
    course_title,
    status,
    masterschool,
    'Would be updated to published' as action
FROM courses_metadata 
WHERE status != 'published' OR status IS NULL;

-- 5. Verify courses have required data
SELECT 
    cm.course_id,
    cm.course_title,
    cm.status,
    CASE 
        WHEN cs.course_id IS NULL THEN '❌ Missing course_structure'
        WHEN cd.course_id IS NULL THEN '❌ Missing course_description'  
        WHEN cc.course_id IS NULL THEN '❌ Missing course_content'
        ELSE '✅ Complete'
    END as data_status
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
LEFT JOIN course_description cd ON cm.course_id = cd.course_id
LEFT JOIN course_content cc ON cm.course_id = cc.course_id
WHERE cm.status != 'published' OR cm.status IS NULL
ORDER BY cm.created_at DESC;
