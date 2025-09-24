-- ========================================
-- QUICK DATABASE STATE CHECK
-- ========================================
-- Run this first to see what's currently in the database

-- Check total posts count
SELECT COUNT(*) as total_posts FROM posts;

-- Check published posts
SELECT COUNT(*) as published_posts FROM posts WHERE is_published = true;

-- Check posts by level
SELECT 
    COALESCE(level, 'no_level') as level,
    COUNT(*) as post_count
FROM posts 
GROUP BY level
ORDER BY level;

-- Check posts with missing data
SELECT 
    COUNT(*) as posts_with_missing_data
FROM posts 
WHERE is_published = true 
  AND (level IS NULL OR level = '' OR difficulty IS NULL OR xp_reward IS NULL);

-- Check user_progress table
SELECT COUNT(*) as user_progress_records FROM user_progress;

-- Check specific user
SELECT 
    user_id,
    total_xp,
    current_school
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check RLS policies
SELECT 
    policyname,
    cmd,
    qual
FROM pg_policies 
WHERE tablename = 'user_progress';

-- Show a few sample posts
SELECT 
    id,
    title,
    level,
    difficulty,
    xp_reward,
    is_published,
    youtube_id IS NOT NULL as has_video
FROM posts 
WHERE is_published = true
ORDER BY created_at DESC
LIMIT 10;
