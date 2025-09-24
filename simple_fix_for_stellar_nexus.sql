-- ========================================
-- SIMPLE FIX FOR STELLAR NEXUS ISSUES
-- ========================================
-- Run this in your Supabase SQL Editor to fix the HTTP 406/401 errors and subnode display issues

-- ========================================
-- 1. FIX USER_PROGRESS RLS POLICIES
-- ========================================

-- Drop all existing policies on user_progress
DROP POLICY IF EXISTS "Users can view own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can insert own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can update own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can delete own progress" ON user_progress;
DROP POLICY IF EXISTS "users_can_read_own_progress" ON user_progress;
DROP POLICY IF EXISTS "users_can_update_own_progress" ON user_progress;
DROP POLICY IF EXISTS "users_can_insert_own_progress" ON user_progress;
DROP POLICY IF EXISTS "Users can manage own progress" ON user_progress;
DROP POLICY IF EXISTS "auth_admin_can_insert_user_progress" ON user_progress;

-- Create new policies with proper UUID comparison
CREATE POLICY "Users can view own progress" ON user_progress
    FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert own progress" ON user_progress
    FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own progress" ON user_progress
    FOR UPDATE USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete own progress" ON user_progress
    FOR DELETE USING (auth.uid()::text = user_id::text);

-- Allow auth admin for triggers
CREATE POLICY "auth_admin_can_insert_user_progress"
    ON user_progress
    FOR INSERT
    TO supabase_auth_admin
    WITH CHECK (true);

-- Ensure RLS is enabled
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

-- ========================================
-- 2. ADD MISSING COLUMNS TO POSTS TABLE
-- ========================================

-- Add level column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'level') THEN
        ALTER TABLE posts ADD COLUMN level TEXT DEFAULT 'ignition';
        RAISE NOTICE 'Added level column to posts table';
    END IF;
END $$;

-- Add difficulty column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'difficulty') THEN
        ALTER TABLE posts ADD COLUMN difficulty INTEGER DEFAULT 1;
        RAISE NOTICE 'Added difficulty column to posts table';
    END IF;
END $$;

-- Add constellation_family column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'constellation_family') THEN
        ALTER TABLE posts ADD COLUMN constellation_family TEXT DEFAULT 'Unknown';
        RAISE NOTICE 'Added constellation_family column to posts table';
    END IF;
END $$;

-- Add constellation column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'constellation') THEN
        ALTER TABLE posts ADD COLUMN constellation TEXT DEFAULT 'Unknown';
        RAISE NOTICE 'Added constellation column to posts table';
    END IF;
END $$;

-- Add xp_reward column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'xp_reward') THEN
        ALTER TABLE posts ADD COLUMN xp_reward INTEGER DEFAULT 50;
        RAISE NOTICE 'Added xp_reward column to posts table';
    END IF;
END $$;

-- Add youtube_id column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'youtube_id') THEN
        ALTER TABLE posts ADD COLUMN youtube_id TEXT;
        RAISE NOTICE 'Added youtube_id column to posts table';
    END IF;
END $$;

-- Add is_published column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'is_published') THEN
        ALTER TABLE posts ADD COLUMN is_published BOOLEAN DEFAULT true;
        RAISE NOTICE 'Added is_published column to posts table';
    END IF;
END $$;

-- ========================================
-- 3. CREATE SAMPLE POSTS FOR STELLAR NEXUS
-- ========================================

-- Insert sample posts for each level
INSERT INTO posts (
    title, 
    content, 
    level, 
    difficulty, 
    constellation_family, 
    constellation, 
    xp_reward, 
    youtube_id, 
    is_published,
    user_id,
    created_at,
    updated_at
) VALUES 
-- Ignition Level Posts
('Welcome to Ignition', 'Begin your journey of transformation', 'ignition', 1, 'Foundation', 'Spark', 50, 'dQw4w9WgXcQ', true, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', NOW(), NOW()),
('First Steps', 'Take your first steps towards greatness', 'ignition', 2, 'Foundation', 'Flame', 75, 'dQw4w9WgXcQ', true, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', NOW(), NOW()),
('Building Momentum', 'Learn to build unstoppable momentum', 'ignition', 3, 'Foundation', 'Fire', 100, 'dQw4w9WgXcQ', true, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', NOW(), NOW()),

-- Insight Level Posts
('Deep Insights', 'Discover profound insights about yourself', 'insight', 4, 'Wisdom', 'Vision', 150, 'dQw4w9WgXcQ', true, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', NOW(), NOW()),
('Pattern Recognition', 'Learn to recognize patterns in life', 'insight', 5, 'Wisdom', 'Clarity', 200, 'dQw4w9WgXcQ', true, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', NOW(), NOW()),
('Inner Wisdom', 'Tap into your inner wisdom', 'insight', 6, 'Wisdom', 'Understanding', 250, 'dQw4w9WgXcQ', true, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', NOW(), NOW()),

-- Transformation Level Posts
('Radical Transformation', 'Transform your life completely', 'transformation', 7, 'Evolution', 'Metamorphosis', 300, 'dQw4w9WgXcQ', true, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', NOW(), NOW()),
('Breaking Limits', 'Break through your perceived limits', 'transformation', 8, 'Evolution', 'Breakthrough', 350, 'dQw4w9WgXcQ', true, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', NOW(), NOW()),
('New Reality', 'Create your new reality', 'transformation', 9, 'Evolution', 'Creation', 400, 'dQw4w9WgXcQ', true, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', NOW(), NOW()),

-- God Mode Level Posts
('Divine Connection', 'Connect with the divine within', 'god mode', 10, 'Transcendence', 'Divinity', 500, 'dQw4w9WgXcQ', true, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', NOW(), NOW()),
('Infinite Potential', 'Realize your infinite potential', 'god mode', 11, 'Transcendence', 'Infinity', 600, 'dQw4w9WgXcQ', true, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', NOW(), NOW()),
('Mastery', 'Achieve true mastery', 'god mode', 12, 'Transcendence', 'Mastery', 750, 'dQw4w9WgXcQ', true, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', NOW(), NOW())
ON CONFLICT DO NOTHING;

-- ========================================
-- 4. CREATE USER_PROGRESS RECORD
-- ========================================

-- Create user_progress record for the test user
INSERT INTO user_progress (
    user_id, 
    total_xp, 
    current_school, 
    created_at, 
    updated_at
) VALUES (
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 
    0, 
    'ignition', 
    NOW(), 
    NOW()
) ON CONFLICT (user_id) DO UPDATE SET
    updated_at = NOW();

-- ========================================
-- 5. VERIFY THE FIXES
-- ========================================

-- Check if user_progress record exists
SELECT 
    user_id,
    total_xp,
    current_school,
    created_at,
    updated_at
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Count posts by level
SELECT 
    level,
    COUNT(*) as post_count,
    MIN(difficulty) as min_difficulty,
    MAX(difficulty) as max_difficulty
FROM posts 
WHERE is_published = true
GROUP BY level
ORDER BY 
    CASE level 
        WHEN 'ignition' THEN 1
        WHEN 'insight' THEN 2
        WHEN 'transformation' THEN 3
        WHEN 'god mode' THEN 4
        ELSE 5
    END;

-- Show sample posts
SELECT 
    id,
    title,
    level,
    difficulty,
    constellation_family,
    constellation,
    xp_reward,
    is_published
FROM posts 
WHERE is_published = true
ORDER BY level, difficulty
LIMIT 10;
