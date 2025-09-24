-- Fix foreign key constraint names to match what Supabase expects
-- The ! syntax requires specific constraint names

-- =====================================================
-- 1. DROP EXISTING FOREIGN KEY CONSTRAINTS
-- =====================================================

-- Drop existing foreign keys from friends table
ALTER TABLE public.friends DROP CONSTRAINT IF EXISTS friends_user_id_fkey;
ALTER TABLE public.friends DROP CONSTRAINT IF EXISTS friends_friend_id_fkey;

-- Drop existing foreign keys from followers table  
ALTER TABLE public.followers DROP CONSTRAINT IF EXISTS followers_follower_id_fkey;
ALTER TABLE public.followers DROP CONSTRAINT IF EXISTS followers_following_id_fkey;

-- Drop existing foreign keys from user_suggestions table
ALTER TABLE public.user_suggestions DROP CONSTRAINT IF EXISTS user_suggestions_user_id_fkey;
ALTER TABLE public.user_suggestions DROP CONSTRAINT IF EXISTS user_suggestions_suggested_user_id_fkey;

-- =====================================================
-- 2. RECREATE FOREIGN KEY CONSTRAINTS WITH CORRECT NAMES
-- =====================================================

-- Friends table foreign keys
ALTER TABLE public.friends 
ADD CONSTRAINT friends_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.friends 
ADD CONSTRAINT friends_friend_id_fkey 
FOREIGN KEY (friend_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- Followers table foreign keys
ALTER TABLE public.followers 
ADD CONSTRAINT followers_follower_id_fkey 
FOREIGN KEY (follower_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.followers 
ADD CONSTRAINT followers_following_id_fkey 
FOREIGN KEY (following_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- User suggestions table foreign keys
ALTER TABLE public.user_suggestions 
ADD CONSTRAINT user_suggestions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.user_suggestions 
ADD CONSTRAINT user_suggestions_suggested_user_id_fkey 
FOREIGN KEY (suggested_user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- =====================================================
-- 3. VERIFY THE CONSTRAINTS WERE CREATED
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
