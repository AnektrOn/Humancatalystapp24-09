-- PROPER DATABASE AUDIT
-- Let's see what's actually in your database tables

-- 1. Check what tables actually exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%course%'
ORDER BY table_name;

-- 2. Check the ACTUAL structure of course_structure table
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'course_structure'
ORDER BY ordinal_position;

-- 3. Check the ACTUAL structure of course_content table
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'course_content'
ORDER BY ordinal_position;

-- 4. Check the ACTUAL structure of course_description table
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'course_description'
ORDER BY ordinal_position;

-- 5. Check if course_structure table has ANY data
SELECT 
    'course_structure data count:' as info,
    COUNT(*) as total_rows
FROM course_structure;

-- 6. Check if course_content table has ANY data
SELECT 
    'course_content data count:' as info,
    COUNT(*) as total_rows
FROM course_content;

-- 7. Check if course_description table has ANY data
SELECT 
    'course_description data count:' as info,
    COUNT(*) as total_rows
FROM course_description;

-- 8. Sample data from course_structure (first 3 rows)
SELECT 
    'course_structure sample:' as info,
    *
FROM course_structure 
LIMIT 3;

-- 9. Sample data from course_content (first 3 rows)
SELECT 
    'course_content sample:' as info,
    *
FROM course_content 
LIMIT 3;

-- 10. Sample data from course_description (first 3 rows)
SELECT 
    'course_description sample:' as info,
    *
FROM course_description 
LIMIT 3;

-- 11. Check for foreign key relationships
SELECT 
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
AND tc.table_name IN ('course_structure', 'course_content', 'course_description');

-- 12. Check if the JOIN in the service will actually work
SELECT 
    'JOIN test:' as info,
    cm.course_id,
    cm.course_title,
    CASE WHEN cs.course_id IS NOT NULL THEN '✅ Has structure' ELSE '❌ No structure' END as has_structure,
    CASE WHEN cd.course_id IS NOT NULL THEN '✅ Has description' ELSE '❌ No description' END as has_description
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
LEFT JOIN course_description cd ON cm.course_id = cd.course_id
WHERE cm.status = 'published'
LIMIT 5;
