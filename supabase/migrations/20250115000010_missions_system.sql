-- Create missions system tables
-- This migration adds the missions and user_missions tables for the MissionLog widget

-- Create missions table
CREATE TABLE IF NOT EXISTS public.missions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK (category IN ('DAILY', 'WEEKLY', 'MAIN_QUEST')),
    requirements JSONB NOT NULL, -- e.g., {"type": "complete_lessons", "count": 3}
    rewards JSONB NOT NULL, -- e.g., {"xp": 500, "items": ["streak_shield"]}
    is_active BOOLEAN DEFAULT TRUE,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create user_missions table for tracking user progress
CREATE TABLE IF NOT EXISTS public.user_missions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    mission_id UUID REFERENCES public.missions(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED', 'CLAIMED')),
    progress JSONB DEFAULT '{}', -- e.g., {"current": 1, "target": 3}
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    claimed_at TIMESTAMPTZ,
    UNIQUE(user_id, mission_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_missions_category ON public.missions(category);
CREATE INDEX IF NOT EXISTS idx_missions_active ON public.missions(is_active);
CREATE INDEX IF NOT EXISTS idx_user_missions_user_id ON public.user_missions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_missions_status ON public.user_missions(status);

-- Enable RLS
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_missions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Anyone can view active missions" ON public.missions
FOR SELECT USING (is_active = true);

CREATE POLICY "Users can view own mission progress" ON public.user_missions
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own mission progress" ON public.user_missions
FOR UPDATE USING (auth.uid() = user_id);

-- Insert some sample missions
INSERT INTO public.missions (title, description, category, requirements, rewards, order_index) VALUES
-- Daily Missions
('Daily Catalyst', 'Complete at least 1 lesson today', 'DAILY', '{"type": "complete_lessons", "count": 1}', '{"xp": 100, "streak_points": 1}', 1),
('Knowledge Seeker', 'Watch 2 educational videos', 'DAILY', '{"type": "watch_videos", "count": 2}', '{"xp": 150, "fragments": 1}', 2),
('Habit Builder', 'Log 3 habits today', 'DAILY', '{"type": "log_habits", "count": 3}', '{"xp": 75, "streak_shields": 1}', 3),

-- Weekly Missions
('Chapter Master', 'Complete 3 full chapters this week', 'WEEKLY', '{"type": "complete_chapters", "count": 3}', '{"xp": 1000, "fragments": 3, "streak_shields": 2}', 1),
('Consistency Champion', 'Maintain a 7-day streak', 'WEEKLY', '{"type": "maintain_streak", "count": 7}', '{"xp": 1500, "title": "Streak Master"}', 2),
('Social Butterfly', 'Engage with community 5 times', 'WEEKLY', '{"type": "community_interactions", "count": 5}', '{"xp": 800, "social_points": 100}', 3),

-- Main Quest Missions
('Ignition Graduate', 'Complete the Ignition school', 'MAIN_QUEST', '{"type": "complete_school", "school": "ignition"}', '{"xp": 5000, "title": "Ignition Master", "badge": "ignition_graduate"}', 1),
('Transformation Seeker', 'Reach Level 25', 'MAIN_QUEST', '{"type": "reach_level", "level": 25}', '{"xp": 10000, "title": "Transformation Seeker", "special_ability": "double_xp_weekends"}', 2),
('Human Catalyst', 'Complete all schools and reach Level 50', 'MAIN_QUEST', '{"type": "reach_max_level", "level": 50}', '{"xp": 25000, "title": "The Human Catalyst", "ultimate_reward": true}', 3)

ON CONFLICT DO NOTHING;

-- Function to get user missions with progress
CREATE OR REPLACE FUNCTION public.get_user_missions_with_progress(user_uuid UUID)
RETURNS TABLE(
    mission_id UUID,
    title TEXT,
    description TEXT,
    category TEXT,
    requirements JSONB,
    rewards JSONB,
    status TEXT,
    progress JSONB,
    progress_percentage DECIMAL,
    can_claim BOOLEAN,
    order_index INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        m.id as mission_id,
        m.title,
        m.description,
        m.category,
        m.requirements,
        m.rewards,
        COALESCE(um.status, 'ACTIVE') as status,
        COALESCE(um.progress, '{"current": 0}') as progress,
        CASE 
            WHEN um.status = 'COMPLETED' OR um.status = 'CLAIMED' THEN 100.0
            WHEN um.progress IS NULL THEN 0.0
            ELSE LEAST(100.0, ROUND(
                (COALESCE((um.progress->>'current')::INTEGER, 0)::DECIMAL / 
                 GREATEST(1, (m.requirements->>'count')::INTEGER)::DECIMAL) * 100, 2
            ))
        END as progress_percentage,
        (um.status = 'COMPLETED') as can_claim,
        m.order_index
    FROM public.missions m
    LEFT JOIN public.user_missions um ON m.id = um.mission_id AND um.user_id = user_uuid
    WHERE m.is_active = true
    ORDER BY m.category, m.order_index;
END;
$$;

-- Function to claim mission rewards
CREATE OR REPLACE FUNCTION public.claim_mission_reward(user_uuid UUID, mission_uuid UUID)
RETURNS TABLE(
    success BOOLEAN,
    xp_awarded INTEGER,
    rewards_granted JSONB,
    error_message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    mission_record RECORD;
    user_mission_record RECORD;
    xp_to_award INTEGER := 0;
    current_xp INTEGER := 0;
BEGIN
    -- Get mission details
    SELECT * INTO mission_record FROM public.missions WHERE id = mission_uuid AND is_active = true;
    IF NOT FOUND THEN
        RETURN QUERY SELECT false, 0, '{}'::JSONB, 'Mission not found or inactive';
        RETURN;
    END IF;

    -- Get user mission progress
    SELECT * INTO user_mission_record FROM public.user_missions 
    WHERE user_id = user_uuid AND mission_id = mission_uuid AND status = 'COMPLETED';
    
    IF NOT FOUND THEN
        RETURN QUERY SELECT false, 0, '{}'::JSONB, 'Mission not completed or already claimed';
        RETURN;
    END IF;

    -- Extract XP reward
    xp_to_award := COALESCE((mission_record.rewards->>'xp')::INTEGER, 0);

    -- Update user progress XP
    IF xp_to_award > 0 THEN
        UPDATE public.user_progress 
        SET total_xp = COALESCE(total_xp, 0) + xp_to_award,
            updated_at = NOW()
        WHERE user_id = user_uuid;
    END IF;

    -- Mark mission as claimed
    UPDATE public.user_missions 
    SET status = 'CLAIMED', claimed_at = NOW()
    WHERE user_id = user_uuid AND mission_id = mission_uuid;

    -- Return success
    RETURN QUERY SELECT true, xp_to_award, mission_record.rewards, NULL::TEXT;
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.get_user_missions_with_progress(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_mission_reward(UUID, UUID) TO authenticated;
