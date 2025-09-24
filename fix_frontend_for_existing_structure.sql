-- Better Solution: Adapt Frontend to Existing Structure
-- Instead of restructuring 10k courses, let's make the frontend work with what you have

-- 1. Check your current efficient structure
SELECT 
    'Current efficient structure:' as info,
    COUNT(*) as total_courses,
    SUM(chapter_count) as total_chapters,
    (SELECT COUNT(*) FROM course_content) as total_lessons
FROM course_structure;

-- 2. Your current structure is actually well-designed for performance:
-- - course_structure: Denormalized with chapter_title_1, chapter_title_2, etc.
-- - course_content: Individual lesson records with chapter_number
-- - This avoids JOINs and is very fast for reading

-- 3. The issue is the frontend expects chapter_id relationships
-- But you have a more efficient denormalized structure

-- 4. Check what the frontend actually needs
SELECT 
    'Frontend needs this structure:' as info,
    cs.course_id,
    cs.chapter_count,
    cs.chapter_title_1,
    cs.chapter_title_2,
    cs.chapter_title_3,
    COUNT(cc.lesson_id) as lessons_in_course
FROM course_structure cs
LEFT JOIN course_content cc ON cs.course_id = cc.course_id
WHERE cs.course_id IN (SELECT course_id FROM courses_metadata WHERE status = 'published')
GROUP BY cs.course_id, cs.chapter_count, cs.chapter_title_1, cs.chapter_title_2, cs.chapter_title_3
ORDER BY cs.course_id
LIMIT 5;

-- 5. Your data is already perfectly structured for the frontend
-- Just need to update the frontend code to use:
-- - course_structure.chapter_title_X instead of looking for chapter_id
-- - course_content.chapter_number for lesson ordering
-- - No need for complex JOINs
