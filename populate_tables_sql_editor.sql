-- Run this script in the Supabase SQL Editor
-- This will populate the missing courses_metadata and course_structure tables

-- First, let's see what we have in course_content
SELECT 
    attached_to_course,
    attached_to_chapter,
    COUNT(*) as lesson_count
FROM course_content 
GROUP BY attached_to_course, attached_to_chapter
ORDER BY attached_to_course, attached_to_chapter;

-- Create courses_metadata entries based on the courses found in course_content
INSERT INTO courses_metadata (course_id, course_title, course_description, school_name, masterschool, difficulty_level, topic, duration_hours, xp_threshold, status)
SELECT DISTINCT
    CAST(attached_to_course AS INTEGER) as course_id,
    CASE 
        WHEN attached_to_course = '1' THEN 'The Shock Doctrine: The Rise of Disaster Capitalism'
        WHEN attached_to_course = '2' THEN 'The Politics of Ecstasy: Psychedelics, Consciousness, and Society'
        WHEN attached_to_course = '3' THEN 'The Evolution and Influence of the Attention Economy'
        ELSE 'Course ' || attached_to_course
    END as course_title,
    CASE 
        WHEN attached_to_course = '1' THEN 'Explore Naomi Kleins groundbreaking analysis of economic shock therapy and disaster capitalism.'
        WHEN attached_to_course = '2' THEN 'Dive into Timothy Learys exploration of consciousness expansion and psychedelic experiences.'
        WHEN attached_to_course = '3' THEN 'Understand how attention has become a commodity in the modern economy.'
        ELSE 'A comprehensive course covering important topics.'
    END as course_description,
    'Critical Theory Institute' as school_name,
    'Ignition' as masterschool,
    'intermediate' as difficulty_level,
    'Political Science' as topic,
    12 as duration_hours,
    500 as xp_threshold,
    'published' as status
FROM course_content 
WHERE attached_to_course IS NOT NULL 
AND attached_to_course != ''
ON CONFLICT (course_id) DO NOTHING;

-- Create course_structure entries based on chapters found in course_content
INSERT INTO course_structure (course_id, chapter_id_1, chapter_id_2, chapter_id_3, chapter_id_4, chapter_id_5, chapter_title_1, chapter_title_2, chapter_title_3, chapter_title_4, chapter_title_5, chapter_count)
SELECT 
    CAST(attached_to_course AS INTEGER) as course_id,
    MAX(CASE WHEN row_number() OVER (PARTITION BY attached_to_course ORDER BY attached_to_chapter) = 1 THEN chapter_id END) as chapter_id_1,
    MAX(CASE WHEN row_number() OVER (PARTITION BY attached_to_course ORDER BY attached_to_chapter) = 2 THEN chapter_id END) as chapter_id_2,
    MAX(CASE WHEN row_number() OVER (PARTITION BY attached_to_course ORDER BY attached_to_chapter) = 3 THEN chapter_id END) as chapter_id_3,
    MAX(CASE WHEN row_number() OVER (PARTITION BY attached_to_course ORDER BY attached_to_chapter) = 4 THEN chapter_id END) as chapter_id_4,
    MAX(CASE WHEN row_number() OVER (PARTITION BY attached_to_course ORDER BY attached_to_chapter) = 5 THEN chapter_id END) as chapter_id_5,
    MAX(CASE WHEN row_number() OVER (PARTITION BY attached_to_course ORDER BY attached_to_chapter) = 1 THEN attached_to_chapter END) as chapter_title_1,
    MAX(CASE WHEN row_number() OVER (PARTITION BY attached_to_course ORDER BY attached_to_chapter) = 2 THEN attached_to_chapter END) as chapter_title_2,
    MAX(CASE WHEN row_number() OVER (PARTITION BY attached_to_course ORDER BY attached_to_chapter) = 3 THEN attached_to_chapter END) as chapter_title_3,
    MAX(CASE WHEN row_number() OVER (PARTITION BY attached_to_course ORDER BY attached_to_chapter) = 4 THEN attached_to_chapter END) as chapter_title_4,
    MAX(CASE WHEN row_number() OVER (PARTITION BY attached_to_course ORDER BY attached_to_chapter) = 5 THEN attached_to_chapter END) as chapter_title_5,
    COUNT(DISTINCT attached_to_chapter) as chapter_count
FROM (
    SELECT DISTINCT attached_to_course, attached_to_chapter, chapter_id
    FROM course_content 
    WHERE attached_to_course IS NOT NULL 
    AND attached_to_course != ''
) subquery
GROUP BY attached_to_course
ON CONFLICT (course_id) DO NOTHING;

-- Verify the results
SELECT 'courses_metadata' as table_name, COUNT(*) as count FROM courses_metadata
UNION ALL
SELECT 'course_structure' as table_name, COUNT(*) as count FROM course_structure
UNION ALL
SELECT 'course_content' as table_name, COUNT(*) as count FROM course_content;
