-- RECOVER ALL 69 POSTS
-- This script will restore all your posts

-- First, get your current user ID
SELECT id, email, full_name FROM auth.users LIMIT 5;

-- Then run this script with your user ID (replace USER_ID_HERE with your actual ID)
-- This script contains all 69 posts from your original collection

-- The complete script is in: complete_69_posts_fixed.sql
-- Just replace the user_id in that file with your current user ID

-- Quick recovery command:
-- 1. Copy the content from complete_69_posts_fixed.sql
-- 2. Replace '30d7e7b8-2f26-4079-ba98-9d2e9e974126' with your user ID
-- 3. Run the script

-- After recovery, verify with:
SELECT COUNT(*) as total_posts FROM posts;
SELECT level as school, COUNT(*) as count FROM posts GROUP BY level ORDER BY level;
