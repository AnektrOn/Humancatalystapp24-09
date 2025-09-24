-- RECREATE POSTS SCRIPT
-- This will recreate your posts

-- First, let's see what users exist
SELECT id, email, full_name FROM auth.users LIMIT 5;

-- Then we can recreate posts for the users
-- Replace 'USER_ID_HERE' with your actual user ID

-- Example post recreation (replace with your actual posts)
INSERT INTO posts (id, user_id, content, image_url, video_url, likes_count, comments_count, shares_count, is_public, tags, created_at, updated_at) VALUES
-- Add your posts here - replace the content with your actual posts
-- Example:
-- (gen_random_uuid(), 'USER_ID_HERE', 'Your first post content here', NULL, NULL, 0, 0, 0, true, ARRAY['tag1', 'tag2'], NOW(), NOW()),
-- (gen_random_uuid(), 'USER_ID_HERE', 'Your second post content here', NULL, NULL, 0, 0, 0, true, ARRAY['tag1'], NOW(), NOW());

-- After you add your posts, run this to see them:
SELECT id, content, created_at FROM posts ORDER BY created_at DESC;
