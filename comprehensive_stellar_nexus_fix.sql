-- ========================================
-- COMPREHENSIVE STELLAR NEXUS FIX
-- ========================================
-- This script fixes the real issues with the existing database structure
-- and ensures all existing posts work with StellarNexus

-- ========================================
-- 1. FIX USER_PROGRESS RLS POLICIES (CRITICAL)
-- ========================================

-- Drop all existing problematic policies
DROP POLICY IF EXISTS "Users can view own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can insert own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can update own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can delete own progress" ON user_progress;
DROP POLICY IF EXISTS "users_can_read_own_progress" ON user_progress;
DROP POLICY IF EXISTS "users_can_update_own_progress" ON user_progress;
DROP POLICY IF EXISTS "users_can_insert_own_progress" ON user_progress;
DROP POLICY IF EXISTS "Users can manage own progress" ON user_progress;
DROP POLICY IF EXISTS "auth_admin_can_insert_user_progress" ON user_progress;

-- Create proper RLS policies with correct UUID comparison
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
-- 2. ENSURE POSTS TABLE HAS ALL REQUIRED COLUMNS
-- ========================================

-- Add missing columns if they don't exist (safe to run multiple times)
DO $$
BEGIN
    -- Add level column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'level') THEN
        ALTER TABLE posts ADD COLUMN level TEXT DEFAULT 'Ignition';
        RAISE NOTICE 'Added level column to posts table';
    END IF;
    
    -- Add difficulty column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'difficulty') THEN
        ALTER TABLE posts ADD COLUMN difficulty INTEGER DEFAULT 5;
        RAISE NOTICE 'Added difficulty column to posts table';
    END IF;
    
    -- Add constellation_family column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'constellation_family') THEN
        ALTER TABLE posts ADD COLUMN constellation_family TEXT;
        RAISE NOTICE 'Added constellation_family column to posts table';
    END IF;
    
    -- Add constellation column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'constellation') THEN
        ALTER TABLE posts ADD COLUMN constellation TEXT;
        RAISE NOTICE 'Added constellation column to posts table';
    END IF;
    
    -- Add xp_reward column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'xp_reward') THEN
        ALTER TABLE posts ADD COLUMN xp_reward INTEGER DEFAULT 50;
        RAISE NOTICE 'Added xp_reward column to posts table';
    END IF;
    
    -- Add youtube_id column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'youtube_id') THEN
        ALTER TABLE posts ADD COLUMN youtube_id TEXT;
        RAISE NOTICE 'Added youtube_id column to posts table';
    END IF;
    
    -- Add is_published column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'public' 
                   AND table_name = 'posts' 
                   AND column_name = 'is_published') THEN
        ALTER TABLE posts ADD COLUMN is_published BOOLEAN DEFAULT true;
        RAISE NOTICE 'Added is_published column to posts table';
    END IF;
END $$;

-- ========================================
-- 3. UPDATE EXISTING POSTS WITH PROPER DATA
-- ========================================

-- Update posts that don't have proper level data
UPDATE posts 
SET 
    level = CASE 
        WHEN level IS NULL OR level = '' THEN 'Ignition'
        WHEN level ILIKE '%ignition%' THEN 'Ignition'
        WHEN level ILIKE '%insight%' THEN 'Insight'
        WHEN level ILIKE '%transformation%' THEN 'Transformation'
        WHEN level ILIKE '%god%' THEN 'God Mode'
        ELSE 'Ignition'
    END,
    difficulty = CASE 
        WHEN difficulty IS NULL THEN 5
        ELSE difficulty
    END,
    xp_reward = CASE 
        WHEN xp_reward IS NULL THEN 50
        ELSE xp_reward
    END,
    is_published = CASE 
        WHEN is_published IS NULL THEN true
        ELSE is_published
    END
WHERE 
    level IS NULL 
    OR level = '' 
    OR difficulty IS NULL 
    OR xp_reward IS NULL 
    OR is_published IS NULL;

-- Extract YouTube IDs from video_url if youtube_id is empty
UPDATE posts 
SET youtube_id = CASE 
    WHEN youtube_id IS NULL OR youtube_id = '' THEN
        CASE 
            WHEN video_url LIKE '%youtube.com/watch?v=%' THEN 
                SUBSTRING(video_url FROM 'v=([^&]+)')
            WHEN video_url LIKE '%youtu.be/%' THEN 
                SUBSTRING(video_url FROM 'youtu\.be/([^?]+)')
            ELSE NULL
        END
    ELSE youtube_id
END
WHERE (youtube_id IS NULL OR youtube_id = '') AND video_url IS NOT NULL;

-- ========================================
-- 4. CREATE USER_PROGRESS RECORD FOR TEST USER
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
-- 5. VERIFY THE CURRENT STATE
-- ========================================

-- Check user_progress policies
SELECT 
    schemaname, 
    tablename, 
    policyname, 
    permissive, 
    roles, 
    cmd
FROM pg_policies 
WHERE tablename = 'user_progress'
ORDER BY policyname;

-- Check if user_progress record exists
SELECT 
    user_id,
    total_xp,
    current_school,
    created_at,
    updated_at
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check posts by level (this is what StellarNexus will see)
SELECT 
    level,
    COUNT(*) as post_count,
    MIN(difficulty) as min_difficulty,
    MAX(difficulty) as max_difficulty,
    AVG(xp_reward) as avg_xp_reward
FROM posts 
WHERE is_published = true
GROUP BY level
ORDER BY 
    CASE level 
        WHEN 'Ignition' THEN 1
        WHEN 'Insight' THEN 2
        WHEN 'Transformation' THEN 3
        WHEN 'God Mode' THEN 4
        ELSE 5
    END;

-- Show sample posts for each level
SELECT 
    '=== IGNITION POSTS ===' as section
UNION ALL
SELECT 
    title || ' (' || difficulty || '/10, ' || xp_reward || ' XP)' as post_info
FROM posts 
WHERE is_published = true AND level = 'Ignition'
ORDER BY difficulty
LIMIT 5

UNION ALL

SELECT 
    '=== INSIGHT POSTS ===' as section
UNION ALL
SELECT 
    title || ' (' || difficulty || '/10, ' || xp_reward || ' XP)' as post_info
FROM posts 
WHERE is_published = true AND level = 'Insight'
ORDER BY difficulty
LIMIT 5

UNION ALL

SELECT 
    '=== TRANSFORMATION POSTS ===' as section
UNION ALL
SELECT 
    title || ' (' || difficulty || '/10, ' || xp_reward || ' XP)' as post_info
FROM posts 
WHERE is_published = true AND level = 'Transformation'
ORDER BY difficulty
LIMIT 5

UNION ALL

SELECT 
    '=== GOD MODE POSTS ===' as section
UNION ALL
SELECT 
    title || ' (' || difficulty || '/10, ' || xp_reward || ' XP)' as post_info
FROM posts 
WHERE is_published = true AND level = 'God Mode'
ORDER BY difficulty
LIMIT 5;

-- ========================================
-- 6. TEST THE EXACT QUERY STELLARNEXUS USES
-- ========================================

-- This replicates the exact query from stellarNexusService.getStellarCores()
SELECT 
    id,
    title,
    difficulty,
    constellation_family,
    constellation,
    xp_reward,
    youtube_id,
    level
FROM posts
WHERE is_published = true
ORDER BY difficulty ASC
LIMIT 10;

-- ========================================
-- 7. SUMMARY OF WHAT WAS FIXED
-- ========================================

SELECT 
    'FIX SUMMARY' as info,
    '===========' as separator;

SELECT 
    'User Progress RLS Policies Fixed' as fix,
    'HTTP 406/401 errors should be resolved' as result;

SELECT 
    'Posts Table Structure Updated' as fix,
    'All required columns for StellarNexus added' as result;

SELECT 
    'Existing Posts Updated' as fix,
    'Level, difficulty, and XP data standardized' as result;

SELECT 
    'User Progress Record Created' as fix,
    'Test user now has a progress record' as result;

-- Show final counts
SELECT 
    'Final Post Counts by Level:' as info;

SELECT 
    level,
    COUNT(*) as total_posts,
    COUNT(CASE WHEN youtube_id IS NOT NULL THEN 1 END) as posts_with_videos
FROM posts 
WHERE is_published = true
GROUP BY level
ORDER BY 
    CASE level 
        WHEN 'Ignition' THEN 1
        WHEN 'Insight' THEN 2
        WHEN 'Transformation' THEN 3
        WHEN 'God Mode' THEN 4
        ELSE 5
    END;
