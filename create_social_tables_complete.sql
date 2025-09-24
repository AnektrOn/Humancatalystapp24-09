-- Create all missing social feature tables
-- This will fix the 400 errors for friends, followers, and user_suggestions

-- =====================================================
-- 1. FRIENDS TABLE
-- =====================================================

-- Create friends table
CREATE TABLE IF NOT EXISTS public.friends (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    friend_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'blocked')),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    UNIQUE(user_id, friend_id)
);

-- Create indexes for friends table
CREATE INDEX IF NOT EXISTS idx_friends_user_id ON public.friends(user_id);
CREATE INDEX IF NOT EXISTS idx_friends_friend_id ON public.friends(friend_id);
CREATE INDEX IF NOT EXISTS idx_friends_status ON public.friends(status);

-- =====================================================
-- 2. FOLLOWERS TABLE
-- =====================================================

-- Create followers table
CREATE TABLE IF NOT EXISTS public.followers (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    follower_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    following_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT now(),
    UNIQUE(follower_id, following_id)
);

-- Create indexes for followers table
CREATE INDEX IF NOT EXISTS idx_followers_follower_id ON public.followers(follower_id);
CREATE INDEX IF NOT EXISTS idx_followers_following_id ON public.followers(following_id);

-- =====================================================
-- 3. USER_SUGGESTIONS TABLE
-- =====================================================

-- Create user_suggestions table
CREATE TABLE IF NOT EXISTS public.user_suggestions (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    suggested_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reason text,
    score integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    UNIQUE(user_id, suggested_user_id)
);

-- Create indexes for user_suggestions table
CREATE INDEX IF NOT EXISTS idx_user_suggestions_user_id ON public.user_suggestions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_suggestions_suggested_user_id ON public.user_suggestions(suggested_user_id);
CREATE INDEX IF NOT EXISTS idx_user_suggestions_score ON public.user_suggestions(score);

-- =====================================================
-- 4. ADD TRIGGERS FOR UPDATED_AT
-- =====================================================

-- Add updated_at trigger for friends table
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to friends table
DROP TRIGGER IF EXISTS update_friends_updated_at ON public.friends;
CREATE TRIGGER update_friends_updated_at
    BEFORE UPDATE ON public.friends
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to user_suggestions table
DROP TRIGGER IF EXISTS update_user_suggestions_updated_at ON public.user_suggestions;
CREATE TRIGGER update_user_suggestions_updated_at
    BEFORE UPDATE ON public.user_suggestions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 5. SETUP RLS POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE public.friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.followers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_suggestions ENABLE ROW LEVEL SECURITY;

-- Friends table policies
CREATE POLICY "Allow users to view their own friendships"
ON public.friends FOR SELECT
TO authenticated
USING (user_id = auth.uid() OR friend_id = auth.uid());

CREATE POLICY "Allow users to manage their own friendships"
ON public.friends FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Followers table policies
CREATE POLICY "Allow users to view followers and following"
ON public.followers FOR SELECT
TO authenticated
USING (follower_id = auth.uid() OR following_id = auth.uid());

CREATE POLICY "Allow users to manage their own follows"
ON public.followers FOR ALL
TO authenticated
USING (follower_id = auth.uid())
WITH CHECK (follower_id = auth.uid());

-- User suggestions table policies
CREATE POLICY "Allow users to view their own suggestions"
ON public.user_suggestions FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Allow users to manage their own suggestions"
ON public.user_suggestions FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Allow anon users to read (for public features)
CREATE POLICY "Allow anon users to read friends"
ON public.friends FOR SELECT
TO anon
USING (true);

CREATE POLICY "Allow anon users to read followers"
ON public.followers FOR SELECT
TO anon
USING (true);

CREATE POLICY "Allow anon users to read user_suggestions"
ON public.user_suggestions FOR SELECT
TO anon
USING (true);

-- =====================================================
-- 6. GRANT PERMISSIONS
-- =====================================================

-- Grant permissions to anon and authenticated roles
GRANT SELECT ON public.friends TO anon;
GRANT SELECT ON public.followers TO anon;
GRANT SELECT ON public.user_suggestions TO anon;

GRANT ALL ON public.friends TO authenticated;
GRANT ALL ON public.followers TO authenticated;
GRANT ALL ON public.user_suggestions TO authenticated;

-- =====================================================
-- 7. INSERT SAMPLE DATA
-- =====================================================

-- Insert sample friends data
INSERT INTO public.friends (user_id, friend_id, status) VALUES
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'ae0f6daf-bb61-4a81-9f5d-4dc9625c52fe', 'accepted'),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'c7042511-cd30-4e5a-ad03-2644a940727a', 'accepted'),
('ae0f6daf-bb61-4a81-9f5d-4dc9625c52fe', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'accepted')
ON CONFLICT (user_id, friend_id) DO NOTHING;

-- Insert sample followers data
INSERT INTO public.followers (follower_id, following_id) VALUES
('ae0f6daf-bb61-4a81-9f5d-4dc9625c52fe', '30d7e7b8-2f26-4079-ba98-9d2e9e974126'),
('c7042511-cd30-4e5a-ad03-2644a940727a', '30d7e7b8-2f26-4079-ba98-9d2e9e974126'),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'b235bdc3-c161-4916-852b-a8849e1e8a86')
ON CONFLICT (follower_id, following_id) DO NOTHING;

-- Insert sample user suggestions data
INSERT INTO public.user_suggestions (user_id, suggested_user_id, reason, score) VALUES
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Mutual friends', 85),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'dc5619b4-12bf-4ac2-9479-051e727b974c', 'Similar interests', 72),
('ae0f6daf-bb61-4a81-9f5d-4dc9625c52fe', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'Location based', 68)
ON CONFLICT (user_id, suggested_user_id) DO NOTHING;

-- =====================================================
-- 8. VERIFY CREATION
-- =====================================================

-- Check that all tables were created
SELECT 
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('friends', 'followers', 'user_suggestions')
ORDER BY table_name;

-- Check foreign key constraints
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
