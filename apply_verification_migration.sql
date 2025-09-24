-- Manual migration script to add video verification columns
-- Run this in your Supabase SQL Editor

-- Add video duration column (from YouTube API)
ALTER TABLE public.video_watching_sessions 
ADD COLUMN IF NOT EXISTS video_duration_seconds INTEGER NOT NULL DEFAULT 0;

-- Add verification tracking columns
ALTER TABLE public.video_watching_sessions 
ADD COLUMN IF NOT EXISTS player_state_events JSONB DEFAULT '[]';

ALTER TABLE public.video_watching_sessions 
ADD COLUMN IF NOT EXISTS current_time_events JSONB DEFAULT '[]';

ALTER TABLE public.video_watching_sessions 
ADD COLUMN IF NOT EXISTS playback_rate_changes JSONB DEFAULT '[]';

ALTER TABLE public.video_watching_sessions 
ADD COLUMN IF NOT EXISTS seek_events JSONB DEFAULT '[]';

-- Add verification scoring columns
ALTER TABLE public.video_watching_sessions 
ADD COLUMN IF NOT EXISTS verification_score DECIMAL(5,2) DEFAULT 0;

ALTER TABLE public.video_watching_sessions 
ADD COLUMN IF NOT EXISTS is_verified_complete BOOLEAN DEFAULT FALSE;

ALTER TABLE public.video_watching_sessions 
ADD COLUMN IF NOT EXISTS verification_reason TEXT DEFAULT '';

-- Add index for verification queries
CREATE INDEX IF NOT EXISTS idx_video_sessions_verified ON public.video_watching_sessions(is_verified_complete);

-- Add comments for new columns
COMMENT ON COLUMN public.video_watching_sessions.video_duration_seconds IS 'Total video duration in seconds from YouTube API';
COMMENT ON COLUMN public.video_watching_sessions.player_state_events IS 'Array of player state changes (playing, paused, ended, etc.)';
COMMENT ON COLUMN public.video_watching_sessions.current_time_events IS 'Array of current time checkpoints during playback';
COMMENT ON COLUMN public.video_watching_sessions.playback_rate_changes IS 'Array of playback rate changes (speed changes)';
COMMENT ON COLUMN public.video_watching_sessions.seek_events IS 'Array of seek events (jumping to different parts)';
COMMENT ON COLUMN public.video_watching_sessions.verification_score IS 'Score indicating likelihood of legitimate viewing (0-100)';
COMMENT ON COLUMN public.video_watching_sessions.is_verified_complete IS 'Whether the completion was verified as legitimate';
COMMENT ON COLUMN public.video_watching_sessions.verification_reason IS 'Reason for verification status';

-- Update table comment
COMMENT ON TABLE public.video_watching_sessions IS 'Tracks user video watching sessions for analytics with verification';

-- Verify the changes
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'video_watching_sessions' 
AND table_schema = 'public'
ORDER BY ordinal_position; 