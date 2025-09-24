-- Add Stellar Nexus fields to posts table
-- This migration adds fields needed for posts to integrate with the Stellar Nexus constellation system

-- Add new columns to posts table
ALTER TABLE public.posts 
ADD COLUMN IF NOT EXISTS difficulty INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS constellation_family TEXT,
ADD COLUMN IF NOT EXISTS constellation TEXT,
ADD COLUMN IF NOT EXISTS level TEXT DEFAULT 'Ignition';

-- Add comments to explain the fields
COMMENT ON COLUMN public.posts.difficulty IS 'Difficulty level from 0-10 (Blind to X-Ray Clarity)';
COMMENT ON COLUMN public.posts.constellation_family IS 'Constellation family (e.g., Veil Piercers, Mind Hackers)';
COMMENT ON COLUMN public.posts.constellation IS 'Specific constellation (e.g., Puppet Masters, Smoke & Mirrors)';
COMMENT ON COLUMN public.posts.level IS 'Level/School (Ignition, Insight, Transformation)';

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_posts_level ON public.posts(level);
CREATE INDEX IF NOT EXISTS idx_posts_constellation_family ON public.posts(constellation_family);
CREATE INDEX IF NOT EXISTS idx_posts_constellation ON public.posts(constellation);
CREATE INDEX IF NOT EXISTS idx_posts_difficulty ON public.posts(difficulty);

-- Add constraint to ensure level is one of the valid values
ALTER TABLE public.posts 
ADD CONSTRAINT posts_level_check 
CHECK (level IN ('Ignition', 'Insight', 'Transformation'));

-- Add constraint to ensure difficulty is within valid range
ALTER TABLE public.posts 
ADD CONSTRAINT posts_difficulty_check 
CHECK (difficulty >= 0 AND difficulty <= 10); 