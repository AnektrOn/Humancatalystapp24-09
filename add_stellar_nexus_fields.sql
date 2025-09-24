-- Add Stellar Nexus fields to posts table
-- Run this in your Supabase SQL Editor

-- Add new columns to posts table
ALTER TABLE public.posts 
ADD COLUMN IF NOT EXISTS difficulty INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS constellation_family TEXT,
ADD COLUMN IF NOT EXISTS constellation TEXT,
ADD COLUMN IF NOT EXISTS level TEXT DEFAULT 'Ignition',
ADD COLUMN IF NOT EXISTS xp_reward INTEGER DEFAULT 50,
ADD COLUMN IF NOT EXISTS youtube_id TEXT;

-- Add comments to explain the fields
COMMENT ON COLUMN public.posts.difficulty IS 'Difficulty level from 0-10 (Blind to X-Ray Clarity)';
COMMENT ON COLUMN public.posts.constellation_family IS 'Constellation family (e.g., Veil Piercers, Mind Hackers)';
COMMENT ON COLUMN public.posts.constellation IS 'Specific constellation (e.g., Puppet Masters, Smoke & Mirrors)';
COMMENT ON COLUMN public.posts.level IS 'Level/School (Ignition, Insight, Transformation)';
COMMENT ON COLUMN public.posts.xp_reward IS 'XP reward for completing the video (1-1000)';
COMMENT ON COLUMN public.posts.youtube_id IS 'Extracted YouTube video ID for embedding';

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_posts_level ON public.posts(level);
CREATE INDEX IF NOT EXISTS idx_posts_constellation_family ON public.posts(constellation_family);
CREATE INDEX IF NOT EXISTS idx_posts_constellation ON public.posts(constellation);
CREATE INDEX IF NOT EXISTS idx_posts_difficulty ON public.posts(difficulty);
CREATE INDEX IF NOT EXISTS idx_posts_xp_reward ON public.posts(xp_reward);
CREATE INDEX IF NOT EXISTS idx_posts_youtube_id ON public.posts(youtube_id);

-- Safely add constraints only if they don't exist
DO $$ 
BEGIN
    -- Add level constraint if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'posts_level_check'
    ) THEN
        ALTER TABLE public.posts 
        ADD CONSTRAINT posts_level_check 
        CHECK (level IN ('Ignition', 'Insight', 'Transformation'));
    END IF;

    -- Add difficulty constraint if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'posts_difficulty_check'
    ) THEN
        ALTER TABLE public.posts 
        ADD CONSTRAINT posts_difficulty_check 
        CHECK (difficulty >= 0 AND difficulty <= 10);
    END IF;

    -- Add XP reward constraint if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'posts_xp_reward_check'
    ) THEN
        ALTER TABLE public.posts 
        ADD CONSTRAINT posts_xp_reward_check 
        CHECK (xp_reward >= 1 AND xp_reward <= 1000);
    END IF;
END $$;

-- Show the updated table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'posts' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Show existing constraints
SELECT 
    conname as constraint_name,
    pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'public.posts'::regclass
AND conname LIKE 'posts_%_check'; 