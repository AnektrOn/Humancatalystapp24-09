-- Create global events system tables (FIXED VERSION)
-- This migration adds the global_events and user_event_contributions tables

-- Drop tables if they exist (to ensure clean creation)
DROP TABLE IF EXISTS public.user_event_contributions CASCADE;
DROP TABLE IF EXISTS public.global_events CASCADE;

-- Create global_events table
CREATE TABLE public.global_events (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    goal_metric TEXT NOT NULL, -- e.g., 'HABITS_COMPLETED', 'LESSONS_WATCHED', 'XP_EARNED'
    current_progress BIGINT DEFAULT 0,
    goal_target BIGINT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    reward_description TEXT,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create user_event_contributions table
CREATE TABLE public.user_event_contributions (
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    event_id INT REFERENCES public.global_events(id) ON DELETE CASCADE,
    contribution_count INT DEFAULT 0,
    last_contribution_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, event_id)
);

-- Create indexes for better performance
CREATE INDEX idx_global_events_active ON public.global_events(is_active);
CREATE INDEX idx_global_events_expires ON public.global_events(expires_at);
CREATE INDEX idx_global_events_metric ON public.global_events(goal_metric);
CREATE INDEX idx_user_contributions_user_id ON public.user_event_contributions(user_id);
CREATE INDEX idx_user_contributions_event_id ON public.user_event_contributions(event_id);

-- Enable RLS
ALTER TABLE public.global_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_event_contributions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Anyone can view active global events" ON public.global_events
FOR SELECT USING (is_active = true);

CREATE POLICY "Users can view own contributions" ON public.user_event_contributions
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own contributions" ON public.user_event_contributions
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own contributions" ON public.user_event_contributions
FOR UPDATE USING (auth.uid() = user_id);

-- Insert sample global events
INSERT INTO public.global_events (title, description, goal_metric, current_progress, goal_target, reward_description, expires_at) VALUES
('Beacon Recharge!', 'Help power up the Community Beacon by completing habits together!', 'HABITS_COMPLETED', 12847, 25000, 'Unlock exclusive "Beacon Guardian" badge and 1000 XP for all participants', NOW() + INTERVAL '7 days'),
('Cosmic Learning Surge', 'Unite to watch educational content and expand our collective knowledge!', 'LESSONS_WATCHED', 3456, 10000, 'Special "Knowledge Seeker" title and rare cosmic fragments', NOW() + INTERVAL '5 days'),
('XP Constellation', 'Gather experience points to light up the night sky with learning!', 'XP_EARNED', 145789, 500000, 'Constellation achievement and double XP weekend for everyone', NOW() + INTERVAL '10 days');

-- Function to get active global event with user contribution
CREATE OR REPLACE FUNCTION public.get_active_global_event_with_contribution(user_uuid UUID)
RETURNS TABLE(
    event_id INTEGER,
    title TEXT,
    description TEXT,
    goal_metric TEXT,
    current_progress BIGINT,
    goal_target BIGINT,
    progress_percentage DECIMAL,
    reward_description TEXT,
    expires_at TIMESTAMPTZ,
    time_remaining TEXT,
    user_contribution INT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ge.id as event_id,
        ge.title,
        ge.description,
        ge.goal_metric,
        ge.current_progress,
        ge.goal_target,
        ROUND((ge.current_progress::DECIMAL / GREATEST(ge.goal_target::DECIMAL, 1)) * 100, 2) as progress_percentage,
        ge.reward_description,
        ge.expires_at,
        CASE 
            WHEN ge.expires_at IS NULL THEN 'No expiry'
            WHEN ge.expires_at > NOW() THEN
                CASE 
                    WHEN EXTRACT(EPOCH FROM (ge.expires_at - NOW())) > 86400 THEN
                        FLOOR(EXTRACT(EPOCH FROM (ge.expires_at - NOW())) / 86400) || 'd ' ||
                        FLOOR(MOD(EXTRACT(EPOCH FROM (ge.expires_at - NOW())), 86400) / 3600) || 'h'
                    WHEN EXTRACT(EPOCH FROM (ge.expires_at - NOW())) > 3600 THEN
                        FLOOR(EXTRACT(EPOCH FROM (ge.expires_at - NOW())) / 3600) || 'h ' ||
                        FLOOR(MOD(EXTRACT(EPOCH FROM (ge.expires_at - NOW())), 3600) / 60) || 'm'
                    ELSE
                        FLOOR(EXTRACT(EPOCH FROM (ge.expires_at - NOW())) / 60) || 'm'
                END
            ELSE 'Expired'
        END as time_remaining,
        COALESCE(uec.contribution_count, 0) as user_contribution
    FROM public.global_events ge
    LEFT JOIN public.user_event_contributions uec ON ge.id = uec.event_id AND uec.user_id = user_uuid
    WHERE ge.is_active = true 
    AND (ge.expires_at IS NULL OR ge.expires_at > NOW())
    ORDER BY ge.created_at DESC
    LIMIT 1;
END;
$$;

-- Function to contribute to global event
CREATE OR REPLACE FUNCTION public.contribute_to_global_event(
    user_uuid UUID,
    metric_type TEXT,
    contribution_amount INT DEFAULT 1
)
RETURNS TABLE(
    success BOOLEAN,
    event_updated BOOLEAN,
    new_progress BIGINT,
    user_total_contribution INT,
    error_message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    active_event_id INTEGER;
    new_event_progress BIGINT;
    new_user_contribution INTEGER;
BEGIN
    -- Get active event for this metric
    SELECT id INTO active_event_id 
    FROM public.global_events 
    WHERE is_active = true 
    AND goal_metric = metric_type 
    AND (expires_at IS NULL OR expires_at > NOW())
    ORDER BY created_at DESC 
    LIMIT 1;

    IF active_event_id IS NULL THEN
        RETURN QUERY SELECT false, false, 0::BIGINT, 0, 'No active event for this metric type';
        RETURN;
    END IF;

    -- Update global event progress
    UPDATE public.global_events 
    SET current_progress = current_progress + contribution_amount,
        updated_at = NOW()
    WHERE id = active_event_id
    RETURNING current_progress INTO new_event_progress;

    -- Upsert user contribution
    INSERT INTO public.user_event_contributions (user_id, event_id, contribution_count, last_contribution_at)
    VALUES (user_uuid, active_event_id, contribution_amount, NOW())
    ON CONFLICT (user_id, event_id)
    DO UPDATE SET 
        contribution_count = user_event_contributions.contribution_count + contribution_amount,
        last_contribution_at = NOW()
    RETURNING contribution_count INTO new_user_contribution;

    RETURN QUERY SELECT true, true, new_event_progress, new_user_contribution, NULL::TEXT;
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.get_active_global_event_with_contribution(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.contribute_to_global_event(UUID, TEXT, INT) TO authenticated;
