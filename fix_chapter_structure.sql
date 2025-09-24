-- Fix: Common chapter structure issues
-- Run these after identifying the issue with debug_chapter_structure.sql

-- SCENARIO 1: Missing chapters in course_structure table
-- If you have courses but no chapters, you need to add them:
/*
INSERT INTO course_structure (course_id, chapter_id, chapter_title, chapter_number, chapter_description)
VALUES 
    (1, 'ch1', 'Chapter 1: Introduction', 1, 'Introduction to the course'),
    (1, 'ch2', 'Chapter 2: Advanced Topics', 2, 'Deep dive into advanced concepts');
*/

-- SCENARIO 2: Missing course_content (lessons) for chapters
-- If chapters exist but have no lessons:
/*
INSERT INTO course_content (course_id, chapter_id, lesson_id, lesson_title, lesson_number, lesson_content)
VALUES 
    (1, 'ch1', 'lesson1', 'First Lesson', 1, '{"hook": "Welcome to the course", "key_terms": ["term1", "term2"], "core_concepts": ["concept1", "concept2"]}'),
    (1, 'ch1', 'lesson2', 'Second Lesson', 2, '{"hook": "Building on basics", "key_terms": ["term3", "term4"], "core_concepts": ["concept3", "concept4"]}');
*/

-- SCENARIO 3: Wrong chapter_id format or missing chapter_id
-- If your course_content table still uses chapter_number instead of chapter_id:
/*
-- First, check if you need to update chapter_id based on chapter_number
UPDATE course_content 
SET chapter_id = CONCAT('ch', chapter_number::text)
WHERE chapter_id IS NULL AND chapter_number IS NOT NULL;
*/

-- SCENARIO 4: Orphaned lessons (lessons without matching chapters)
-- Find and fix lessons that point to non-existent chapters:
SELECT 
    cc.lesson_id,
    cc.lesson_title,
    cc.chapter_id,
    'Orphaned lesson - chapter does not exist' as issue
FROM course_content cc
LEFT JOIN course_structure cs ON cc.chapter_id = cs.chapter_id
WHERE cs.chapter_id IS NULL;

-- SCENARIO 5: Create missing chapters for existing lessons
-- If you have lessons but missing chapters, create the chapters:
/*
INSERT INTO course_structure (course_id, chapter_id, chapter_title, chapter_number, chapter_description)
SELECT DISTINCT 
    cc.course_id,
    cc.chapter_id,
    CONCAT('Chapter ', COALESCE(NULLIF(regexp_replace(cc.chapter_id, '[^0-9]', '', 'g'), ''), '1')),
    COALESCE(NULLIF(regexp_replace(cc.chapter_id, '[^0-9]', '', 'g'), '')::int, 1),
    'Auto-generated chapter description'
FROM course_content cc
LEFT JOIN course_structure cs ON cc.chapter_id = cs.chapter_id
WHERE cs.chapter_id IS NULL;
*/

-- VERIFICATION: Check that everything is properly linked
SELECT 
    cm.course_title,
    COUNT(DISTINCT cs.chapter_id) as chapter_count,
    COUNT(cc.lesson_id) as lesson_count,
    STRING_AGG(DISTINCT cs.chapter_title, ', ') as chapter_titles
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
LEFT JOIN course_content cc ON cs.chapter_id = cc.chapter_id
WHERE cm.status = 'published'
GROUP BY cm.course_id, cm.course_title
ORDER BY cm.course_id;
