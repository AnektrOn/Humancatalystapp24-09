-- Create Course Flow Functions
-- These functions support the minimalist frontend with perfect database integration

-- ========================================
-- FUNCTION 1: Get Courses with Counts
-- ========================================

CREATE OR REPLACE FUNCTION get_courses_with_counts()
RETURNS TABLE (
    course_id INTEGER,
    course_title VARCHAR,
    course_description TEXT,
    school_name VARCHAR,
    masterschool VARCHAR,
    difficulty_level VARCHAR,
    topic VARCHAR,
    duration_hours INTEGER,
    xp_threshold INTEGER,
    status VARCHAR,
    created_at TIMESTAMPTZ,
    chapter_count BIGINT,
    total_lessons BIGINT
) AS $$
BEGIN
    RETURN QUERY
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
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- FUNCTION 2: Get Chapters for Course
-- ========================================

CREATE OR REPLACE FUNCTION get_chapters_for_course(course_id_param INTEGER)
RETURNS TABLE (
    course_id INTEGER,
    course_title VARCHAR,
    chapter_id VARCHAR,
    chapter_title VARCHAR,
    chapter_order INTEGER,
    lesson_count BIGINT,
    lesson_titles TEXT
) AS $$
BEGIN
    RETURN QUERY
    WITH course_chapters AS (
        SELECT 
            cs.course_id,
            cm.course_title,
            cs.chapter_id_1 as chapter_id,
            cs.chapter_title_1 as chapter_title,
            1 as chapter_order
        FROM course_structure cs
        JOIN courses_metadata cm ON cs.course_id = cm.course_id
        WHERE cs.course_id = course_id_param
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
        WHERE cs.course_id = course_id_param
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
        WHERE cs.course_id = course_id_param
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
        WHERE cs.course_id = course_id_param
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
        WHERE cs.course_id = course_id_param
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
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- FUNCTION 3: Get Lessons for Chapter
-- ========================================

CREATE OR REPLACE FUNCTION get_lessons_for_chapter(chapter_id_param VARCHAR)
RETURNS TABLE (
    lesson_id VARCHAR,
    lesson_title VARCHAR,
    lesson_content TEXT,
    attached_to_chapter VARCHAR,
    chapter_id VARCHAR,
    course_id INTEGER,
    course_title VARCHAR,
    school_name VARCHAR,
    masterschool VARCHAR,
    difficulty_level VARCHAR,
    chapter_title VARCHAR,
    chapter_order INTEGER
) AS $$
BEGIN
    RETURN QUERY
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
    WHERE cc.chapter_id = chapter_id_param
    ORDER BY 
        CASE 
            WHEN cc.chapter_id = cs.chapter_id_1 THEN 1
            WHEN cc.chapter_id = cs.chapter_id_2 THEN 2
            WHEN cc.chapter_id = cs.chapter_id_3 THEN 3
            WHEN cc.chapter_id = cs.chapter_id_4 THEN 4
            WHEN cc.chapter_id = cs.chapter_id_5 THEN 5
        END,
        cc.lesson_id;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- FUNCTION 4: Search Courses
-- ========================================

CREATE OR REPLACE FUNCTION search_courses(search_term_param VARCHAR)
RETURNS TABLE (
    course_id INTEGER,
    course_title VARCHAR,
    course_description TEXT,
    school_name VARCHAR,
    masterschool VARCHAR,
    difficulty_level VARCHAR,
    topic VARCHAR,
    duration_hours INTEGER,
    xp_threshold INTEGER,
    chapter_count BIGINT,
    total_lessons BIGINT,
    relevance_score INTEGER
) AS $$
BEGIN
    RETURN QUERY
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
        COUNT(DISTINCT cc.lesson_id) as total_lessons,
        -- Calculate relevance score
        CASE 
            WHEN cm.course_title ILIKE '%' || search_term_param || '%' THEN 4
            WHEN cm.topic ILIKE '%' || search_term_param || '%' THEN 3
            WHEN cm.course_description ILIKE '%' || search_term_param || '%' THEN 2
            WHEN cm.school_name ILIKE '%' || search_term_param || '%' THEN 1
            WHEN cm.masterschool ILIKE '%' || search_term_param || '%' THEN 1
            ELSE 0
        END as relevance_score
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
            cm.course_title ILIKE '%' || search_term_param || '%' OR
            cm.course_description ILIKE '%' || search_term_param || '%' OR
            cm.topic ILIKE '%' || search_term_param || '%' OR
            cm.school_name ILIKE '%' || search_term_param || '%' OR
            cm.masterschool ILIKE '%' || search_term_param || '%'
        )
    GROUP BY cm.course_id, cm.course_title, cm.course_description, cm.school_name, 
             cm.masterschool, cm.difficulty_level, cm.topic, cm.duration_hours, 
             cm.xp_threshold
    ORDER BY 
        CASE 
            WHEN cm.course_title ILIKE '%' || search_term_param || '%' THEN 4
            WHEN cm.topic ILIKE '%' || search_term_param || '%' THEN 3
            WHEN cm.course_description ILIKE '%' || search_term_param || '%' THEN 2
            WHEN cm.school_name ILIKE '%' || search_term_param || '%' THEN 1
            WHEN cm.masterschool ILIKE '%' || search_term_param || '%' THEN 1
            ELSE 0
        END DESC,
        cm.created_at DESC;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- FUNCTION 5: Get Course Progress
-- ========================================

CREATE OR REPLACE FUNCTION get_course_progress(user_id_param UUID, course_id_param INTEGER)
RETURNS TABLE (
    course_id INTEGER,
    course_title VARCHAR,
    total_chapters BIGINT,
    total_lessons BIGINT,
    completed_lessons BIGINT,
    progress_percentage DECIMAL
) AS $$
BEGIN
    RETURN QUERY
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
    LEFT JOIN user_course_progress up ON cc.lesson_id = up.lesson_id AND up.user_id = user_id_param
    WHERE cm.course_id = course_id_param
    GROUP BY cm.course_id, cm.course_title;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- GRANT PERMISSIONS
-- ========================================

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION get_courses_with_counts() TO authenticated;
GRANT EXECUTE ON FUNCTION get_chapters_for_course(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_lessons_for_chapter(VARCHAR) TO authenticated;
GRANT EXECUTE ON FUNCTION search_courses(VARCHAR) TO authenticated;
GRANT EXECUTE ON FUNCTION get_course_progress(UUID, INTEGER) TO authenticated;
