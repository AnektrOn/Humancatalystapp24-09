-- Extract Chapters from Lesson Titles
-- This script will analyze lesson titles to create proper chapter structure

-- 1. First, let's see what patterns exist in lesson titles
SELECT DISTINCT
    cc.course_id,
    cc.lesson_title,
    -- Try to extract chapter info from lesson title
    CASE 
        WHEN cc.lesson_title ~ '^Chapter [0-9]+' THEN 'Chapter format'
        WHEN cc.lesson_title ~ '^[0-9]+\.' THEN 'Numbered format'
        WHEN cc.lesson_title ~ '^Lesson [0-9]+' THEN 'Lesson format'
        WHEN cc.lesson_title ~ '^[0-9]+:' THEN 'Colon format'
        ELSE 'Other format'
    END as title_pattern,
    -- Extract potential chapter number
    CASE 
        WHEN cc.lesson_title ~ '^Chapter ([0-9]+)' THEN substring(cc.lesson_title from '^Chapter ([0-9]+)')
        WHEN cc.lesson_title ~ '^([0-9]+)\.' THEN substring(cc.lesson_title from '^([0-9]+)\.')
        WHEN cc.lesson_title ~ '^Lesson ([0-9]+)' THEN substring(cc.lesson_title from '^Lesson ([0-9]+)')
        WHEN cc.lesson_title ~ '^([0-9]+):' THEN substring(cc.lesson_title from '^([0-9]+):')
        ELSE NULL
    END as extracted_chapter_number
FROM course_content cc
WHERE cc.course_id IN (SELECT course_id FROM courses_metadata WHERE status = 'published')
ORDER BY cc.course_id, cc.lesson_title
LIMIT 20;

-- 2. Group lessons by potential chapter and create chapter structure
WITH lesson_chapters AS (
    SELECT DISTINCT
        cc.course_id,
        -- Extract chapter number from lesson title
        CASE 
            WHEN cc.lesson_title ~ '^Chapter ([0-9]+)' THEN substring(cc.lesson_title from '^Chapter ([0-9]+)')
            WHEN cc.lesson_title ~ '^([0-9]+)\.' THEN substring(cc.lesson_title from '^([0-9]+)\.')
            WHEN cc.lesson_title ~ '^Lesson ([0-9]+)' THEN substring(cc.lesson_title from '^Lesson ([0-9]+)')
            WHEN cc.lesson_title ~ '^([0-9]+):' THEN substring(cc.lesson_title from '^([0-9]+):')
            ELSE '1'  -- Default to chapter 1 if no pattern found
        END as chapter_number,
        -- Create chapter_id
        'ch' || CASE 
            WHEN cc.lesson_title ~ '^Chapter ([0-9]+)' THEN substring(cc.lesson_title from '^Chapter ([0-9]+)')
            WHEN cc.lesson_title ~ '^([0-9]+)\.' THEN substring(cc.lesson_title from '^([0-9]+)\.')
            WHEN cc.lesson_title ~ '^Lesson ([0-9]+)' THEN substring(cc.lesson_title from '^Lesson ([0-9]+)')
            WHEN cc.lesson_title ~ '^([0-9]+):' THEN substring(cc.lesson_title from '^([0-9]+):')
            ELSE '1'
        END as chapter_id,
        -- Get first lesson title as chapter title
        MIN(cc.lesson_title) as first_lesson_title
    FROM course_content cc
    WHERE cc.course_id IN (SELECT course_id FROM courses_metadata WHERE status = 'published')
    GROUP BY cc.course_id, 
        CASE 
            WHEN cc.lesson_title ~ '^Chapter ([0-9]+)' THEN substring(cc.lesson_title from '^Chapter ([0-9]+)')
            WHEN cc.lesson_title ~ '^([0-9]+)\.' THEN substring(cc.lesson_title from '^([0-9]+)\.')
            WHEN cc.lesson_title ~ '^Lesson ([0-9]+)' THEN substring(cc.lesson_title from '^Lesson ([0-9]+)')
            WHEN cc.lesson_title ~ '^([0-9]+):' THEN substring(cc.lesson_title from '^([0-9]+):')
            ELSE '1'
        END
)
-- 3. Insert chapters into course_structure
INSERT INTO course_structure (course_id, chapter_id, chapter_title, chapter_number, chapter_description)
SELECT 
    lc.course_id,
    lc.chapter_id,
    'Chapter ' || lc.chapter_number as chapter_title,
    lc.chapter_number::int as chapter_number,
    'Chapter ' || lc.chapter_number || ' - ' || lc.first_lesson_title as chapter_description
FROM lesson_chapters lc
ON CONFLICT (course_id, chapter_id) DO NOTHING;

-- 4. Update course_content to use the new chapter_id
UPDATE course_content 
SET chapter_id = 'ch' || CASE 
    WHEN lesson_title ~ '^Chapter ([0-9]+)' THEN substring(lesson_title from '^Chapter ([0-9]+)')
    WHEN lesson_title ~ '^([0-9]+)\.' THEN substring(lesson_title from '^([0-9]+)\.')
    WHEN lesson_title ~ '^Lesson ([0-9]+)' THEN substring(lesson_title from '^Lesson ([0-9]+)')
    WHEN lesson_title ~ '^([0-9]+):' THEN substring(lesson_title from '^([0-9]+):')
    ELSE '1'
END
WHERE course_id IN (SELECT course_id FROM courses_metadata WHERE status = 'published');

-- 5. Verify the fix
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

-- 6. Check for any remaining orphaned lessons
SELECT 
    cc.course_id,
    cc.lesson_title,
    cc.chapter_id,
    'Still orphaned' as status
FROM course_content cc
LEFT JOIN course_structure cs ON cc.course_id = cs.course_id AND cc.chapter_id = cs.chapter_id
WHERE cs.chapter_id IS NULL;
