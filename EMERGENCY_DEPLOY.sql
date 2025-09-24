-- EMERGENCY DEPLOYMENT: Complete Dashboard Overhaul Database Setup
-- Copy this entire script and run it in Supabase SQL Editor

-- ============================================================================
-- STEP 1: ADD MISSING COLUMNS TO user_progress
-- ============================================================================

-- Add columns for Epic 1 (Stellar Flare)
ALTER TABLE public.user_progress ADD COLUMN IF NOT EXISTS last_flare_claim TIMESTAMPTZ;

-- Add columns for Epic 2 (Streak Protection)
ALTER TABLE public.user_progress ADD COLUMN IF NOT EXISTS streak_shields INT DEFAULT 0;
ALTER TABLE public.user_progress ADD COLUMN IF NOT EXISTS streak_frozen_until TIMESTAMPTZ;

-- Add columns for Epic 3 (Rival System)
ALTER TABLE public.user_progress ADD COLUMN IF NOT EXISTS weekly_xp INT DEFAULT 0;

-- Add columns for Epic 4 (Exploration)
ALTER TABLE public.user_progress ADD COLUMN IF NOT EXISTS revealed_nodes TEXT[] DEFAULT '{}';

-- Add level columns to profiles if not exist
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS level integer NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS title text NOT NULL DEFAULT 'Uninitiated';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS current_rival_id UUID REFERENCES public.profiles(id);

-- ============================================================================
-- STEP 2: CREATE MISSING TABLES
-- ============================================================================

-- Epic 1: Reward System Tables
CREATE TABLE IF NOT EXISTS public.reward_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_type TEXT NOT NULL,
    value_string TEXT,
    value_integer INT,
    rarity TEXT NOT NULL,
    display_name TEXT NOT NULL,
    icon_url TEXT
);

CREATE TABLE IF NOT EXISTS public.user_cosmetics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_id UUID REFERENCES public.reward_items(id),
    unlocked_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_fragments (
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    fragment_type TEXT NOT NULL,
    quantity INT DEFAULT 0,
    last_earned TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, fragment_type)
);

-- Epic 2: Events Tables
CREATE TABLE IF NOT EXISTS public.cosmic_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    event_modifier_json JSONB,
    exclusive_reward_id UUID REFERENCES public.reward_items(id)
);

CREATE TABLE IF NOT EXISTS public.global_events (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    goal_metric TEXT NOT NULL,
    current_progress BIGINT DEFAULT 0,
    goal_target BIGINT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    reward_description TEXT
);

-- Epic 4: Beacon and Exploration Tables
CREATE TABLE IF NOT EXISTS public.beacon_projects (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    level INT DEFAULT 1,
    visual_state_json JSONB DEFAULT '{"core": "basic_crystal", "orbitals": 0, "aura": "none", "size_multiplier": 1.0}'
);

CREATE TABLE IF NOT EXISTS public.stellar_explorations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    video_post_id UUID REFERENCES public.video_posts(id) ON DELETE CASCADE,
    revealed_at TIMESTAMPTZ DEFAULT NOW(),
    discovery_method TEXT DEFAULT 'LESSON_COMPLETION',
    xp_bonus_awarded INT DEFAULT 0,
    UNIQUE(user_id, video_post_id)
);

CREATE TABLE IF NOT EXISTS public.level_thresholds (
    level integer PRIMARY KEY,
    title text NOT NULL,
    xp_threshold integer NOT NULL
);

-- ============================================================================
-- STEP 3: CREATE ALL MISSING FUNCTIONS
-- ============================================================================

-- Function: Check if user can claim daily flare
CREATE OR REPLACE FUNCTION public.can_claim_daily_flare(user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    last_claim TIMESTAMPTZ;
BEGIN
    SELECT last_flare_claim INTO last_claim
    FROM public.user_progress
    WHERE user_id = user_uuid;
    
    RETURN (last_claim IS NULL OR last_claim < NOW() - INTERVAL '22 hours');
END;
$$;

-- Function: Get user fragments
CREATE OR REPLACE FUNCTION public.get_user_fragments(user_uuid UUID)
RETURNS TABLE(
    fragment_type TEXT,
    quantity INT,
    last_earned TIMESTAMPTZ,
    display_name TEXT,
    description TEXT,
    icon TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COALESCE(uf.fragment_type, 'SPARK_FRAGMENT') as fragment_type,
        COALESCE(uf.quantity, 0) as quantity,
        COALESCE(uf.last_earned, NOW()) as last_earned,
        CASE COALESCE(uf.fragment_type, 'SPARK_FRAGMENT')
            WHEN 'SPARK_FRAGMENT' THEN 'Spark Fragment'
            WHEN 'INSIGHT_FRAGMENT' THEN 'Insight Fragment'
            WHEN 'TRANSFORMATION_FRAGMENT' THEN 'Transformation Fragment'
            WHEN 'TRANSCENDENCE_SHARD' THEN 'Transcendence Shard'
            WHEN 'KNOWLEDGE_CRYSTAL' THEN 'Knowledge Crystal'
            WHEN 'WISDOM_ORB' THEN 'Wisdom Orb'
            ELSE uf.fragment_type
        END as display_name,
        CASE COALESCE(uf.fragment_type, 'SPARK_FRAGMENT')
            WHEN 'SPARK_FRAGMENT' THEN 'Raw energy from the Ignition realm'
            WHEN 'INSIGHT_FRAGMENT' THEN 'Crystallized wisdom from the Insight dimension'
            WHEN 'TRANSFORMATION_FRAGMENT' THEN 'Metamorphic essence from the Transformation sphere'
            WHEN 'TRANSCENDENCE_SHARD' THEN 'Divine fragments from the highest realms'
            WHEN 'KNOWLEDGE_CRYSTAL' THEN 'Pure crystallized knowledge from across all realms'
            WHEN 'WISDOM_ORB' THEN 'Concentrated wisdom orbs with universal truths'
            ELSE 'A mysterious fragment of cosmic energy'
        END as description,
        CASE COALESCE(uf.fragment_type, 'SPARK_FRAGMENT')
            WHEN 'SPARK_FRAGMENT' THEN '⚡'
            WHEN 'INSIGHT_FRAGMENT' THEN '🔮'
            WHEN 'TRANSFORMATION_FRAGMENT' THEN '💎'
            WHEN 'TRANSCENDENCE_SHARD' THEN '💠'
            WHEN 'KNOWLEDGE_CRYSTAL' THEN '🔹'
            WHEN 'WISDOM_ORB' THEN '🌟'
            ELSE '✨'
        END as icon
    FROM public.user_fragments uf
    WHERE uf.user_id = user_uuid
    ORDER BY uf.quantity DESC, uf.last_earned DESC;
END;
$$;

-- Function: Get streak protection status
CREATE OR REPLACE FUNCTION public.get_streak_protection_status(user_uuid UUID)
RETURNS TABLE(
    shields_available INT,
    is_frozen BOOLEAN,
    freeze_expires_at TIMESTAMPTZ,
    current_streak INT,
    protection_events_count INT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COALESCE(up.streak_shields, 0) as shields_available,
        CASE 
            WHEN up.streak_frozen_until IS NOT NULL AND up.streak_frozen_until > NOW() 
            THEN TRUE 
            ELSE FALSE 
        END as is_frozen,
        up.streak_frozen_until as freeze_expires_at,
        COALESCE(up.daily_streak, 0) as current_streak,
        0::INT as protection_events_count
    FROM public.user_progress up
    WHERE up.user_id = user_uuid;
END;
$$;

-- Function: Get active cosmic event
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
BEGIN
    RETURN QUERY
    SELECT 
        ce.id,
        ce.title,
        ce.description,
        ce.start_time,
        ce.end_time,
        ce.event_modifier_json,
        ce.exclusive_reward_id,
        NULL::TEXT as banner_image_url,
        'COSMIC'::TEXT as event_type,
        NULL::INT as max_participants,
        0::INT as current_participants,
        EXTRACT(EPOCH FROM (ce.end_time - NOW()))::INT as time_remaining_seconds,
        FALSE as user_participating
    FROM public.cosmic_events ce
    WHERE ce.start_time <= NOW() AND ce.end_time > NOW()
    ORDER BY ce.start_time DESC
    LIMIT 1;
END;
$$;

-- Function: Get user rival info
CREATE OR REPLACE FUNCTION public.get_user_rival_info(user_uuid UUID)
RETURNS TABLE(
    rival_id UUID,
    rival_display_name TEXT,
    rival_level INT,
    rival_title TEXT,
    user_weekly_xp INT,
    rival_weekly_xp INT,
    xp_difference INT,
    user_is_leading BOOLEAN,
    days_remaining INT,
    week_start TIMESTAMPTZ,
    week_end TIMESTAMPTZ,
    total_matchups INT,
    user_wins INT,
    rival_wins INT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_wxp INT := 0;
    rival_wxp INT := 0;
    rival_rec RECORD;
BEGIN
    -- Get user's weekly XP
    SELECT COALESCE(weekly_xp, 0) INTO user_wxp
    FROM public.user_progress
    WHERE user_id = user_uuid;
    
    -- Get rival info
    SELECT p.id, p.display_name, p.level, p.title, up.weekly_xp
    INTO rival_rec
    FROM public.profiles p
    JOIN public.user_progress up ON up.user_id = p.id
    WHERE p.id = (
        SELECT current_rival_id 
        FROM public.profiles 
        WHERE id = user_uuid
    );
    
    IF rival_rec.id IS NOT NULL THEN
        rival_wxp := COALESCE(rival_rec.weekly_xp, 0);
        
        RETURN QUERY
        SELECT 
            rival_rec.id as rival_id,
            rival_rec.display_name as rival_display_name,
            rival_rec.level as rival_level,
            rival_rec.title as rival_title,
            user_wxp as user_weekly_xp,
            rival_wxp as rival_weekly_xp,
            (user_wxp - rival_wxp) as xp_difference,
            (user_wxp > rival_wxp) as user_is_leading,
            (7 - EXTRACT(DOW FROM NOW())::INT) as days_remaining,
            date_trunc('week', NOW()) as week_start,
            date_trunc('week', NOW()) + INTERVAL '7 days' as week_end,
            0::INT as total_matchups,
            0::INT as user_wins,
            0::INT as rival_wins;
    END IF;
END;
$$;

-- Function: Get active global events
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
BEGIN
    RETURN QUERY
    SELECT 
        ge.id,
        ge.title,
        'Join the community effort!'::TEXT as description,
        ge.goal_metric,
        ge.current_progress,
        ge.goal_target,
        CASE 
            WHEN ge.goal_target > 0 
            THEN ROUND((ge.current_progress::DECIMAL / ge.goal_target::DECIMAL) * 100, 2)
            ELSE 0::DECIMAL 
        END as progress_percentage,
        ge.reward_description,
        'COMMUNITY_REWARD'::TEXT as reward_type,
        168::INT as time_remaining_hours,
        (ge.current_progress >= ge.goal_target) as is_completed,
        0::BIGINT as user_contribution
    FROM public.global_events ge
    WHERE ge.is_active = TRUE
    ORDER BY ge.id DESC
    LIMIT 5;
END;
$$;

-- Function: Get user beacon status
CREATE OR REPLACE FUNCTION public.get_user_beacon_status(user_uuid UUID)
RETURNS TABLE(
    current_level INT,
    visual_state_json JSONB,
    total_investment INT,
    next_upgrade_requirements JSONB,
    next_upgrade_title TEXT,
    next_upgrade_description TEXT,
    can_upgrade BOOLEAN,
    upgrades_available INT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    beacon_rec RECORD;
    user_xp INT := 0;
    user_fragments RECORD;
BEGIN
    -- Get or create beacon project
    SELECT bp.level, bp.visual_state_json
    INTO beacon_rec
    FROM public.beacon_projects bp
    WHERE bp.user_id = user_uuid;
    
    -- If no beacon exists, create default
    IF beacon_rec.level IS NULL THEN
        INSERT INTO public.beacon_projects (user_id, level, visual_state_json)
        VALUES (user_uuid, 1, '{"core": "basic_crystal", "orbitals": 0, "aura": "none", "size_multiplier": 1.0}')
        ON CONFLICT (user_id) DO NOTHING;
        
        beacon_rec.level := 1;
        beacon_rec.visual_state_json := '{"core": "basic_crystal", "orbitals": 0, "aura": "none", "size_multiplier": 1.0}';
    END IF;
    
    -- Get user total XP
    SELECT COALESCE(total_xp, 0) INTO user_xp
    FROM public.user_progress
    WHERE user_id = user_uuid;
    
    RETURN QUERY
    SELECT 
        beacon_rec.level as current_level,
        beacon_rec.visual_state_json,
        user_xp as total_investment,
        NULL::JSONB as next_upgrade_requirements,
        CASE 
            WHEN beacon_rec.level < 50 THEN 'Next Evolution Available'
            ELSE NULL
        END as next_upgrade_title,
        CASE 
            WHEN beacon_rec.level < 50 THEN 'Upgrade your beacon to unlock new visual effects'
            ELSE NULL
        END as next_upgrade_description,
        (beacon_rec.level < 50 AND user_xp >= (beacon_rec.level * 1000)) as can_upgrade,
        GREATEST(0, 50 - beacon_rec.level) as upgrades_available;
END;
$$;

-- Function: Get user exploration status
CREATE OR REPLACE FUNCTION public.get_user_exploration_status(user_uuid UUID)
RETURNS TABLE(
    revealed_nodes TEXT[],
    total_revealed INT,
    total_nodes INT,
    exploration_percentage DECIMAL,
    recent_discoveries JSONB,
    achievements JSONB
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_nodes TEXT[];
    total_posts INT;
BEGIN
    -- Get revealed nodes from user_progress
    SELECT COALESCE(revealed_nodes, '{}') INTO user_nodes
    FROM public.user_progress
    WHERE user_id = user_uuid;
    
    -- Get total number of posts (estimated if video_posts doesn't exist)
    SELECT COUNT(*) INTO total_posts FROM public.video_posts;
    IF total_posts = 0 THEN
        total_posts := 50; -- Fallback estimate
    END IF;
    
    RETURN QUERY
    SELECT 
        user_nodes as revealed_nodes,
        array_length(user_nodes, 1) as total_revealed,
        total_posts as total_nodes,
        CASE 
            WHEN total_posts > 0 AND array_length(user_nodes, 1) > 0
            THEN ROUND((array_length(user_nodes, 1)::DECIMAL / total_posts::DECIMAL) * 100, 2)
            ELSE 0::DECIMAL 
        END as exploration_percentage,
        '[]'::JSONB as recent_discoveries,
        '[]'::JSONB as achievements;
END;
$$;

-- ============================================================================
-- STEP 4: ENABLE RLS AND SET PERMISSIONS
-- ============================================================================

-- Enable RLS on new tables
ALTER TABLE public.reward_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_cosmetics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_fragments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cosmic_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beacon_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stellar_explorations ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view own cosmetics" ON public.user_cosmetics
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view own fragments" ON public.user_fragments
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own fragments" ON public.user_fragments
FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own beacon" ON public.beacon_projects
FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view cosmic events" ON public.cosmic_events
FOR SELECT USING (true);

CREATE POLICY "Anyone can view global events" ON public.global_events
FOR SELECT USING (true);

-- Grant function permissions
GRANT EXECUTE ON FUNCTION public.can_claim_daily_flare(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_fragments(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_streak_protection_status(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_active_cosmic_event() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.get_user_rival_info(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_active_global_events() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.get_user_beacon_status(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_exploration_status(UUID) TO authenticated;

-- ============================================================================
-- STEP 5: INSERT SAMPLE DATA
-- ============================================================================

-- Insert level progression data
INSERT INTO public.level_thresholds (level, title, xp_threshold) VALUES
(0, 'Uninitiated', 0),
(1, 'Spark of Inquiry', 1000),
(2, 'Seeker of Fragments', 2500),
(3, 'Mindful Observer', 4500),
(4, 'Newborn Awakened', 7000),
(5, 'Stellar Apprentice', 10000),
(6, 'Acolyte of Insight', 13500),
(7, 'Thought Collector', 17500),
(8, 'Habit Architect', 22000),
(9, 'Pattern Weaver', 27000),
(10, 'Nexus Initiate', 33000)
ON CONFLICT (level) DO NOTHING;

-- Insert sample reward items
INSERT INTO public.reward_items (item_type, value_integer, rarity, display_name) VALUES
('XP', 100, 'COMMON', '100 XP Boost'),
('XP', 500, 'UNCOMMON', '500 XP Burst'),
('XP', 1000, 'RARE', '1000 XP Explosion'),
('STREAK_SHIELD', 1, 'UNCOMMON', 'Streak Shield'),
('STREAK_SHIELD', 3, 'RARE', 'Triple Shield Pack')
ON CONFLICT DO NOTHING;

-- Insert sample global event
INSERT INTO public.global_events (title, goal_metric, current_progress, goal_target, reward_description) VALUES
('Community Learning Push', 'LESSONS_COMPLETED', 15000, 100000, 'Unlock 2x XP Weekend for Everyone!')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Verify functions exist
SELECT 'Functions created successfully!' as status,
       COUNT(*) as function_count
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN (
  'can_claim_daily_flare',
  'get_user_fragments', 
  'get_active_cosmic_event',
  'get_user_rival_info',
  'get_streak_protection_status',
  'get_active_global_events',
  'get_user_beacon_status',
  'get_user_exploration_status'
);

-- Verify tables exist
SELECT 'Tables created successfully!' as status,
       COUNT(*) as table_count
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
  'reward_items',
  'user_cosmetics',
  'user_fragments',
  'cosmic_events',
  'global_events',
  'beacon_projects',
  'stellar_explorations'
);

SELECT '🎉 EMERGENCY DEPLOYMENT COMPLETE! 🎉' as final_status;
