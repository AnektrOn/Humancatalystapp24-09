-- Check if posts were created successfully
-- Run this in Supabase SQL Editor to verify the data

-- Check all posts
SELECT 
  id,
  title,
  content,
  user_id,
  likes_count,
  comments_count,
  is_public,
  is_published,
  created_at
FROM posts
ORDER BY created_at DESC;

-- Check posts with profile information
SELECT 
  p.id,
  p.title,
  p.content,
  p.user_id,
  p.likes_count,
  p.comments_count,
  p.is_public,
  p.is_published,
  p.created_at,
  pr.display_name,
  pr.first_name,
  pr.last_name
FROM posts p
LEFT JOIN profiles pr ON p.user_id = pr.id
ORDER BY p.created_at DESC;

-- Check if your user profile exists
SELECT 
  id,
  display_name,
  first_name,
  last_name,
  email
FROM profiles
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Count total posts
SELECT COUNT(*) as total_posts FROM posts;

-- Count public posts
SELECT COUNT(*) as public_posts FROM posts WHERE is_public = true; 