-- Simple Diagnostic Script
-- Let's check each step individually to find the issue

-- Step 1: Check if course_content table exists and has data
SELECT 'Step 1: course_content table check' as step;
SELECT COUNT(*) as total_records FROM course_content;

-- Step 2: Check if courses_metadata table exists and has data
SELECT 'Step 2: courses_metadata table check' as step;
SELECT COUNT(*) as total_courses FROM courses_metadata;

-- Step 3: Show current course_content data
SELECT 'Step 3: Current course_content data' as step;
SELECT 
    course_id,
    attached_to_course,
    COUNT(*) as lesson_count
FROM course_content 
GROUP BY course_id, attached_to_course
ORDER BY course_id;

-- Step 4: Show courses_metadata data
SELECT 'Step 4: courses_metadata data' as step;
SELECT 
    course_id,
    course_title
FROM courses_metadata
ORDER BY course_id;

-- Step 5: Check for orphaned records
SELECT 'Step 5: Orphaned records check' as step;
SELECT 
    cc.course_id,
    cc.attached_to_course,
    COUNT(*) as lesson_count
FROM course_content cc
LEFT JOIN courses_metadata cm ON cc.course_id = cm.course_id
WHERE cm.course_id IS NULL
GROUP BY cc.course_id, cc.attached_to_course;