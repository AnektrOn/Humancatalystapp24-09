-- Fix: Generate missing chapters in course_structure table
-- This will create chapters based on your existing course_content data

-- 1. First, let's see what chapters are missing
SELECT 
    'Missing chapters for course_id: ' || cc.course_id as issue,
    COUNT(DISTINCT cc.chapter_id) as unique_chapters_in_content,
    STRING_AGG(DISTINCT cc.chapter_id, ', ') as chapter_ids_in_content
FROM course_content cc
LEFT JOIN course_structure cs ON cc.course_id = cs.course_id AND cc.chapter_id = cs.chapter_id
WHERE cs.chapter_id IS NULL
GROUP BY cc.course_id;

-- 2. Create missing chapters in course_structure table
-- This will generate chapters based on your existing course_content data
INSERT INTO course_structure (course_id, chapter_id, chapter_title, chapter_number, chapter_description)
SELECT DISTINCT
    cc.course_id,
    cc.chapter_id,
    -- Generate a chapter title based on chapter_id or create a generic one
    CASE 
        WHEN cc.chapter_id ~ '^[0-9]+$' THEN 'Chapter ' || cc.chapter_id
        WHEN cc.chapter_id ~ '^ch[0-9]+$' THEN 'Chapter ' || substring(cc.chapter_id from 3)
        WHEN cc.chapter_id ~ '^chapter[0-9]+$' THEN 'Chapter ' || substring(cc.chapter_id from 8)
        ELSE 'Chapter ' || cc.chapter_id
    END as chapter_title,
    -- Extract chapter number from chapter_id
    CASE 
        WHEN cc.chapter_id ~ '^[0-9]+$' THEN cc.chapter_id::int
        WHEN cc.chapter_id ~ '^ch[0-9]+$' THEN substring(cc.chapter_id from 3)::int
        WHEN cc.chapter_id ~ '^chapter[0-9]+$' THEN substring(cc.chapter_id from 8)::int
        ELSE 1
    END as chapter_number,
    -- Generate a description
    'Chapter content for ' || 
    CASE 
        WHEN cc.chapter_id ~ '^[0-9]+$' THEN 'Chapter ' || cc.chapter_id
        WHEN cc.chapter_id ~ '^ch[0-9]+$' THEN 'Chapter ' || substring(cc.chapter_id from 3)
        WHEN cc.chapter_id ~ '^chapter[0-9]+$' THEN 'Chapter ' || substring(cc.chapter_id from 8)
        ELSE 'Chapter ' || cc.chapter_id
    END as chapter_description
FROM course_content cc
LEFT JOIN course_structure cs ON cc.course_id = cs.course_id AND cc.chapter_id = cs.chapter_id
WHERE cs.chapter_id IS NULL
ON CONFLICT (course_id, chapter_id) DO NOTHING;

-- 3. Verify the fix - check that all chapters now exist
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

-- 4. Check for any remaining orphaned lessons
SELECT 
    cc.course_id,
    cc.chapter_id,
    cc.lesson_title,
    'Still orphaned - chapter not created' as status
FROM course_content cc
LEFT JOIN course_structure cs ON cc.course_id = cs.course_id AND cc.chapter_id = cs.chapter_id
WHERE cs.chapter_id IS NULL;

-- 5. Sample of what was created
SELECT 
    cs.course_id,
    cs.chapter_id,
    cs.chapter_title,
    cs.chapter_number,
    cs.chapter_description
FROM course_structure cs
WHERE cs.course_id IN (SELECT course_id FROM courses_metadata WHERE status = 'published')
ORDER BY cs.course_id, cs.chapter_number;
