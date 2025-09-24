-- Debug: Why courses are failing to load
-- Let's check what's actually happening

-- 1. Check if course_description table exists
SELECT 
    'Table existence check:' as info,
    EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'course_description'
    ) as course_description_exists;

-- 2. Check if course_description has any data
SELECT 
    'course_description data count:' as info,
    COUNT(*) as total_rows
FROM course_description;

-- 3. Check if courses_metadata has published courses
SELECT 
    'Published courses count:' as info,
    COUNT(*) as total_published_courses
FROM courses_metadata 
WHERE status = 'published';

-- 4. Check if course_structure has data for published courses
SELECT 
    'Course structure for published courses:' as info,
    COUNT(*) as courses_with_structure
FROM course_structure cs
JOIN courses_metadata cm ON cs.course_id = cm.course_id
WHERE cm.status = 'published';

-- 5. Sample of what we're trying to fetch
SELECT 
    'Sample course data:' as info,
    cm.course_id,
    cm.course_title,
    cm.status,
    CASE WHEN cs.course_id IS NOT NULL THEN '✅ Has structure' ELSE '❌ No structure' END as has_structure,
    CASE WHEN cd.course_id IS NOT NULL THEN '✅ Has description' ELSE '❌ No description' END as has_description
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
LEFT JOIN course_description cd ON cm.course_id = cd.course_id
WHERE cm.status = 'published'
LIMIT 3;

-- 6. Check for any errors in the data
SELECT 
    'Potential data issues:' as info,
    cm.course_id,
    cm.course_title,
    CASE 
        WHEN cs.course_id IS NULL THEN 'Missing course_structure'
        WHEN cd.course_id IS NULL THEN 'Missing course_description'
        ELSE 'All good'
    END as issue
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
LEFT JOIN course_description cd ON cm.course_id = cd.course_id
WHERE cm.status = 'published'
AND (cs.course_id IS NULL OR cd.course_id IS NULL)
LIMIT 5;
