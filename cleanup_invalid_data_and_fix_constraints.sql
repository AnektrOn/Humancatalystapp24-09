-- Clean up invalid data and fix foreign key constraints
-- This will resolve the foreign key constraint violations

-- =====================================================
-- 1. CLEAN UP INVALID DATA
-- =====================================================

-- Delete records with invalid user IDs from friends table
DELETE FROM public.friends 
WHERE user_id NOT IN (
    SELECT id FROM public.profiles
) OR friend_id NOT IN (
    SELECT id FROM public.profiles
);

-- Delete records with invalid user IDs from followers table
DELETE FROM public.followers 
WHERE follower_id NOT IN (
    SELECT id FROM public.profiles
) OR following_id NOT IN (
    SELECT id FROM public.profiles
);

-- Delete records with invalid user IDs from user_suggestions table
DELETE FROM public.user_suggestions 
WHERE user_id NOT IN (
    SELECT id FROM public.profiles
) OR suggested_user_id NOT IN (
    SELECT id FROM public.profiles
);

-- =====================================================
-- 2. FIX FOREIGN KEY CONSTRAINTS
-- =====================================================

-- Drop existing foreign key constraints
ALTER TABLE public.friends DROP CONSTRAINT IF EXISTS friends_user_id_fkey;
ALTER TABLE public.friends DROP CONSTRAINT IF EXISTS friends_friend_id_fkey;
ALTER TABLE public.followers DROP CONSTRAINT IF EXISTS followers_follower_id_fkey;
ALTER TABLE public.followers DROP CONSTRAINT IF EXISTS followers_following_id_fkey;
ALTER TABLE public.user_suggestions DROP CONSTRAINT IF EXISTS user_suggestions_user_id_fkey;
ALTER TABLE public.user_suggestions DROP CONSTRAINT IF EXISTS user_suggestions_suggested_user_id_fkey;

-- Recreate foreign key constraints with correct names
ALTER TABLE public.friends 
ADD CONSTRAINT friends_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.friends 
ADD CONSTRAINT friends_friend_id_fkey 
FOREIGN KEY (friend_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.followers 
ADD CONSTRAINT followers_follower_id_fkey 
FOREIGN KEY (follower_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.followers 
ADD CONSTRAINT followers_following_id_fkey 
FOREIGN KEY (following_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.user_suggestions 
ADD CONSTRAINT user_suggestions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.user_suggestions 
ADD CONSTRAINT user_suggestions_suggested_user_id_fkey 
FOREIGN KEY (suggested_user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- =====================================================
-- 3. ADD SAMPLE DATA WITH VALID USER IDS
-- =====================================================

-- Insert sample friends data using only valid user IDs
INSERT INTO public.friends (user_id, friend_id, status) VALUES
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'ae0f6daf-bb61-4a81-9f5d-4dc9625c52fe', 'accepted'),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'c7042511-cd30-4e5a-ad03-2644a940727a', 'accepted'),
('ae0f6daf-bb61-4a81-9f5d-4dc9625c52fe', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'accepted'),
('b235bdc3-c161-4916-852b-a8849e1e8a86', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'accepted')
ON CONFLICT (user_id, friend_id) DO NOTHING;

-- Insert sample followers data using only valid user IDs
INSERT INTO public.followers (follower_id, following_id) VALUES
('ae0f6daf-bb61-4a81-9f5d-4dc9625c52fe', '30d7e7b8-2f26-4079-ba98-9d2e9e974126'),
('c7042511-cd30-4e5a-ad03-2644a940727a', '30d7e7b8-2f26-4079-ba98-9d2e9e974126'),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'b235bdc3-c161-4916-852b-a8849e1e8a86'),
('dc5619b4-12bf-4ac2-9479-051e727b974c', '30d7e7b8-2f26-4079-ba98-9d2e9e974126')
ON CONFLICT (follower_id, following_id) DO NOTHING;

-- Insert sample user suggestions data using only valid user IDs
INSERT INTO public.user_suggestions (user_id, suggested_user_id, reason, score) VALUES
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Mutual friends', 85),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'dc5619b4-12bf-4ac2-9479-051e727b974c', 'Similar interests', 72),
('ae0f6daf-bb61-4a81-9f5d-4dc9625c52fe', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'Location based', 68),
('c7042511-cd30-4e5a-ad03-2644a940727a', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Common connections', 75)
ON CONFLICT (user_id, suggested_user_id) DO NOTHING;

-- =====================================================
-- 4. VERIFY THE FIX
-- =====================================================

-- Check that all foreign key constraints exist with correct names
SELECT
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    tc.constraint_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
AND tc.table_name IN ('friends', 'followers', 'user_suggestions')
ORDER BY tc.table_name, kcu.column_name;

-- Check data counts
SELECT 'friends' as table_name, COUNT(*) as record_count FROM public.friends
UNION ALL
SELECT 'followers' as table_name, COUNT(*) as record_count FROM public.followers
UNION ALL
SELECT 'user_suggestions' as table_name, COUNT(*) as record_count FROM public.user_suggestions;
