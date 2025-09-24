-- EPIC 2, Feature 2.2: Limited-Time Cosmic Events
-- This migration implements the cosmic events system for creating urgency and FOMO

-- Table to store cosmic events
CREATE TABLE IF NOT EXISTS public.cosmic_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    event_modifier_json JSONB, -- e.g., {"xp_multiplier": 2, "school": "transformation"}
    exclusive_reward_id UUID REFERENCES public.reward_items(id),
    banner_image_url TEXT,
    event_type TEXT NOT NULL DEFAULT 'MODIFIER' CHECK (event_type IN ('MODIFIER', 'COLLECTION', 'COMPETITION')),
    is_active BOOLEAN DEFAULT TRUE,
    max_participants INT, -- For limited participation events
    current_participants INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table to track user participation in events
CREATE TABLE IF NOT EXISTS public.user_event_participation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    event_id UUID REFERENCES public.cosmic_events(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    progress_data JSONB DEFAULT '{}', -- Event-specific progress tracking
    rewards_claimed BOOLEAN DEFAULT FALSE,
    final_score INT DEFAULT 0,
    UNIQUE(user_id, event_id)
);

-- Table for event leaderboards
CREATE TABLE IF NOT EXISTS public.event_leaderboards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES public.cosmic_events(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    score INT NOT NULL DEFAULT 0,
    rank INT,
    achievements_data JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(event_id, user_id)
);

-- Enable RLS on new tables
ALTER TABLE public.cosmic_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_event_participation ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_leaderboards ENABLE ROW LEVEL SECURITY;

-- RLS Policies for cosmic_events (public read access for active events)
CREATE POLICY "Anyone can view active events" ON public.cosmic_events
FOR SELECT USING (is_active = true AND start_time <= NOW() AND end_time >= NOW());

-- RLS Policies for user_event_participation
CREATE POLICY "Users can view own participation" ON public.user_event_participation
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own participation" ON public.user_event_participation
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own participation" ON public.user_event_participation
FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for event_leaderboards (public read for leaderboards)
CREATE POLICY "Anyone can view leaderboards" ON public.event_leaderboards
FOR SELECT USING (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_cosmic_events_active ON public.cosmic_events(is_active, start_time, end_time);
CREATE INDEX IF NOT EXISTS idx_cosmic_events_time ON public.cosmic_events(start_time, end_time);
CREATE INDEX IF NOT EXISTS idx_user_event_participation_user ON public.user_event_participation(user_id);
CREATE INDEX IF NOT EXISTS idx_user_event_participation_event ON public.user_event_participation(event_id);
CREATE INDEX IF NOT EXISTS idx_event_leaderboards_event_rank ON public.event_leaderboards(event_id, rank);

-- Function to get currently active event
CREATE OR REPLACE FUNCTION public.get_active_cosmic_event()
RETURNS TABLE(
    id UUID,
    title TEXT,
    description TEXT,
    start_time TIMESTAMPTZ,
    end_time TIMESTAMPTZ,
    event_modifier_json JSONB,
    exclusive_reward_id UUID,
    banner_image_url TEXT,
    event_type TEXT,
    max_participants INT,
    current_participants INT,
    time_remaining_seconds INT,
    user_participating BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_user_id UUID;
BEGIN
    -- Get current user ID
    current_user_id := auth.uid();
    
    RETURN QUERY
    SELECT 
        ce.id,
        ce.title,
        ce.description,
        ce.start_time,
        ce.end_time,
        ce.event_modifier_json,
        ce.exclusive_reward_id,
        ce.banner_image_url,
        ce.event_type,
        ce.max_participants,
        ce.current_participants,
        EXTRACT(EPOCH FROM (ce.end_time - NOW()))::INT as time_remaining_seconds,
        CASE 
            WHEN current_user_id IS NULL THEN FALSE
            ELSE EXISTS(
                SELECT 1 FROM public.user_event_participation uep 
                WHERE uep.user_id = current_user_id AND uep.event_id = ce.id
            )
        END as user_participating
    FROM public.cosmic_events ce
    WHERE ce.is_active = true 
    AND ce.start_time <= NOW() 
    AND ce.end_time >= NOW()
    ORDER BY ce.start_time DESC
    LIMIT 1;
END;
$$;

-- Function to join a cosmic event
CREATE OR REPLACE FUNCTION public.join_cosmic_event(event_uuid UUID)
RETURNS TABLE(success BOOLEAN, message TEXT, event_title TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_uuid UUID;
    event_record RECORD;
BEGIN
    -- Get current user
    user_uuid := auth.uid();
    IF user_uuid IS NULL THEN
        RETURN QUERY SELECT FALSE, 'User not authenticated'::TEXT, ''::TEXT;
        RETURN;
    END IF;
    
    -- Get event details
    SELECT * INTO event_record
    FROM public.cosmic_events
    WHERE id = event_uuid
    AND is_active = true
    AND start_time <= NOW()
    AND end_time >= NOW();
    
    IF event_record IS NULL THEN
        RETURN QUERY SELECT FALSE, 'Event not found or not active'::TEXT, ''::TEXT;
        RETURN;
    END IF;
    
    -- Check if already participating
    IF EXISTS(SELECT 1 FROM public.user_event_participation WHERE user_id = user_uuid AND event_id = event_uuid) THEN
        RETURN QUERY SELECT FALSE, 'Already participating in this event'::TEXT, event_record.title;
        RETURN;
    END IF;
    
    -- Check participant limit
    IF event_record.max_participants IS NOT NULL AND event_record.current_participants >= event_record.max_participants THEN
        RETURN QUERY SELECT FALSE, 'Event is at maximum capacity'::TEXT, event_record.title;
        RETURN;
    END IF;
    
    -- Join the event
    INSERT INTO public.user_event_participation (user_id, event_id)
    VALUES (user_uuid, event_uuid);
    
    -- Update participant count
    UPDATE public.cosmic_events
    SET current_participants = current_participants + 1,
        updated_at = NOW()
    WHERE id = event_uuid;
    
    RETURN QUERY SELECT TRUE, 'Successfully joined event'::TEXT, event_record.title;
END;
$$;

-- Function to apply event modifiers to XP gains
CREATE OR REPLACE FUNCTION public.apply_event_modifiers_to_xp(
    base_xp INT,
    activity_school TEXT DEFAULT NULL
)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    active_event RECORD;
    modifier_value DECIMAL;
    school_filter TEXT;
    final_xp INT;
BEGIN
    -- Start with base XP
    final_xp := base_xp;
    
    -- Get active event
    SELECT * INTO active_event
    FROM public.cosmic_events
    WHERE is_active = true
    AND start_time <= NOW()
    AND end_time >= NOW()
    AND event_modifier_json IS NOT NULL
    LIMIT 1;
    
    IF active_event IS NOT NULL THEN
        -- Check if event has XP multiplier
        IF active_event.event_modifier_json ? 'xp_multiplier' THEN
            modifier_value := (active_event.event_modifier_json->>'xp_multiplier')::DECIMAL;
            
            -- Check if school filter applies
            IF active_event.event_modifier_json ? 'school' THEN
                school_filter := active_event.event_modifier_json->>'school';
                -- Only apply modifier if school matches or no school specified
                IF activity_school IS NULL OR activity_school = school_filter THEN
                    final_xp := ROUND(base_xp * modifier_value);
                END IF;
            ELSE
                -- No school filter, apply to all
                final_xp := ROUND(base_xp * modifier_value);
            END IF;
        END IF;
        
        -- Check for fragment multiplier
        IF active_event.event_modifier_json ? 'fragment_multiplier' THEN
            -- This would be handled by the fragment awarding system
            -- Just noting it exists for future enhancement
        END IF;
    END IF;
    
    RETURN final_xp;
END;
$$;

-- Insert sample cosmic events
INSERT INTO public.cosmic_events (
    title, 
    description, 
    start_time, 
    end_time, 
    event_modifier_json, 
    exclusive_reward_id,
    event_type,
    max_participants
) VALUES 
(
    'Stellar Convergence Weekend',
    'A rare cosmic alignment doubles all XP gains! The stars have aligned to supercharge your learning journey.',
    NOW() - INTERVAL '1 hour',
    NOW() + INTERVAL '47 hours',
    '{"xp_multiplier": 2.0, "fragment_multiplier": 1.5}',
    NULL,
    'MODIFIER',
    NULL
),
(
    'Transformation School Focus',
    'Channel the power of metamorphosis! Triple XP for all Transformation school activities.',
    NOW() + INTERVAL '2 days',
    NOW() + INTERVAL '5 days',
    '{"xp_multiplier": 3.0, "school": "transformation"}',
    (SELECT id FROM public.reward_items WHERE display_name = 'Cosmic Dragon Banner' LIMIT 1),
    'MODIFIER',
    500
),
(
    'Fragment Rush Hour',
    'The cosmic fabric is unstable! Fragments drop at 5x the normal rate for the next 6 hours.',
    NOW() + INTERVAL '1 week',
    NOW() + INTERVAL '1 week 6 hours',
    '{"fragment_multiplier": 5.0, "xp_multiplier": 1.0}',
    NULL,
    'COLLECTION',
    1000
)
ON CONFLICT (id) DO NOTHING;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.get_active_cosmic_event() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.join_cosmic_event(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.apply_event_modifiers_to_xp(INT, TEXT) TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE public.cosmic_events IS 'Stores limited-time events that modify gameplay and create urgency';
COMMENT ON TABLE public.user_event_participation IS 'Tracks which users are participating in which events';
COMMENT ON TABLE public.event_leaderboards IS 'Rankings and scores for competitive events';
COMMENT ON FUNCTION public.get_active_cosmic_event() IS 'Returns the currently active cosmic event with user participation status';
COMMENT ON FUNCTION public.join_cosmic_event(UUID) IS 'Allows users to join an active cosmic event';
COMMENT ON FUNCTION public.apply_event_modifiers_to_xp(INT, TEXT) IS 'Applies active event modifiers to XP calculations';
