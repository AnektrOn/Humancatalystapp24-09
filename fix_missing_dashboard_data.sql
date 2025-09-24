-- FIX MISSING DASHBOARD DATA
-- Create missing data to make the dashboard work properly

-- ========================================
-- 1. CREATE MISSING PROFILE
-- ========================================

-- Check if profile exists
SELECT 'PROFILE_CHECK' as action, 
       CASE WHEN EXISTS(SELECT 1 FROM profiles WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126') 
            THEN 'EXISTS' ELSE 'MISSING' END as status;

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
-- 2. ADD SAMPLE HABIT LOGS
-- ========================================

-- Check if habits table exists and has data
SELECT 'HABITS_CHECK' as action, COUNT(*) as total_habits FROM habits;

-- Add sample habit logs for the user
INSERT INTO habit_logs (user_id, habit_id, completed, completed_at, created_at)
VALUES 
    ('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 
     (SELECT id FROM habits LIMIT 1), 
     true, NOW(), NOW()),
    ('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 
     (SELECT id FROM habits LIMIT 1 OFFSET 1), 
     true, NOW() - INTERVAL '1 day', NOW()),
    ('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 
     (SELECT id FROM habits LIMIT 1 OFFSET 2), 
     true, NOW() - INTERVAL '2 days', NOW())
ON CONFLICT DO NOTHING;

-- ========================================
-- 3. ADD SAMPLE VIDEO SESSIONS
-- ========================================

-- Add sample video watching sessions
INSERT INTO video_watching_sessions (user_id, video_id, watch_duration_seconds, completed_at, created_at)
VALUES 
    ('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 
     (SELECT id FROM posts WHERE is_published = true LIMIT 1), 
     1800, NOW(), NOW()),
    ('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 
     (SELECT id FROM posts WHERE is_published = true LIMIT 1 OFFSET 1), 
     2400, NOW() - INTERVAL '1 day', NOW()),
    ('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 
     (SELECT id FROM posts WHERE is_published = true LIMIT 1 OFFSET 2), 
     1200, NOW() - INTERVAL '2 days', NOW())
ON CONFLICT DO NOTHING;

-- ========================================
-- 4. UPDATE USER_PROGRESS WITH COMPLETED ITEMS
-- ========================================

-- Update user_progress with some completed lessons and chapters
UPDATE user_progress 
SET 
    lessons_completed = ARRAY['lesson-1', 'lesson-2', 'lesson-3'],
    chapters_completed = ARRAY['chapter-1', 'chapter-2'],
    updated_at = NOW()
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- ========================================
-- 5. VERIFY THE FIXES
-- ========================================

-- Check profile
SELECT 'PROFILE_FIXED' as check_type, 
       display_name, email, avatar_url
FROM profiles 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check habit logs
SELECT 'HABIT_LOGS_FIXED' as check_type, COUNT(*) as total_habits
FROM habit_logs 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check video sessions
SELECT 'VIDEO_SESSIONS_FIXED' as check_type, COUNT(*) as total_videos
FROM video_watching_sessions 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check updated progress
SELECT 'PROGRESS_UPDATED' as check_type, 
       total_xp, current_school, 
       array_length(lessons_completed, 1) as lessons_count,
       array_length(chapters_completed, 1) as chapters_count
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
