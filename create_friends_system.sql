-- ========================================
-- CREATE FRIENDS SYSTEM TABLES
-- ========================================
-- This script creates the friends, followers, and following tables

-- ========================================
-- 1. CREATE FRIENDS TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS public.friends (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    friend_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'blocked')),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    UNIQUE(user_id, friend_id)
);

-- ========================================
-- 2. CREATE FOLLOWERS TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS public.followers (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    follower_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    following_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT now(),
    UNIQUE(follower_id, following_id)
);

-- ========================================
-- 3. CREATE USER SUGGESTIONS TABLE
-- ========================================

CREATE TABLE IF NOT EXISTS public.user_suggestions (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    suggested_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    reason text NOT NULL DEFAULT 'similar_interests',
    score integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    UNIQUE(user_id, suggested_user_id)
);

-- ========================================
-- 4. CREATE INDEXES FOR PERFORMANCE
-- ========================================

CREATE INDEX IF NOT EXISTS idx_friends_user_id ON public.friends(user_id);
CREATE INDEX IF NOT EXISTS idx_friends_friend_id ON public.friends(friend_id);
CREATE INDEX IF NOT EXISTS idx_friends_status ON public.friends(status);

CREATE INDEX IF NOT EXISTS idx_followers_follower_id ON public.followers(follower_id);
CREATE INDEX IF NOT EXISTS idx_followers_following_id ON public.followers(following_id);

CREATE INDEX IF NOT EXISTS idx_user_suggestions_user_id ON public.user_suggestions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_suggestions_score ON public.user_suggestions(score);

-- ========================================
-- 5. ENABLE RLS AND CREATE POLICIES
-- ========================================

-- Enable RLS on friends
ALTER TABLE public.friends ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own friends" ON public.friends
    FOR SELECT USING (auth.uid() = user_id OR auth.uid() = friend_id);

CREATE POLICY "Users can insert friend requests" ON public.friends
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own friend requests" ON public.friends
    FOR UPDATE USING (auth.uid() = user_id OR auth.uid() = friend_id);

-- Enable RLS on followers
ALTER TABLE public.followers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all followers" ON public.followers
    FOR SELECT USING (true);

CREATE POLICY "Users can insert follows" ON public.followers
    FOR INSERT WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can delete their own follows" ON public.followers
    FOR DELETE USING (auth.uid() = follower_id);

-- Enable RLS on user_suggestions
ALTER TABLE public.user_suggestions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own suggestions" ON public.user_suggestions
    FOR SELECT USING (auth.uid() = user_id);

-- ========================================
-- 6. CREATE SAMPLE DATA
-- ========================================

-- Get sample users
DO $$
DECLARE
    user1_id uuid;
    user2_id uuid;
    user3_id uuid;
    user4_id uuid;
    user5_id uuid;
    user6_id uuid;
    user7_id uuid;
    user8_id uuid;
BEGIN
    -- Get the first 8 users from auth.users
    SELECT id INTO user1_id FROM auth.users LIMIT 1;
    
    -- Create additional sample users if needed
    INSERT INTO auth.users (id, email, created_at, updated_at)
    VALUES 
        (gen_random_uuid(), 'user2@example.com', now(), now()),
        (gen_random_uuid(), 'user3@example.com', now(), now()),
        (gen_random_uuid(), 'user4@example.com', now(), now()),
        (gen_random_uuid(), 'user5@example.com', now(), now()),
        (gen_random_uuid(), 'user6@example.com', now(), now()),
        (gen_random_uuid(), 'user7@example.com', now(), now()),
        (gen_random_uuid(), 'user8@example.com', now(), now())
    ON CONFLICT DO NOTHING;
    
    -- Get the user IDs
    SELECT id INTO user2_id FROM auth.users WHERE email = 'user2@example.com' LIMIT 1;
    SELECT id INTO user3_id FROM auth.users WHERE email = 'user3@example.com' LIMIT 1;
    SELECT id INTO user4_id FROM auth.users WHERE email = 'user4@example.com' LIMIT 1;
    SELECT id INTO user5_id FROM auth.users WHERE email = 'user5@example.com' LIMIT 1;
    SELECT id INTO user6_id FROM auth.users WHERE email = 'user6@example.com' LIMIT 1;
    SELECT id INTO user7_id FROM auth.users WHERE email = 'user7@example.com' LIMIT 1;
    SELECT id INTO user8_id FROM auth.users WHERE email = 'user8@example.com' LIMIT 1;
    
    -- Create sample friends (accepted)
    INSERT INTO public.friends (user_id, friend_id, status) VALUES
        (user1_id, user2_id, 'accepted'),
        (user1_id, user3_id, 'accepted'),
        (user1_id, user4_id, 'pending'),
        (user2_id, user1_id, 'accepted'),
        (user3_id, user1_id, 'accepted'),
        (user4_id, user1_id, 'pending')
    ON CONFLICT DO NOTHING;
    
    -- Create sample followers
    INSERT INTO public.followers (follower_id, following_id) VALUES
        (user2_id, user1_id),
        (user3_id, user1_id),
        (user4_id, user1_id),
        (user5_id, user1_id),
        (user1_id, user2_id),
        (user1_id, user3_id)
    ON CONFLICT DO NOTHING;
    
    -- Create sample user suggestions
    INSERT INTO public.user_suggestions (user_id, suggested_user_id, reason, score) VALUES
        (user1_id, user5_id, 'similar_interests', 85),
        (user1_id, user6_id, 'same_course', 92),
        (user1_id, user7_id, 'mutual_friends', 78),
        (user1_id, user8_id, 'same_level', 88)
    ON CONFLICT DO NOTHING;
    
    RAISE NOTICE 'Created sample friends data for user: %', user1_id;
END $$;

-- ========================================
-- 7. CREATE RPC FUNCTIONS
-- ========================================

-- Function to get friends data for sidebar
CREATE OR REPLACE FUNCTION get_friends_sidebar_data(user_uuid UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
    friends_count INTEGER;
    followers_count INTEGER;
    following_count INTEGER;
BEGIN
    -- Get counts
    SELECT COUNT(*) INTO friends_count
    FROM friends 
    WHERE (user_id = user_uuid OR friend_id = user_uuid) 
    AND status = 'accepted';
    
    SELECT COUNT(*) INTO followers_count
    FROM followers 
    WHERE following_id = user_uuid;
    
    SELECT COUNT(*) INTO following_count
    FROM followers 
    WHERE follower_id = user_uuid;
    
    -- Build result
    result := json_build_object(
        'friends_count', friends_count,
        'followers_count', followers_count,
        'following_count', following_count,
        'total_connections', friends_count + followers_count + following_count
    );
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================
-- 8. VERIFICATION
-- ========================================

SELECT 'FRIENDS SYSTEM CREATED' as status;

-- Check tables
SELECT 
    'friends' as table_name,
    COUNT(*) as row_count
FROM friends
UNION ALL
SELECT 
    'followers' as table_name,
    COUNT(*) as row_count
FROM followers
UNION ALL
SELECT 
    'user_suggestions' as table_name,
    COUNT(*) as row_count
FROM user_suggestions;
