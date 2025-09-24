-- Verify Course Database Setup
-- This script checks if the database schema and data are properly set up

-- Check if tables exist
SELECT 
    table_name,
    CASE 
        WHEN table_name IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('courses', 'chapters', 'lessons', 'user_course_progress')
ORDER BY table_name;

-- Check if RLS is enabled
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE tablename IN ('courses', 'chapters', 'lessons', 'user_course_progress')
ORDER BY tablename;

-- Check if indexes exist
SELECT 
    indexname,
    tablename,
    CASE 
        WHEN indexname IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM pg_indexes 
WHERE tablename IN ('courses', 'chapters', 'lessons', 'user_course_progress')
ORDER BY tablename, indexname;

-- Check course data
SELECT 
    'Course Data' as check_type,
    COUNT(*) as count,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅ DATA EXISTS'
        ELSE '❌ NO DATA'
    END as status
FROM courses;

-- Check chapter data
SELECT 
    'Chapter Data' as check_type,
    COUNT(*) as count,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅ DATA EXISTS'
        ELSE '❌ NO DATA'
    END as status
FROM chapters;

-- Check lesson data
SELECT 
    'Lesson Data' as check_type,
    COUNT(*) as count,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅ DATA EXISTS'
        ELSE '❌ NO DATA'
    END as status
FROM lessons;

-- Check complete course structure
SELECT 
    c.title as course_title,
    c.school_name,
    COUNT(DISTINCT ch.id) as chapter_count,
    COUNT(l.id) as lesson_count
FROM courses c
LEFT JOIN chapters ch ON c.course_id = ch.course_id
LEFT JOIN lessons l ON ch.id = l.chapter_id
GROUP BY c.id, c.title, c.school_name;

-- Check chapter details
SELECT 
    ch.chapter_number,
    ch.title as chapter_title,
    COUNT(l.id) as lesson_count
FROM chapters ch
LEFT JOIN lessons l ON ch.id = l.chapter_id
WHERE ch.course_id = 1
GROUP BY ch.id, ch.chapter_number, ch.title
ORDER BY ch.chapter_number;

-- Check if triggers exist
SELECT 
    trigger_name,
    event_object_table as table_name,
    CASE 
        WHEN trigger_name IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM information_schema.triggers 
WHERE event_object_table IN ('courses', 'chapters', 'lessons', 'user_course_progress')
ORDER BY event_object_table, trigger_name;
