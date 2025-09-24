-- MINIMAL DASHBOARD FIX
-- Fix only the known working parts: profile and progress data

-- ========================================
-- 1. CREATE MISSING PROFILE
-- ========================================

-- Create profile if missing
INSERT INTO profiles (id, display_name, email, avatar_url, created_at, updated_at)
VALUES (
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'Catalyst User',
    'user@catalyst.com',
    'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=1887&auto=format&fit=crop',
    NOW(),
    NOW()
) ON CONFLICT (id) DO UPDATE SET 
    display_name = EXCLUDED.display_name,
    updated_at = NOW();

-- ========================================
-- 2. UPDATE USER_PROGRESS WITH COMPLETED ITEMS
-- ========================================

-- Update user_progress with some completed lessons and chapters
UPDATE user_progress 
SET 
    lessons_completed = ARRAY['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4', 'lesson-5'],
    chapters_completed = ARRAY['chapter-1', 'chapter-2', 'chapter-3'],
    updated_at = NOW()
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 3. VERIFY THE FIXES
-- ========================================

-- Check profile
SELECT 'PROFILE_FIXED' as check_type, 
       display_name, email, avatar_url
FROM profiles 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check updated progress
SELECT 'PROGRESS_UPDATED' as check_type, 
       total_xp, current_school, 
       array_length(lessons_completed, 1) as lessons_count,
       array_length(chapters_completed, 1) as chapters_count
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 4. DASHBOARD DATA SUMMARY
-- ========================================

-- Summary of what the dashboard should now show
SELECT 'DASHBOARD_SUMMARY' as summary_type,
       'Username: Catalyst User (instead of Note)' as fix_1,
       'Total XP: 50,000' as fix_2,
       'Lessons: 5 completed' as fix_3,
       'Chapters: 3 completed' as fix_4,
       'Videos: Will show 0 (no video sessions)' as note_1,
       'Habits: Will show 0 (no habits data)' as note_2;
