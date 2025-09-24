-- EPIC 4, Feature 4.2: Stellar Nexus "Fog of War"
-- This migration implements the mystery and exploration system for the Stellar Nexus

-- Add revealed nodes tracking to user_progress
ALTER TABLE public.user_progress
ADD COLUMN IF NOT EXISTS revealed_nodes TEXT[] DEFAULT '{}';

-- Table to track exploration progress and discoveries
CREATE TABLE IF NOT EXISTS public.stellar_explorations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    video_post_id UUID REFERENCES public.video_posts(id) ON DELETE CASCADE,
    revealed_at TIMESTAMPTZ DEFAULT NOW(),
    discovery_method TEXT DEFAULT 'LESSON_COMPLETION', -- 'LESSON_COMPLETION', 'ADJACENCY_UNLOCK', 'EXPLORATION_BONUS'
    xp_bonus_awarded INT DEFAULT 0,
    UNIQUE(user_id, video_post_id)
);

-- Table to define node connections and adjacency for fog clearing
CREATE TABLE IF NOT EXISTS public.stellar_node_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    node_a_id UUID REFERENCES public.video_posts(id) ON DELETE CASCADE,
    node_b_id UUID REFERENCES public.video_posts(id) ON DELETE CASCADE,
    connection_type TEXT DEFAULT 'ADJACENT', -- 'ADJACENT', 'PREREQUISITE', 'RELATED'
    distance INT DEFAULT 1, -- How many hops apart they are
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(node_a_id, node_b_id)
);

-- Table to track exploration achievements and milestones
CREATE TABLE IF NOT EXISTS public.exploration_achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    achievement_type TEXT NOT NULL, -- 'FIRST_DISCOVERY', 'CONSTELLATION_COMPLETE', 'EXPLORER_RANK'
    achievement_data JSONB, -- Additional data about the achievement
    unlocked_at TIMESTAMPTZ DEFAULT NOW(),
    xp_reward INT DEFAULT 0,
    UNIQUE(user_id, achievement_type)
);

-- Enable RLS on new tables
ALTER TABLE public.stellar_explorations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stellar_node_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exploration_achievements ENABLE ROW LEVEL SECURITY;

-- RLS Policies for stellar_explorations
CREATE POLICY "Users can view own explorations" ON public.stellar_explorations
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own explorations" ON public.stellar_explorations
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for stellar_node_connections (public read access)
CREATE POLICY "Anyone can view node connections" ON public.stellar_node_connections
FOR SELECT USING (true);

-- RLS Policies for exploration_achievements
CREATE POLICY "Users can view own exploration achievements" ON public.exploration_achievements
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own exploration achievements" ON public.exploration_achievements
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_stellar_explorations_user ON public.stellar_explorations(user_id);
CREATE INDEX IF NOT EXISTS idx_stellar_explorations_post ON public.stellar_explorations(video_post_id);
CREATE INDEX IF NOT EXISTS idx_node_connections_a ON public.stellar_node_connections(node_a_id);
CREATE INDEX IF NOT EXISTS idx_node_connections_b ON public.stellar_node_connections(node_b_id);
CREATE INDEX IF NOT EXISTS idx_exploration_achievements_user ON public.exploration_achievements(user_id);

-- Function to reveal a node and its adjacent nodes
CREATE OR REPLACE FUNCTION public.reveal_stellar_node(
    user_uuid UUID,
    node_id UUID,
    discovery_method TEXT DEFAULT 'LESSON_COMPLETION'
)
RETURNS TABLE(
    newly_revealed UUID[],
    exploration_bonus INT,
    achievement_unlocked TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    adjacent_node RECORD;
    exploration_bonus_xp INT := 0;
    achievement_type TEXT := NULL;
    revealed_count INT;
    total_nodes INT;
    newly_revealed_nodes UUID[] := '{}';
BEGIN
    -- Record the exploration if not already revealed
    INSERT INTO public.stellar_explorations (user_id, video_post_id, discovery_method)
    VALUES (user_uuid, node_id, discovery_method)
    ON CONFLICT (user_id, video_post_id) DO NOTHING;
    
    -- Add the primary node to revealed_nodes if not already there
    UPDATE public.user_progress
    SET revealed_nodes = CASE 
        WHEN node_id::TEXT = ANY(revealed_nodes) THEN revealed_nodes
        ELSE array_append(revealed_nodes, node_id::TEXT)
    END
    WHERE user_id = user_uuid;
    
    newly_revealed_nodes := array_append(newly_revealed_nodes, node_id);
    
    -- Reveal adjacent nodes (fog clearing effect)
    FOR adjacent_node IN 
        SELECT DISTINCT 
            CASE 
                WHEN snc.node_a_id = node_id THEN snc.node_b_id 
                ELSE snc.node_a_id 
            END as adjacent_id
        FROM public.stellar_node_connections snc
        WHERE (snc.node_a_id = node_id OR snc.node_b_id = node_id)
        AND snc.connection_type = 'ADJACENT'
    LOOP
        -- Add adjacent node to revealed_nodes if not already there
        UPDATE public.user_progress
        SET revealed_nodes = CASE 
            WHEN adjacent_node.adjacent_id::TEXT = ANY(revealed_nodes) THEN revealed_nodes
            ELSE array_append(revealed_nodes, adjacent_node.adjacent_id::TEXT)
        END
        WHERE user_id = user_uuid
        AND NOT (adjacent_node.adjacent_id::TEXT = ANY(revealed_nodes));
        
        -- Record exploration for adjacent node
        INSERT INTO public.stellar_explorations (user_id, video_post_id, discovery_method, xp_bonus_awarded)
        VALUES (user_uuid, adjacent_node.adjacent_id, 'ADJACENCY_UNLOCK', 10)
        ON CONFLICT (user_id, video_post_id) DO NOTHING;
        
        newly_revealed_nodes := array_append(newly_revealed_nodes, adjacent_node.adjacent_id);
        exploration_bonus_xp := exploration_bonus_xp + 10;
    END LOOP;
    
    -- Check for exploration achievements
    SELECT COUNT(*) INTO revealed_count
    FROM public.stellar_explorations
    WHERE user_id = user_uuid;
    
    SELECT COUNT(*) INTO total_nodes
    FROM public.video_posts;
    
    -- Award exploration achievements
    IF revealed_count = 1 THEN
        achievement_type := 'FIRST_DISCOVERY';
        INSERT INTO public.exploration_achievements (user_id, achievement_type, xp_reward)
        VALUES (user_uuid, achievement_type, 100)
        ON CONFLICT (user_id, achievement_type) DO NOTHING;
        exploration_bonus_xp := exploration_bonus_xp + 100;
    ELSIF revealed_count >= 10 AND NOT EXISTS (
        SELECT 1 FROM public.exploration_achievements 
        WHERE user_id = user_uuid AND achievement_type = 'EXPLORER_RANK'
    ) THEN
        achievement_type := 'EXPLORER_RANK';
        INSERT INTO public.exploration_achievements (user_id, achievement_type, xp_reward)
        VALUES (user_uuid, achievement_type, 250)
        ON CONFLICT (user_id, achievement_type) DO NOTHING;
        exploration_bonus_xp := exploration_bonus_xp + 250;
    ELSIF revealed_count >= total_nodes * 0.5 AND NOT EXISTS (
        SELECT 1 FROM public.exploration_achievements 
        WHERE user_id = user_uuid AND achievement_type = 'CONSTELLATION_COMPLETE'
    ) THEN
        achievement_type := 'CONSTELLATION_COMPLETE';
        INSERT INTO public.exploration_achievements (user_id, achievement_type, xp_reward)
        VALUES (user_uuid, achievement_type, 500)
        ON CONFLICT (user_id, achievement_type) DO NOTHING;
        exploration_bonus_xp := exploration_bonus_xp + 500;
    END IF;
    
    -- Award exploration bonus XP
    IF exploration_bonus_xp > 0 THEN
        UPDATE public.user_progress
        SET total_xp = total_xp + exploration_bonus_xp
        WHERE user_id = user_uuid;
    END IF;
    
    RETURN QUERY SELECT newly_revealed_nodes, exploration_bonus_xp, achievement_type;
END;
$$;

-- Function to get user's exploration status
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
BEGIN
    RETURN QUERY
    SELECT 
        up.revealed_nodes,
        COALESCE(array_length(up.revealed_nodes, 1), 0) as total_revealed,
        (SELECT COUNT(*)::INT FROM public.video_posts) as total_nodes,
        CASE 
            WHEN (SELECT COUNT(*) FROM public.video_posts) > 0 
            THEN ROUND((COALESCE(array_length(up.revealed_nodes, 1), 0)::DECIMAL / (SELECT COUNT(*) FROM public.video_posts)::DECIMAL) * 100, 2)
            ELSE 0::DECIMAL 
        END as exploration_percentage,
        COALESCE(
            (SELECT jsonb_agg(
                jsonb_build_object(
                    'video_post_id', se.video_post_id,
                    'revealed_at', se.revealed_at,
                    'discovery_method', se.discovery_method,
                    'xp_bonus', se.xp_bonus_awarded
                )
            )
            FROM public.stellar_explorations se
            WHERE se.user_id = user_uuid
            ORDER BY se.revealed_at DESC
            LIMIT 5), '[]'::JSONB
        ) as recent_discoveries,
        COALESCE(
            (SELECT jsonb_agg(
                jsonb_build_object(
                    'achievement_type', ea.achievement_type,
                    'unlocked_at', ea.unlocked_at,
                    'xp_reward', ea.xp_reward
                )
            )
            FROM public.exploration_achievements ea
            WHERE ea.user_id = user_uuid
            ORDER BY ea.unlocked_at DESC), '[]'::JSONB
        ) as achievements
    FROM public.user_progress up
    WHERE up.user_id = user_uuid;
END;
$$;

-- Function to populate node connections based on existing constellation structure
CREATE OR REPLACE FUNCTION public.populate_stellar_connections()
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    connections_created INT := 0;
    node_record RECORD;
    other_node RECORD;
BEGIN
    -- Create connections based on constellation family (nodes in same constellation are adjacent)
    FOR node_record IN 
        SELECT vp.id, vp.constellation_id
        FROM public.video_posts vp
        WHERE vp.constellation_id IS NOT NULL
    LOOP
        -- Connect to other nodes in the same constellation
        FOR other_node IN
            SELECT vp2.id
            FROM public.video_posts vp2
            WHERE vp2.constellation_id = node_record.constellation_id
            AND vp2.id != node_record.id
        LOOP
            INSERT INTO public.stellar_node_connections (node_a_id, node_b_id, connection_type)
            VALUES (node_record.id, other_node.id, 'ADJACENT')
            ON CONFLICT (node_a_id, node_b_id) DO NOTHING;
            
            connections_created := connections_created + 1;
        END LOOP;
    END LOOP;
    
    RETURN connections_created;
END;
$$;

-- Insert sample node connections
SELECT public.populate_stellar_connections();

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.reveal_stellar_node(UUID, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_exploration_status(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.populate_stellar_connections() TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE public.stellar_explorations IS 'Tracks which stellar nexus nodes have been revealed by each user';
COMMENT ON TABLE public.stellar_node_connections IS 'Defines adjacency and connections between stellar nexus nodes for fog clearing';
COMMENT ON TABLE public.exploration_achievements IS 'Special achievements earned through stellar nexus exploration';
COMMENT ON FUNCTION public.reveal_stellar_node(UUID, UUID, TEXT) IS 'Reveals a node and adjacent nodes, awards exploration bonuses and achievements';
COMMENT ON FUNCTION public.get_user_exploration_status(UUID) IS 'Returns comprehensive exploration progress and achievements for a user';
