-- Fix Course ID Foreign Key Issues
-- This script addresses the foreign key constraint problems between course_content and courses_metadata

-- ========================================
-- STEP 1: ANALYZE THE PROBLEM
-- ========================================

-- Check what course_id values exist in course_content
SELECT 'Course ID values in course_content:' as step;
SELECT 
    course_id,
    COUNT(*) as lesson_count,
    STRING_AGG(DISTINCT attached_to_course, ' | ') as attached_to_course_values
FROM course_content 
GROUP BY course_id
ORDER BY course_id;

-- Check what course_id values exist in courses_metadata
SELECT 'Course ID values in courses_metadata:' as step;
SELECT 
    course_id,
    course_title
FROM courses_metadata
ORDER BY course_id;

-- ========================================
-- STEP 2: FIND ORPHANED RECORDS
-- ========================================

-- Find course_content records with course_id that don't exist in courses_metadata
SELECT 'Orphaned course_content records (course_id not in courses_metadata):' as step;
SELECT 
    cc.course_id,
    cc.attached_to_course,
    COUNT(*) as lesson_count
FROM course_content cc
LEFT JOIN courses_metadata cm ON cc.course_id = cm.course_id
WHERE cm.course_id IS NULL
GROUP BY cc.course_id, cc.attached_to_course
ORDER BY cc.course_id;

-- ========================================
-- STEP 3: SUGGESTED FIXES
-- ========================================

-- Option 1: Update course_content.course_id to match courses_metadata.course_id
-- Based on the attached_to_course values, we can map them to the correct course_id

SELECT 'Suggested course_id mappings:' as step;
SELECT 
    cc.attached_to_course,
    cc.course_id as current_course_id,
    cm.course_id as correct_course_id,
    cm.course_title,
    COUNT(*) as lesson_count
FROM course_content cc
LEFT JOIN courses_metadata cm ON (
    -- Try to match by course title similarity
    cm.course_title ILIKE '%' || cc.attached_to_course || '%'
    OR cc.attached_to_course ILIKE '%' || cm.course_title || '%'
)
WHERE cc.attached_to_course IS NOT NULL
GROUP BY cc.attached_to_course, cc.course_id, cm.course_id, cm.course_title
ORDER BY cc.attached_to_course;

-- ========================================
-- STEP 4: MANUAL FIXES (COMMENTED OUT - UNCOMMENT WHEN READY)
-- ========================================

-- Uncomment and modify these UPDATE statements based on the results above

/*
-- Fix course_id for "The Shock Doctrine: The Rise of Disaster Capitalism"
UPDATE course_content 
SET course_id = (
    SELECT course_id 
    FROM courses_metadata 
    WHERE course_title ILIKE '%Shock Doctrine%'
    LIMIT 1
)
WHERE attached_to_course = 'The Shock Doctrine: The Rise of Disaster Capitalism';

-- Fix course_id for "The Politics of Ecstasy: Psychedelics, Consciousness, and Society"
UPDATE course_content 
SET course_id = (
    SELECT course_id 
    FROM courses_metadata 
    WHERE course_title ILIKE '%Politics of Ecstasy%'
    LIMIT 1
)
WHERE attached_to_course = 'The Politics of Ecstasy: Psychedelics, Consciousness, and Society';

-- Fix course_id for "The Evolution and Influence of the Attention Economy"
UPDATE course_content 
SET course_id = (
    SELECT course_id 
    FROM courses_metadata 
    WHERE course_title ILIKE '%Attention Economy%'
    LIMIT 1
)
WHERE attached_to_course = 'The Evolution and Influence of the Attention Economy';

-- Fix course_id for "1" (need to determine which course this should be)
UPDATE course_content 
SET course_id = (
    SELECT course_id 
    FROM courses_metadata 
    WHERE course_title ILIKE '%Disaster Capitalism%'  -- or whatever course "1" should be
    LIMIT 1
)
WHERE attached_to_course = '1';
*/

-- ========================================
-- STEP 5: ALTERNATIVE SOLUTION - DROP FOREIGN KEY CONSTRAINT
-- ========================================

-- If you want to keep the current course_id values and just remove the constraint:
/*
ALTER TABLE course_content DROP CONSTRAINT course_content_course_id_fkey;
*/

-- ========================================
-- STEP 6: VERIFICATION
-- ========================================

-- After fixing, verify there are no orphaned records
SELECT 'Verification - No orphaned records:' as step;
SELECT 
    COUNT(*) as orphaned_count
FROM course_content cc
LEFT JOIN courses_metadata cm ON cc.course_id = cm.course_id
WHERE cm.course_id IS NULL;

-- Show final course_content structure
SELECT 'Final course_content structure:' as step;
SELECT 
    course_id,
    COUNT(*) as lesson_count,
    STRING_AGG(DISTINCT attached_to_course, ' | ') as attached_to_course_values
FROM course_content 
GROUP BY course_id
ORDER BY course_id;
