-- Create video watching statistics table
-- Run this in your Supabase SQL Editor

-- Create video_watching_sessions table
CREATE TABLE IF NOT EXISTS public.video_watching_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    youtube_id TEXT NOT NULL,
    video_title TEXT NOT NULL,
    video_duration_seconds INTEGER NOT NULL DEFAULT 0,
    start_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_time TIMESTAMP WITH TIME ZONE,
    duration_minutes DECIMAL(10,2) NOT NULL DEFAULT 0,
    completion_percentage DECIMAL(5,2) NOT NULL DEFAULT 0,
    is_completed BOOLEAN DEFAULT FALSE,
    xp_earned INTEGER DEFAULT 0,
    
    -- New columns for verification
    player_state_events JSONB DEFAULT '[]',
    current_time_events JSONB DEFAULT '[]',
    playback_rate_changes JSONB DEFAULT '[]',
    seek_events JSONB DEFAULT '[]',
    verification_score DECIMAL(5,2) DEFAULT 0,
    is_verified_complete BOOLEAN DEFAULT FALSE,
    verification_reason TEXT DEFAULT '',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_video_sessions_user_id ON public.video_watching_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_video_sessions_post_id ON public.video_watching_sessions(post_id);
CREATE INDEX IF NOT EXISTS idx_video_sessions_start_time ON public.video_watching_sessions(start_time);
CREATE INDEX IF NOT EXISTS idx_video_sessions_created_at ON public.video_watching_sessions(created_at);
CREATE INDEX IF NOT EXISTS idx_video_sessions_verified ON public.video_watching_sessions(is_verified_complete);

-- Add comments
COMMENT ON TABLE public.video_watching_sessions IS 'Tracks user video watching sessions for analytics with verification';
COMMENT ON COLUMN public.video_watching_sessions.video_duration_seconds IS 'Total video duration in seconds from YouTube API';
COMMENT ON COLUMN public.video_watching_sessions.duration_minutes IS 'Total minutes watched in this session';
COMMENT ON COLUMN public.video_watching_sessions.completion_percentage IS 'Percentage of video completed (0-100)';
COMMENT ON COLUMN public.video_watching_sessions.is_completed IS 'Whether the video was fully completed';
COMMENT ON COLUMN public.video_watching_sessions.player_state_events IS 'Array of player state changes (playing, paused, ended, etc.)';
COMMENT ON COLUMN public.video_watching_sessions.current_time_events IS 'Array of current time checkpoints during playback';
COMMENT ON COLUMN public.video_watching_sessions.playback_rate_changes IS 'Array of playback rate changes (speed changes)';
COMMENT ON COLUMN public.video_watching_sessions.seek_events IS 'Array of seek events (jumping to different parts)';
COMMENT ON COLUMN public.video_watching_sessions.verification_score IS 'Score indicating likelihood of legitimate viewing (0-100)';
COMMENT ON COLUMN public.video_watching_sessions.is_verified_complete IS 'Whether the completion was verified as legitimate';
COMMENT ON COLUMN public.video_watching_sessions.verification_reason IS 'Reason for verification status';

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at
CREATE TRIGGER update_video_sessions_updated_at 
    BEFORE UPDATE ON public.video_watching_sessions 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Add RLS policies
ALTER TABLE public.video_watching_sessions ENABLE ROW LEVEL SECURITY;

-- Users can view their own video sessions
CREATE POLICY "Users can view their own video sessions" ON public.video_watching_sessions
    FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own video sessions
CREATE POLICY "Users can insert their own video sessions" ON public.video_watching_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own video sessions
CREATE POLICY "Users can update their own video sessions" ON public.video_watching_sessions
    FOR UPDATE USING (auth.uid() = user_id);

-- Admins can view all video sessions
CREATE POLICY "Admins can view all video sessions" ON public.video_watching_sessions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.user_roles 
            WHERE user_id = auth.uid() 
            AND role = 'admin'
        )
    ); 