-- Quick manual deployment of critical functions if they're missing
-- Run this in Supabase SQL Editor if the functions are not found

-- Check if functions exist
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN (
  'can_claim_daily_flare',
  'get_user_fragments', 
  'get_active_cosmic_event',
  'get_user_rival_info',
  'get_streak_protection_status',
  'get_active_global_events'
);

-- If functions are missing, create them:

-- Function to check if user can claim daily flare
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
    
    -- If never claimed or more than 22 hours have passed
    RETURN (last_claim IS NULL OR last_claim < NOW() - INTERVAL '22 hours');
END;
$$;

-- Function to get user fragments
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
            WHEN 'SPARK_FRAGMENT' THEN 'Raw energy from the Ignition realm, crackling with potential'
            WHEN 'INSIGHT_FRAGMENT' THEN 'Crystallized wisdom from the Insight dimension'
            WHEN 'TRANSFORMATION_FRAGMENT' THEN 'Metamorphic essence from the Transformation sphere'
            WHEN 'TRANSCENDENCE_SHARD' THEN 'Divine fragments from the highest realms of existence'
            WHEN 'KNOWLEDGE_CRYSTAL' THEN 'Pure crystallized knowledge from across all realms'
            WHEN 'WISDOM_ORB' THEN 'Concentrated wisdom orbs containing universal truths'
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

-- Function to get active cosmic event (simplified version)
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
        NULL::UUID as id,
        'No Active Events'::TEXT as title,
        'Check back soon for cosmic events!'::TEXT as description,
        NOW() as start_time,
        NOW() + INTERVAL '1 day' as end_time,
        '{}'::JSONB as event_modifier_json,
        NULL::UUID as exclusive_reward_id,
        NULL::TEXT as banner_image_url,
        'NONE'::TEXT as event_type,
        NULL::INT as max_participants,
        0::INT as current_participants,
        0::INT as time_remaining_seconds,
        FALSE as user_participating
    LIMIT 0; -- Return empty result for now
END;
$$;

-- Function to get rival info (simplified version)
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
BEGIN
    RETURN QUERY
    SELECT 
        NULL::UUID as rival_id,
        NULL::TEXT as rival_display_name,
        NULL::INT as rival_level,
        NULL::TEXT as rival_title,
        0::INT as user_weekly_xp,
        0::INT as rival_weekly_xp,
        0::INT as xp_difference,
        FALSE as user_is_leading,
        7::INT as days_remaining,
        date_trunc('week', NOW()) as week_start,
        date_trunc('week', NOW()) + INTERVAL '7 days' as week_end,
        0::INT as total_matchups,
        0::INT as user_wins,
        0::INT as rival_wins
    LIMIT 0; -- Return empty result for now
END;
$$;

-- Function to get streak protection status (simplified)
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
        FALSE as is_frozen,
        NULL::TIMESTAMPTZ as freeze_expires_at,
        COALESCE(up.daily_streak, 0) as current_streak,
        0::INT as protection_events_count
    FROM public.user_progress up
    WHERE up.user_id = user_uuid;
END;
$$;

-- Function to get active global events (simplified)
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
        1 as id,
        'Sample Global Event'::TEXT as title,
        'This is a placeholder global event'::TEXT as description,
        'LESSONS_COMPLETED'::TEXT as goal_metric,
        50000::BIGINT as current_progress,
        1000000::BIGINT as goal_target,
        5.0::DECIMAL as progress_percentage,
        'Complete this to unlock rewards!'::TEXT as reward_description,
        'COMMUNITY_BONUS'::TEXT as reward_type,
        168::INT as time_remaining_hours,
        FALSE as is_completed,
        0::BIGINT as user_contribution
    LIMIT 0; -- Return empty result for now
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.can_claim_daily_flare(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_fragments(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_active_cosmic_event() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.get_user_rival_info(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_streak_protection_status(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_active_global_events() TO authenticated, anon;
