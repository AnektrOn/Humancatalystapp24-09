-- EPIC 3, Feature 3.2: Global "Beacon Charge" Events
-- This migration implements collaborative platform-wide goal system

-- Table to store global community events
CREATE TABLE IF NOT EXISTS public.global_events (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    goal_metric TEXT NOT NULL, -- 'LESSONS_COMPLETED', 'HABITS_COMPLETED', 'XP_EARNED', 'STREAKS_MAINTAINED'
    current_progress BIGINT DEFAULT 0,
    goal_target BIGINT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    reward_description TEXT,
    reward_type TEXT DEFAULT 'COMMUNITY_BONUS', -- 'XP_WEEKEND', 'FRAGMENT_BOOST', 'COMMUNITY_BONUS'
    reward_config JSONB, -- Configuration for the reward (e.g., multipliers, durations)
    start_time TIMESTAMPTZ DEFAULT NOW(),
    end_time TIMESTAMPTZ,
    completion_time TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table to track individual user contributions to global events
CREATE TABLE IF NOT EXISTS public.user_global_contributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    global_event_id INT REFERENCES public.global_events(id) ON DELETE CASCADE,
    contribution_amount INT NOT NULL DEFAULT 1,
    contribution_type TEXT NOT NULL, -- Same as goal_metric
    contributed_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, global_event_id, contribution_type, contributed_at)
);

-- Enable RLS on new tables
ALTER TABLE public.global_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_global_contributions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for global_events (public read access for active events)
CREATE POLICY "Anyone can view active global events" ON public.global_events
FOR SELECT USING (is_active = true);

-- RLS Policies for user_global_contributions  
CREATE POLICY "Users can view own contributions" ON public.user_global_contributions
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own contributions" ON public.user_global_contributions
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_global_events_active ON public.global_events(is_active, start_time, end_time);
CREATE INDEX IF NOT EXISTS idx_global_events_metric ON public.global_events(goal_metric, is_active);
CREATE INDEX IF NOT EXISTS idx_user_contributions_user ON public.user_global_contributions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_contributions_event ON public.user_global_contributions(global_event_id);

-- Function to get active global events
CREATE OR REPLACE FUNCTION public.get_active_global_events()
RETURNS TABLE(
    id INT,
    title TEXT,
    description TEXT,
    goal_metric TEXT,
    current_progress BIGINT,
    goal_target BIGINT,
    progress_percentage DECIMAL,
    reward_description TEXT,
    reward_type TEXT,
    time_remaining_hours INT,
    is_completed BOOLEAN,
    user_contribution BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_user_id UUID;
BEGIN
    current_user_id := auth.uid();
    
    RETURN QUERY
    SELECT 
        ge.id,
        ge.title,
        ge.description,
        ge.goal_metric,
        ge.current_progress,
        ge.goal_target,
        ROUND((ge.current_progress::DECIMAL / ge.goal_target::DECIMAL) * 100, 2) as progress_percentage,
        ge.reward_description,
        ge.reward_type,
        CASE 
            WHEN ge.end_time IS NOT NULL THEN 
                GREATEST(0, EXTRACT(HOURS FROM (ge.end_time - NOW())))::INT
            ELSE NULL 
        END as time_remaining_hours,
        (ge.current_progress >= ge.goal_target OR ge.completion_time IS NOT NULL) as is_completed,
        COALESCE(user_contrib.total_contribution, 0) as user_contribution
    FROM public.global_events ge
    LEFT JOIN (
        SELECT 
            global_event_id, 
            SUM(contribution_amount) as total_contribution
        FROM public.user_global_contributions
        WHERE user_id = current_user_id
        GROUP BY global_event_id
    ) user_contrib ON user_contrib.global_event_id = ge.id
    WHERE ge.is_active = true
    AND (ge.end_time IS NULL OR ge.end_time > NOW())
    ORDER BY ge.created_at DESC;
END;
$$;

-- Function to contribute to global events
CREATE OR REPLACE FUNCTION public.contribute_to_global_events(
    metric_type TEXT,
    contribution_amount INT DEFAULT 1
)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_uuid UUID;
    events_updated INT := 0;
    event_record RECORD;
BEGIN
    user_uuid := auth.uid();
    IF user_uuid IS NULL THEN
        RETURN 0;
    END IF;
    
    -- Find all active events that match this metric
    FOR event_record IN 
        SELECT id, goal_metric, current_progress, goal_target
        FROM public.global_events
        WHERE is_active = true
        AND goal_metric = metric_type
        AND (end_time IS NULL OR end_time > NOW())
        AND (current_progress < goal_target OR completion_time IS NULL)
    LOOP
        -- Update the global progress
        UPDATE public.global_events
        SET 
            current_progress = current_progress + contribution_amount,
            updated_at = NOW(),
            completion_time = CASE 
                WHEN current_progress + contribution_amount >= goal_target 
                AND completion_time IS NULL 
                THEN NOW() 
                ELSE completion_time 
            END
        WHERE id = event_record.id;
        
        -- Record user contribution
        INSERT INTO public.user_global_contributions (
            user_id, global_event_id, contribution_amount, contribution_type
        ) VALUES (
            user_uuid, event_record.id, contribution_amount, metric_type
        );
        
        events_updated := events_updated + 1;
    END LOOP;
    
    RETURN events_updated;
END;
$$;

-- Function to get global event leaderboard contributors
CREATE OR REPLACE FUNCTION public.get_global_event_contributors(event_id INT)
RETURNS TABLE(
    user_id UUID,
    display_name TEXT,
    total_contribution BIGINT,
    rank INT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ugc.user_id,
        p.display_name,
        SUM(ugc.contribution_amount) as total_contribution,
        RANK() OVER (ORDER BY SUM(ugc.contribution_amount) DESC) as rank
    FROM public.user_global_contributions ugc
    JOIN public.profiles p ON ugc.user_id = p.id
    WHERE ugc.global_event_id = event_id
    GROUP BY ugc.user_id, p.display_name
    ORDER BY total_contribution DESC
    LIMIT 50;
END;
$$;

-- Function to get user's global event statistics
CREATE OR REPLACE FUNCTION public.get_user_global_stats(user_uuid UUID)
RETURNS TABLE(
    total_events_participated INT,
    total_contribution BIGINT,
    events_completed INT,
    average_contribution DECIMAL
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(DISTINCT ugc.global_event_id)::INT as total_events_participated,
        COALESCE(SUM(ugc.contribution_amount), 0) as total_contribution,
        COUNT(DISTINCT CASE WHEN ge.completion_time IS NOT NULL THEN ugc.global_event_id END)::INT as events_completed,
        CASE 
            WHEN COUNT(DISTINCT ugc.global_event_id) > 0 
            THEN ROUND(SUM(ugc.contribution_amount)::DECIMAL / COUNT(DISTINCT ugc.global_event_id), 2)
            ELSE 0::DECIMAL 
        END as average_contribution
    FROM public.user_global_contributions ugc
    JOIN public.global_events ge ON ugc.global_event_id = ge.id
    WHERE ugc.user_id = user_uuid;
END;
$$;

-- Insert sample global events
INSERT INTO public.global_events (
    title, 
    description, 
    goal_metric, 
    goal_target, 
    reward_description,
    reward_type,
    reward_config,
    end_time
) VALUES 
(
    'Million Lesson Milestone',
    'Let''s complete one million lessons together as a community! Every lesson brings us closer to unlocking amazing rewards for everyone.',
    'LESSONS_COMPLETED',
    1000000,
    'Unlock 3x XP Weekend for all users when completed!',
    'XP_WEEKEND',
    '{"xp_multiplier": 3.0, "duration_hours": 48}',
    NOW() + INTERVAL '30 days'
),
(
    'Habit Champions Unite',
    'Build better habits together! Our goal is to complete 500,000 habit check-ins as a community.',
    'HABITS_COMPLETED', 
    500000,
    'Community Fragment Boost - 2x fragment discovery rate for 1 week!',
    'FRAGMENT_BOOST',
    '{"fragment_multiplier": 2.0, "duration_hours": 168}',
    NOW() + INTERVAL '21 days'
),
(
    'Collective Enlightenment',
    'Together we rise! Let''s earn 100 million XP as a global community and unlock the Cosmic Celebration.',
    'XP_EARNED',
    100000000,
    'Exclusive Cosmic Crown cosmetic for all participants + Double Stellar Flare rewards for 1 week',
    'COMMUNITY_BONUS',
    '{"stellar_flare_multiplier": 2.0, "exclusive_cosmetic": "cosmic_crown", "duration_hours": 168}',
    NOW() + INTERVAL '45 days'
),
(
    'Streak Solidarity',
    'Strength in numbers! Let''s maintain 10,000 daily streaks simultaneously to show our collective commitment.',
    'STREAKS_MAINTAINED',
    10000,
    'Community Streak Shield - Everyone gets 3 streak shields!',
    'COMMUNITY_BONUS',
    '{"streak_shields": 3, "applies_to": "all_users"}',
    NOW() + INTERVAL '14 days'
)
ON CONFLICT (id) DO NOTHING;

-- Modified function to integrate with existing XP/activity systems
CREATE OR REPLACE FUNCTION public.award_xp_with_global_contribution(
    user_uuid UUID,
    xp_amount INT,
    activity_type TEXT DEFAULT 'lesson'
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    events_contributed INT;
BEGIN
    -- Award XP (this would be handled by existing systems)
    -- Here we just handle the global contribution part
    
    -- Map activity types to global event metrics
    CASE activity_type
        WHEN 'lesson' THEN
            SELECT public.contribute_to_global_events('LESSONS_COMPLETED', 1) INTO events_contributed;
            SELECT public.contribute_to_global_events('XP_EARNED', xp_amount) INTO events_contributed;
        WHEN 'habit' THEN
            SELECT public.contribute_to_global_events('HABITS_COMPLETED', 1) INTO events_contributed;
        WHEN 'quiz' THEN
            SELECT public.contribute_to_global_events('LESSONS_COMPLETED', 1) INTO events_contributed;
            SELECT public.contribute_to_global_events('XP_EARNED', xp_amount) INTO events_contributed;
        WHEN 'streak' THEN
            SELECT public.contribute_to_global_events('STREAKS_MAINTAINED', 1) INTO events_contributed;
        ELSE
            -- Default to XP contribution for other activities
            SELECT public.contribute_to_global_events('XP_EARNED', xp_amount) INTO events_contributed;
    END CASE;
    
    RETURN events_contributed > 0;
END;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.get_active_global_events() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.contribute_to_global_events(TEXT, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_global_event_contributors(INT) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.get_user_global_stats(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.award_xp_with_global_contribution(UUID, INT, TEXT) TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE public.global_events IS 'Platform-wide collaborative events where all users contribute toward shared goals';
COMMENT ON TABLE public.user_global_contributions IS 'Tracks individual user contributions to global community events';
COMMENT ON FUNCTION public.get_active_global_events() IS 'Returns all active global events with progress and user contribution data';
COMMENT ON FUNCTION public.contribute_to_global_events(TEXT, INT) IS 'Records contributions to matching global events when users complete activities';
COMMENT ON FUNCTION public.get_global_event_contributors(INT) IS 'Returns leaderboard of top contributors for a specific global event';
COMMENT ON FUNCTION public.get_user_global_stats(UUID) IS 'Returns comprehensive statistics about user participation in global events';
