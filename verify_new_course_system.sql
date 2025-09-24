-- Verification Script for New Course System
-- This script checks if all tables and data are properly set up

-- =====================================================
-- 1. CHECK TABLE EXISTENCE
-- =====================================================
SELECT 
    'Table Check' as check_type,
    table_name,
    CASE 
        WHEN table_name IS NOT NULL THEN '✅ EXISTS'
        ELSE '❌ MISSING'
    END as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'courses_metadata', 'course_structure', 'course_description', 'course_content',
    'user_lesson_progress', 'user_chapter_progress', 'user_course_progress', 'user_bookmarks'
)
ORDER BY table_name;

-- =====================================================
-- 2. CHECK RLS STATUS
-- =====================================================
SELECT 
    'RLS Check' as check_type,
    schemaname,
    tablename,
    CASE 
        WHEN rowsecurity THEN '✅ ENABLED'
        ELSE '❌ DISABLED'
    END as rls_status
FROM pg_tables 
WHERE tablename IN (
    'courses_metadata', 'course_structure', 'course_description', 'course_content',
    'user_lesson_progress', 'user_chapter_progress', 'user_course_progress', 'user_bookmarks'
)
ORDER BY tablename;

-- =====================================================
-- 3. CHECK INDEXES
-- =====================================================
SELECT 
    'Index Check' as check_type,
    indexname,
    tablename,
    '✅ EXISTS' as status
FROM pg_indexes 
WHERE tablename IN (
    'courses_metadata', 'course_structure', 'course_description', 'course_content',
    'user_lesson_progress', 'user_chapter_progress', 'user_course_progress', 'user_bookmarks'
)
ORDER BY tablename, indexname;

-- =====================================================
-- 4. CHECK TRIGGERS
-- =====================================================
SELECT 
    'Trigger Check' as check_type,
    trigger_name,
    event_object_table as table_name,
    '✅ EXISTS' as status
FROM information_schema.triggers 
WHERE event_object_table IN (
    'courses_metadata', 'course_structure', 'course_description', 'course_content',
    'user_lesson_progress', 'user_chapter_progress', 'user_course_progress'
)
ORDER BY event_object_table, trigger_name;

-- =====================================================
-- 5. CHECK FUNCTIONS
-- =====================================================
SELECT 
    'Function Check' as check_type,
    routine_name as function_name,
    '✅ EXISTS' as status
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN (
    'update_updated_at_column', 'update_chapter_progress', 'update_course_progress'
)
ORDER BY routine_name;

-- =====================================================
-- 6. CHECK DATA COUNTS
-- =====================================================

-- Course metadata count
SELECT 
    'Data Check' as check_type,
    'courses_metadata' as table_name,
    COUNT(*) as record_count,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅ HAS DATA'
        ELSE '⚠️ NO DATA'
    END as status
FROM courses_metadata;

-- Course structure count
SELECT 
    'Data Check' as check_type,
    'course_structure' as table_name,
    COUNT(*) as record_count,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅ HAS DATA'
        ELSE '⚠️ NO DATA'
    END as status
FROM course_structure;

-- Course description count
SELECT 
    'Data Check' as check_type,
    'course_description' as table_name,
    COUNT(*) as record_count,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅ HAS DATA'
        ELSE '⚠️ NO DATA'
    END as status
FROM course_description;

-- Course content count
SELECT 
    'Data Check' as check_type,
    'course_content' as table_name,
    COUNT(*) as record_count,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅ HAS DATA'
        ELSE '⚠️ NO DATA'
    END as status
FROM course_content;

-- =====================================================
-- 7. CHECK COURSE STRUCTURE INTEGRITY
-- =====================================================
SELECT 
    'Integrity Check' as check_type,
    cm.course_id,
    cm.course_title,
    CASE WHEN cs.id IS NOT NULL THEN '✅' ELSE '❌' END as has_structure,
    CASE WHEN cd.id IS NOT NULL THEN '✅' ELSE '❌' END as has_descriptions,
    COUNT(cc.id) as content_lessons,
    cs.chapter_count as expected_chapters
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
LEFT JOIN course_description cd ON cm.course_id = cd.course_id
LEFT JOIN course_content cc ON cm.course_id = cc.course_id
GROUP BY cm.course_id, cm.course_title, cs.id, cd.id, cs.chapter_count
ORDER BY cm.course_id;

-- =====================================================
-- 8. CHECK LESSON ID PATTERN
-- =====================================================
SELECT 
    'Lesson ID Pattern Check' as check_type,
    lesson_id,
    course_id,
    chapter_number,
    lesson_number,
    CASE 
        WHEN lesson_id = CONCAT(course_id, '-', chapter_number, '-', lesson_number) 
        THEN '✅ CORRECT PATTERN'
        ELSE '❌ INCORRECT PATTERN'
    END as pattern_status
FROM course_content
ORDER BY course_id, chapter_number, lesson_number;

-- =====================================================
-- 9. CHECK FOREIGN KEY RELATIONSHIPS
-- =====================================================
SELECT 
    'Foreign Key Check' as check_type,
    'course_structure -> courses_metadata' as relationship,
    COUNT(*) as valid_references,
    CASE 
        WHEN COUNT(*) = (SELECT COUNT(*) FROM course_structure) 
        THEN '✅ ALL VALID'
        ELSE '❌ BROKEN REFERENCES'
    END as status
FROM course_structure cs
INNER JOIN courses_metadata cm ON cs.course_id = cm.course_id;

SELECT 
    'Foreign Key Check' as check_type,
    'course_description -> courses_metadata' as relationship,
    COUNT(*) as valid_references,
    CASE 
        WHEN COUNT(*) = (SELECT COUNT(*) FROM course_description) 
        THEN '✅ ALL VALID'
        ELSE '❌ BROKEN REFERENCES'
    END as status
FROM course_description cd
INNER JOIN courses_metadata cm ON cd.course_id = cm.course_id;

SELECT 
    'Foreign Key Check' as check_type,
    'course_content -> courses_metadata' as relationship,
    COUNT(*) as valid_references,
    CASE 
        WHEN COUNT(*) = (SELECT COUNT(*) FROM course_content) 
        THEN '✅ ALL VALID'
        ELSE '❌ BROKEN REFERENCES'
    END as status
FROM course_content cc
INNER JOIN courses_metadata cm ON cc.course_id = cm.course_id;

-- =====================================================
-- 10. SAMPLE DATA PREVIEW
-- =====================================================
SELECT 
    'Sample Data Preview' as check_type,
    'Course Overview' as data_type,
    course_id,
    course_title,
    school_name,
    masterschool,
    status,
    difficulty_level
FROM courses_metadata
LIMIT 3;

SELECT 
    'Sample Data Preview' as check_type,
    'Course Content Sample' as data_type,
    lesson_id,
    lesson_title,
    key_terms_1,
    core_concepts_1
FROM course_content
ORDER BY course_id, chapter_number, lesson_number
LIMIT 5;
