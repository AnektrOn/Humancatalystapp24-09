-- Add sample data safely using only existing user IDs
-- Run this AFTER fixing the foreign key constraints

-- =====================================================
-- 1. CHECK WHAT USER IDS EXIST
-- =====================================================

-- First, let's see what user IDs actually exist
SELECT 
    id, 
    display_name, 
    email,
    created_at
FROM public.profiles 
ORDER BY created_at;

-- =====================================================
-- 2. ADD SAMPLE DATA USING ONLY EXISTING USER IDS
-- =====================================================

-- Clear any existing data first (optional)
-- DELETE FROM public.friends;
-- DELETE FROM public.followers;
-- DELETE FROM public.user_suggestions;

-- Insert sample friends data using ONLY the user IDs that exist
-- Based on our earlier test, we know these user IDs exist:
INSERT INTO public.friends (user_id, friend_id, status) VALUES
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'ae0f6daf-bb61-4a81-9f5d-4dc9625c52fe', 'accepted'),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'c7042511-cd30-4e5a-ad03-2644a940727a', 'accepted'),
('ae0f6daf-bb61-4a81-9f5d-4dc9625c52fe', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'accepted')
ON CONFLICT (user_id, friend_id) DO NOTHING;

-- Insert sample followers data using existing user IDs
INSERT INTO public.followers (follower_id, following_id) VALUES
('ae0f6daf-bb61-4a81-9f5d-4dc9625c52fe', '30d7e7b8-2f26-4079-ba98-9d2e9e974126'),
('c7042511-cd30-4e5a-ad03-2644a940727a', '30d7e7b8-2f26-4079-ba98-9d2e9e974126'),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'b235bdc3-c161-4916-852b-a8849e1e8a86')
ON CONFLICT (follower_id, following_id) DO NOTHING;

-- Insert sample user suggestions data using existing user IDs
INSERT INTO public.user_suggestions (user_id, suggested_user_id, reason, score) VALUES
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Mutual friends', 85),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'dc5619b4-12bf-4ac2-9479-051e727b974c', 'Similar interests', 72),
('ae0f6daf-bb61-4a81-9f5d-4dc9625c52fe', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'Location based', 68)
ON CONFLICT (user_id, suggested_user_id) DO NOTHING;

-- =====================================================
-- 3. VERIFY THE DATA WAS INSERTED
-- =====================================================

-- Check friends data
SELECT COUNT(*) as friends_count FROM public.friends;

-- Check followers data
SELECT COUNT(*) as followers_count FROM public.followers;

-- Check user suggestions data
SELECT COUNT(*) as suggestions_count FROM public.user_suggestions;
