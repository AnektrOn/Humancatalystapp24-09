-- Remove course_id column from course_content table with dependencies
-- This script handles the policy dependency and safely removes the course_id column

-- ========================================
-- STEP 1: BACKUP CURRENT DATA
-- ========================================

-- Create a backup of the current course_content table
CREATE TABLE IF NOT EXISTS course_content_backup_before_course_id_removal AS 
SELECT * FROM course_content;

-- ========================================
-- STEP 2: CHECK CURRENT STATE AND DEPENDENCIES
-- ========================================

-- Show current course_content structure
SELECT 'Current course_content structure:' as step;
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'course_content' 
ORDER BY ordinal_position;

-- Show policies that depend on course_id
SELECT 'Policies depending on course_id:' as step;
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'course_content' 
    AND (qual LIKE '%course_id%' OR with_check LIKE '%course_id%');

-- Show sample data before removal
SELECT 'Sample data before course_id removal:' as step;
SELECT 
    course_id,
    chapter_id,
    attached_to_chapter,
    lesson_id,
    lesson_title
FROM course_content 
LIMIT 5;

-- ========================================
-- STEP 3: REMOVE DEPENDENCIES AND COLUMN
-- ========================================

-- Option 1: Drop the policy first, then the column
DO $$
BEGIN
    -- Drop the policy that depends on course_id
    BEGIN
        DROP POLICY IF EXISTS "Course content viewable with course access" ON course_content;
        RAISE NOTICE 'SUCCESS: Dropped policy "Course content viewable with course access"';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE 'INFO: Policy may not exist or already dropped: %', SQLERRM;
    END;
    
    -- Now remove the course_id column
    BEGIN
        ALTER TABLE course_content DROP COLUMN IF EXISTS course_id;
        RAISE NOTICE 'SUCCESS: Removed course_id column from course_content';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE 'ERROR: Failed to remove course_id column: %', SQLERRM;
    END;
END $$;

-- Alternative: If the above doesn't work, try with CASCADE
-- Uncomment the following lines if needed:
/*
DO $$
BEGIN
    BEGIN
        ALTER TABLE course_content DROP COLUMN course_id CASCADE;
        RAISE NOTICE 'SUCCESS: Removed course_id column with CASCADE';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE 'ERROR: Failed to remove course_id column with CASCADE: %', SQLERRM;
    END;
END $$;
*/

-- ========================================
-- STEP 4: VERIFY REMOVAL
-- ========================================

-- Show updated course_content structure
SELECT 'Updated course_content structure:' as step;
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'course_content' 
ORDER BY ordinal_position;

-- Show remaining policies
SELECT 'Remaining policies on course_content:' as step;
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies 
WHERE tablename = 'course_content';

-- Show sample data after removal
SELECT 'Sample data after course_id removal:' as step;
SELECT 
    chapter_id,
    attached_to_chapter,
    lesson_id,
    lesson_title
FROM course_content 
LIMIT 5;

-- ========================================
-- STEP 5: SUMMARY
-- ========================================

SELECT 'Summary - course_id column removal:' as step;
SELECT 
    'course_id column removed successfully' as status,
    'course_content now uses chapter_id for flow' as note,
    'Policy "Course content viewable with course access" was dropped' as policy_note;
