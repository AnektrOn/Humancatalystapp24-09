-- Convert Old Structure to New Structure
-- This will fix the mismatch between old and new database formats

-- 1. First, let's see what we're working with
SELECT 
    'Current structure mismatch:' as info,
    COUNT(*) as courses_in_old_structure,
    (SELECT COUNT(*) FROM course_content) as lessons_in_new_content
FROM course_structure;

-- 2. Create new chapters in course_structure based on old chapter_title_X format
-- We'll add the missing chapter_id column and populate it properly
INSERT INTO course_structure (course_id, chapter_id, chapter_title, chapter_number, chapter_description)
SELECT 
    cs.course_id,
    'ch' || generate_series(1, cs.chapter_count) as chapter_id,
    CASE 
        WHEN generate_series(1, cs.chapter_count) = 1 THEN cs.chapter_title_1
        WHEN generate_series(1, cs.chapter_count) = 2 THEN cs.chapter_title_2
        WHEN generate_series(1, cs.chapter_count) = 3 THEN cs.chapter_title_3
        WHEN generate_series(1, cs.chapter_count) = 4 THEN cs.chapter_title_4
        WHEN generate_series(1, cs.chapter_count) = 5 THEN cs.chapter_title_5
        ELSE 'Chapter ' || generate_series(1, cs.chapter_count)
    END as chapter_title,
    generate_series(1, cs.chapter_count) as chapter_number,
    'Chapter ' || generate_series(1, cs.chapter_count) || ' content' as chapter_description
FROM course_structure cs
WHERE cs.chapter_count > 0
ON CONFLICT (course_id, chapter_id) DO NOTHING;

-- 3. Update course_content to use proper chapter_id values
-- Map chapter_number to the new chapter_id format
UPDATE course_content 
SET chapter_id = 'ch' || chapter_number::text
WHERE chapter_id IS NULL OR chapter_id = '';

-- 4. Clean up any malformed chapter_id values (like "baaf3234\n")
UPDATE course_content 
SET chapter_id = 'ch' || chapter_number::text
WHERE chapter_id !~ '^ch[0-9]+$';

-- 5. Verify the fix - check relationships
SELECT 
    'After fix - relationships:' as info,
    COUNT(DISTINCT cc.course_id) as courses_with_content,
    COUNT(DISTINCT cc.chapter_id) as unique_chapters_in_content,
    COUNT(DISTINCT cs.chapter_id) as unique_chapters_in_structure,
    COUNT(cc.lesson_id) as total_lessons
FROM course_content cc
LEFT JOIN course_structure cs ON cc.course_id = cs.course_id AND cc.chapter_id = cs.chapter_id;

-- 6. Check that all lessons now have matching chapters
SELECT 
    'Lessons with chapters:' as info,
    COUNT(*) as total_lessons,
    COUNT(CASE WHEN cs.chapter_id IS NOT NULL THEN 1 END) as lessons_with_chapters,
    COUNT(CASE WHEN cs.chapter_id IS NULL THEN 1 END) as orphaned_lessons
FROM course_content cc
LEFT JOIN course_structure cs ON cc.course_id = cs.course_id AND cc.chapter_id = cs.chapter_id;

-- 7. Sample of the new structure
SELECT 
    'New chapter structure:' as info,
    cs.course_id,
    cs.chapter_id,
    cs.chapter_title,
    cs.chapter_number,
    COUNT(cc.lesson_id) as lesson_count
FROM course_structure cs
LEFT JOIN course_content cc ON cs.course_id = cc.course_id AND cs.chapter_id = cc.chapter_id
WHERE cs.chapter_id LIKE 'ch%'
GROUP BY cs.course_id, cs.chapter_id, cs.chapter_title, cs.chapter_number
ORDER BY cs.course_id, cs.chapter_number
LIMIT 10;

-- 8. Check for any remaining issues
SELECT 
    'Remaining issues:' as info,
    cc.course_id,
    cc.chapter_id,
    cc.lesson_title,
    'Chapter not found in course_structure' as issue
FROM course_content cc
LEFT JOIN course_structure cs ON cc.course_id = cs.course_id AND cc.chapter_id = cs.chapter_id
WHERE cs.chapter_id IS NULL
LIMIT 5;
