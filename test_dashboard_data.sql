-- Test script to verify dashboard data
-- Run this to see what data should be displayed

-- First, check what columns exist in profiles table
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
ORDER BY ordinal_position;

-- Check user profile (using only existing columns)
SELECT id, display_name, email, avatar_url
FROM profiles 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check user progress
SELECT user_id, total_xp, current_school, lessons_completed, chapters_completed
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check total published posts (lessons/chapters)
SELECT COUNT(*) as total_published_posts
FROM posts 
WHERE is_published = true;

-- Check videos watched
SELECT COUNT(*) as videos_watched
FROM video_watching_sessions 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check habits completed
SELECT COUNT(*) as habits_completed
FROM habit_logs 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126' AND completed = true;
