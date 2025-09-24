-- Safe video watching statistics table creation
-- This script handles existing objects gracefully

-- Create video_watching_sessions table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.video_watching_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    youtube_id TEXT NOT NULL,
    video_title TEXT NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_time TIMESTAMP WITH TIME ZONE,
    duration_minutes DECIMAL(10,2) NOT NULL DEFAULT 0,
    completion_percentage DECIMAL(5,2) NOT NULL DEFAULT 0,
    is_completed BOOLEAN DEFAULT FALSE,
    xp_earned INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_video_sessions_user_id ON public.video_watching_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_video_sessions_post_id ON public.video_watching_sessions(post_id);
CREATE INDEX IF NOT EXISTS idx_video_sessions_start_time ON public.video_watching_sessions(start_time);
CREATE INDEX IF NOT EXISTS idx_video_sessions_created_at ON public.video_watching_sessions(created_at);

-- Add comments
COMMENT ON TABLE public.video_watching_sessions IS 'Tracks user video watching sessions for analytics';
COMMENT ON COLUMN public.video_watching_sessions.duration_minutes IS 'Total minutes watched in this session';
COMMENT ON COLUMN public.video_watching_sessions.completion_percentage IS 'Percentage of video completed (0-100)';
COMMENT ON COLUMN public.video_watching_sessions.is_completed IS 'Whether the video was fully completed';

-- Create function to update updated_at timestamp (safe)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Safely create trigger (drop if exists first)
DO $$ 
BEGIN
    -- Drop trigger if it exists
    IF EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'update_video_sessions_updated_at'
    ) THEN
        DROP TRIGGER update_video_sessions_updated_at ON public.video_watching_sessions;
    END IF;
    
    -- Create the trigger
    CREATE TRIGGER update_video_sessions_updated_at 
        BEFORE UPDATE ON public.video_watching_sessions 
        FOR EACH ROW 
        EXECUTE FUNCTION update_updated_at_column();
END $$;

-- Enable RLS if not already enabled
ALTER TABLE public.video_watching_sessions ENABLE ROW LEVEL SECURITY;

-- Safely create policies (drop if exist first)
DO $$ 
BEGIN
    -- Drop existing policies if they exist
    DROP POLICY IF EXISTS "Users can view their own video sessions" ON public.video_watching_sessions;
    DROP POLICY IF EXISTS "Users can insert their own video sessions" ON public.video_watching_sessions;
    DROP POLICY IF EXISTS "Users can update their own video sessions" ON public.video_watching_sessions;
    DROP POLICY IF EXISTS "Admins can view all video sessions" ON public.video_watching_sessions;
    
    -- Create new policies
    CREATE POLICY "Users can view their own video sessions" ON public.video_watching_sessions
        FOR SELECT USING (auth.uid() = user_id);

    CREATE POLICY "Users can insert their own video sessions" ON public.video_watching_sessions
        FOR INSERT WITH CHECK (auth.uid() = user_id);

    CREATE POLICY "Users can update their own video sessions" ON public.video_watching_sessions
        FOR UPDATE USING (auth.uid() = user_id);

    CREATE POLICY "Admins can view all video sessions" ON public.video_watching_sessions
        FOR SELECT USING (
            EXISTS (
                SELECT 1 FROM public.user_roles 
                WHERE user_id = auth.uid() 
                AND role = 'admin'
            )
        );
END $$; 