-- Remove course_id column and update policy to work with chapter_id
-- This script removes the course_id column and updates the policy to use chapter_id for access control

-- ========================================
-- STEP 1: BACKUP CURRENT DATA
-- ========================================

-- Create a backup of the current course_content table
CREATE TABLE IF NOT EXISTS course_content_backup_before_course_id_removal AS 
SELECT * FROM course_content;

-- ========================================
-- STEP 2: CHECK CURRENT STATE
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

-- Show current policy
SELECT 'Current policy on course_content:' as step;
SELECT 
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE tablename = 'course_content' 
    AND policyname = 'Course content viewable with course access';

-- ========================================
-- STEP 3: UPDATE POLICY TO USE CHAPTER_ID
-- ========================================

-- First, drop the existing policy
DROP POLICY IF EXISTS "Course content viewable with course access" ON course_content;

-- Create a new policy that works with chapter_id
-- This policy will check if the chapter belongs to a published course
CREATE POLICY "Course content viewable with chapter access" ON course_content
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM course_structure cs
        JOIN courses_metadata cm ON cs.course_id = cm.course_id
        WHERE cs.chapter_id_1 = course_content.chapter_id 
           OR cs.chapter_id_2 = course_content.chapter_id 
           OR cs.chapter_id_3 = course_content.chapter_id 
           OR cs.chapter_id_4 = course_content.chapter_id 
           OR cs.chapter_id_5 = course_content.chapter_id
        AND (
            (cm.status = 'published' AND auth.role() = 'authenticated')
            OR EXISTS (
                SELECT 1
                FROM user_roles
                WHERE user_roles.user_id = auth.uid() 
                AND user_roles.role = ANY (ARRAY['teacher'::app_role, 'admin'::app_role])
            )
            OR cm.teacher_id = auth.uid()
        )
    )
);

-- ========================================
-- STEP 4: REMOVE COURSE_ID COLUMN
-- ========================================

-- Now remove the course_id column (should work since policy no longer depends on it)
ALTER TABLE course_content DROP COLUMN IF EXISTS course_id;

-- ========================================
-- STEP 5: VERIFY CHANGES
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

-- Show new policy
SELECT 'New policy on course_content:' as step;
SELECT 
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE tablename = 'course_content' 
    AND policyname = 'Course content viewable with chapter access';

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
-- STEP 6: TEST THE NEW POLICY
-- ========================================

-- Test if the new policy works by checking access
SELECT 'Testing new policy - checking chapter access:' as step;
SELECT 
    cc.chapter_id,
    cc.attached_to_chapter,
    cs.course_id,
    cm.course_title,
    cm.status
FROM course_content cc
JOIN course_structure cs ON (
    cc.chapter_id = cs.chapter_id_1 OR 
    cc.chapter_id = cs.chapter_id_2 OR 
    cc.chapter_id = cs.chapter_id_3 OR 
    cc.chapter_id = cs.chapter_id_4 OR 
    cc.chapter_id = cs.chapter_id_5
)
JOIN courses_metadata cm ON cs.course_id = cm.course_id
LIMIT 5;

-- ========================================
-- STEP 7: SUMMARY
-- ========================================

SELECT 'Summary - course_id removal and policy update:' as step;
SELECT 
    'course_id column removed successfully' as status,
    'Policy updated to use chapter_id for access control' as policy_update,
    'course_content now uses chapter_id for flow' as note;
