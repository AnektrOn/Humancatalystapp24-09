-- Perfect Course Flow Queries
-- These queries implement the ideal user flow: courses → chapters → lessons
-- Using the new database structure without course_id foreign key

-- ========================================
-- QUERY 1: GET ALL COURSES (Course Selection)
-- ========================================

-- Get all available courses with metadata
SELECT 
    cm.course_id,
    cm.course_title,
    cm.course_description,
    cm.school_name,
    cm.masterschool,
    cm.difficulty_level,
    cm.topic,
    cm.duration_hours,
    cm.xp_threshold,
    cm.status,
    cm.created_at,
    -- Count chapters for this course
    COUNT(DISTINCT CASE 
        WHEN cs.chapter_id_1 IS NOT NULL THEN cs.chapter_id_1
        WHEN cs.chapter_id_2 IS NOT NULL THEN cs.chapter_id_2
        WHEN cs.chapter_id_3 IS NOT NULL THEN cs.chapter_id_3
        WHEN cs.chapter_id_4 IS NOT NULL THEN cs.chapter_id_4
        WHEN cs.chapter_id_5 IS NOT NULL THEN cs.chapter_id_5
    END) as chapter_count,
    -- Count total lessons for this course
    COUNT(DISTINCT cc.lesson_id) as total_lessons
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
LEFT JOIN course_content cc ON (
    cc.chapter_id = cs.chapter_id_1 OR 
    cc.chapter_id = cs.chapter_id_2 OR 
    cc.chapter_id = cs.chapter_id_3 OR 
    cc.chapter_id = cs.chapter_id_4 OR 
    cc.chapter_id = cs.chapter_id_5
)
WHERE cm.status = 'published'
GROUP BY cm.course_id, cm.course_title, cm.course_description, cm.school_name, 
         cm.masterschool, cm.difficulty_level, cm.topic, cm.duration_hours, 
         cm.xp_threshold, cm.status, cm.created_at
ORDER BY cm.created_at DESC;

-- ========================================
-- QUERY 2: GET CHAPTERS FOR A COURSE (Chapter Selection)
-- ========================================

-- Get all chapters for a specific course
-- Replace :course_id with actual course_id when using
WITH course_chapters AS (
    SELECT 
        cs.course_id,
        cm.course_title,
        cs.chapter_id_1 as chapter_id,
        cs.chapter_title_1 as chapter_title,
        1 as chapter_order
    FROM course_structure cs
    JOIN courses_metadata cm ON cs.course_id = cm.course_id
    WHERE cs.course_id = 1  -- Replace with actual course_id
        AND cs.chapter_id_1 IS NOT NULL

    UNION ALL

    SELECT 
        cs.course_id,
        cm.course_title,
        cs.chapter_id_2 as chapter_id,
        cs.chapter_title_2 as chapter_title,
        2 as chapter_order
    FROM course_structure cs
    JOIN courses_metadata cm ON cs.course_id = cm.course_id
    WHERE cs.course_id = 1  -- Replace with actual course_id
        AND cs.chapter_id_2 IS NOT NULL

    UNION ALL

    SELECT 
        cs.course_id,
        cm.course_title,
        cs.chapter_id_3 as chapter_id,
        cs.chapter_title_3 as chapter_title,
        3 as chapter_order
    FROM course_structure cs
    JOIN courses_metadata cm ON cs.course_id = cm.course_id
    WHERE cs.course_id = 1  -- Replace with actual course_id
        AND cs.chapter_id_3 IS NOT NULL

    UNION ALL

    SELECT 
        cs.course_id,
        cm.course_title,
        cs.chapter_id_4 as chapter_id,
        cs.chapter_title_4 as chapter_title,
        4 as chapter_order
    FROM course_structure cs
    JOIN courses_metadata cm ON cs.course_id = cm.course_id
    WHERE cs.course_id = 1  -- Replace with actual course_id
        AND cs.chapter_id_4 IS NOT NULL

    UNION ALL

    SELECT 
        cs.course_id,
        cm.course_title,
        cs.chapter_id_5 as chapter_id,
        cs.chapter_title_5 as chapter_title,
        5 as chapter_order
    FROM course_structure cs
    JOIN courses_metadata cm ON cs.course_id = cm.course_id
    WHERE cs.course_id = 1  -- Replace with actual course_id
        AND cs.chapter_id_5 IS NOT NULL
)
SELECT 
    cc.course_id,
    cc.course_title,
    cc.chapter_id,
    cc.chapter_title,
    cc.chapter_order,
    -- Count lessons in this chapter
    COUNT(DISTINCT lesson_content.lesson_id) as lesson_count,
    -- Get lesson titles for preview
    STRING_AGG(DISTINCT lesson_content.lesson_title, ' | ' ORDER BY lesson_content.lesson_title) as lesson_titles
FROM course_chapters cc
LEFT JOIN course_content lesson_content ON cc.chapter_id = lesson_content.chapter_id
GROUP BY cc.course_id, cc.course_title, cc.chapter_id, cc.chapter_title, cc.chapter_order
ORDER BY cc.chapter_order;

-- ========================================
-- QUERY 3: GET LESSONS FOR A CHAPTER (Lesson Display)
-- ========================================

-- Get all lessons for a specific chapter
-- Replace :chapter_id with actual chapter_id when using
SELECT 
    cc.lesson_id,
    cc.lesson_title,
    cc.lesson_content,
    cc.attached_to_chapter,
    cc.chapter_id,
    cs.course_id,
    cm.course_title,
    cm.school_name,
    cm.masterschool,
    cm.difficulty_level,
    -- Get chapter title from course_structure
    CASE 
        WHEN cc.chapter_id = cs.chapter_id_1 THEN cs.chapter_title_1
        WHEN cc.chapter_id = cs.chapter_id_2 THEN cs.chapter_title_2
        WHEN cc.chapter_id = cs.chapter_id_3 THEN cs.chapter_title_3
        WHEN cc.chapter_id = cs.chapter_id_4 THEN cs.chapter_title_4
        WHEN cc.chapter_id = cs.chapter_id_5 THEN cs.chapter_title_5
    END as chapter_title,
    -- Get chapter order
    CASE 
        WHEN cc.chapter_id = cs.chapter_id_1 THEN 1
        WHEN cc.chapter_id = cs.chapter_id_2 THEN 2
        WHEN cc.chapter_id = cs.chapter_id_3 THEN 3
        WHEN cc.chapter_id = cs.chapter_id_4 THEN 4
        WHEN cc.chapter_id = cs.chapter_id_5 THEN 5
    END as chapter_order
FROM course_content cc
JOIN course_structure cs ON (
    cc.chapter_id = cs.chapter_id_1 OR 
    cc.chapter_id = cs.chapter_id_2 OR 
    cc.chapter_id = cs.chapter_id_3 OR 
    cc.chapter_id = cs.chapter_id_4 OR 
    cc.chapter_id = cs.chapter_id_5
)
JOIN courses_metadata cm ON cs.course_id = cm.course_id
WHERE cc.chapter_id = 'your-chapter-id-here'  -- Replace with actual chapter_id
ORDER BY 
    CASE 
        WHEN cc.chapter_id = cs.chapter_id_1 THEN 1
        WHEN cc.chapter_id = cs.chapter_id_2 THEN 2
        WHEN cc.chapter_id = cs.chapter_id_3 THEN 3
        WHEN cc.chapter_id = cs.chapter_id_4 THEN 4
        WHEN cc.chapter_id = cs.chapter_id_5 THEN 5
    END,
    cc.lesson_id;

-- ========================================
-- QUERY 4: GET COURSE PROGRESS (User Progress)
-- ========================================

-- Get user progress for a specific course
-- Replace :user_id and :course_id with actual values
SELECT 
    cm.course_id,
    cm.course_title,
    -- Total chapters
    COUNT(DISTINCT CASE 
        WHEN cs.chapter_id_1 IS NOT NULL THEN cs.chapter_id_1
        WHEN cs.chapter_id_2 IS NOT NULL THEN cs.chapter_id_2
        WHEN cs.chapter_id_3 IS NOT NULL THEN cs.chapter_id_3
        WHEN cs.chapter_id_4 IS NOT NULL THEN cs.chapter_id_4
        WHEN cs.chapter_id_5 IS NOT NULL THEN cs.chapter_id_5
    END) as total_chapters,
    -- Total lessons
    COUNT(DISTINCT cc.lesson_id) as total_lessons,
    -- Completed lessons (you'll need to add a user_progress table)
    COUNT(DISTINCT CASE 
        WHEN up.completed = true THEN cc.lesson_id 
    END) as completed_lessons,
    -- Progress percentage
    CASE 
        WHEN COUNT(DISTINCT cc.lesson_id) > 0 
        THEN ROUND((COUNT(DISTINCT CASE WHEN up.completed = true THEN cc.lesson_id END)::DECIMAL / COUNT(DISTINCT cc.lesson_id)) * 100, 2)
        ELSE 0
    END as progress_percentage
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
LEFT JOIN course_content cc ON (
    cc.chapter_id = cs.chapter_id_1 OR 
    cc.chapter_id = cs.chapter_id_2 OR 
    cc.chapter_id = cs.chapter_id_3 OR 
    cc.chapter_id = cs.chapter_id_4 OR 
    cc.chapter_id = cs.chapter_id_5
)
LEFT JOIN user_course_progress up ON cc.lesson_id = up.lesson_id AND up.user_id = 'your-user-id-here'  -- Replace with actual user_id
WHERE cm.course_id = 1  -- Replace with actual course_id
GROUP BY cm.course_id, cm.course_title;

-- ========================================
-- QUERY 5: SEARCH COURSES (Course Search)
-- ========================================

-- Search courses by title, topic, or school
-- Replace :search_term with actual search term
SELECT 
    cm.course_id,
    cm.course_title,
    cm.course_description,
    cm.school_name,
    cm.masterschool,
    cm.difficulty_level,
    cm.topic,
    cm.duration_hours,
    cm.xp_threshold,
    -- Count chapters and lessons
    COUNT(DISTINCT CASE 
        WHEN cs.chapter_id_1 IS NOT NULL THEN cs.chapter_id_1
        WHEN cs.chapter_id_2 IS NOT NULL THEN cs.chapter_id_2
        WHEN cs.chapter_id_3 IS NOT NULL THEN cs.chapter_id_3
        WHEN cs.chapter_id_4 IS NOT NULL THEN cs.chapter_id_4
        WHEN cs.chapter_id_5 IS NOT NULL THEN cs.chapter_id_5
    END) as chapter_count,
    COUNT(DISTINCT cc.lesson_id) as total_lessons
FROM courses_metadata cm
LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
LEFT JOIN course_content cc ON (
    cc.chapter_id = cs.chapter_id_1 OR 
    cc.chapter_id = cs.chapter_id_2 OR 
    cc.chapter_id = cs.chapter_id_3 OR 
    cc.chapter_id = cs.chapter_id_4 OR 
    cc.chapter_id = cs.chapter_id_5
)
WHERE cm.status = 'published'
    AND (
        cm.course_title ILIKE '%search-term%' OR
        cm.course_description ILIKE '%search-term%' OR
        cm.topic ILIKE '%search-term%' OR
        cm.school_name ILIKE '%search-term%' OR
        cm.masterschool ILIKE '%search-term%'
    )
GROUP BY cm.course_id, cm.course_title, cm.course_description, cm.school_name, 
         cm.masterschool, cm.difficulty_level, cm.topic, cm.duration_hours, 
         cm.xp_threshold
ORDER BY 
    CASE 
        WHEN cm.course_title ILIKE '%search-term%' THEN 1
        WHEN cm.topic ILIKE '%search-term%' THEN 2
        WHEN cm.course_description ILIKE '%search-term%' THEN 3
        ELSE 4
    END,
    cm.created_at DESC;
