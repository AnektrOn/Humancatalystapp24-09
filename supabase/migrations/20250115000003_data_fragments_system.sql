-- EPIC 1, Feature 1.2: Post-Lesson "Data Fragments" (Collection System)
-- This migration extends the reward system with collectible data fragments

-- Table to store user's collected data fragments
CREATE TABLE IF NOT EXISTS public.user_fragments (
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    fragment_type TEXT NOT NULL, -- e.g., 'INSIGHT_FRAGMENT', 'COGNITIVE_FRAGMENT', 'TRANSFORMATION_FRAGMENT'
    quantity INT DEFAULT 0,
    last_earned TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, fragment_type)
);

-- Enable RLS on user_fragments table
ALTER TABLE public.user_fragments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_fragments (users can only see their own)
CREATE POLICY "Users can view own fragments" ON public.user_fragments
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own fragments" ON public.user_fragments
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own fragments" ON public.user_fragments
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_fragments_user_id ON public.user_fragments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_fragments_type ON public.user_fragments(user_id, fragment_type);

-- Fragment award configuration table
CREATE TABLE IF NOT EXISTS public.fragment_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_type TEXT NOT NULL, -- 'lesson', 'quiz', 'course', 'video_post'
    source_school TEXT, -- 'ignition', 'insight', 'transformation', 'godhood'
    fragment_type TEXT NOT NULL,
    award_chance DECIMAL(4,3) NOT NULL DEFAULT 0.20, -- 20% chance by default
    min_quantity INT DEFAULT 1,
    max_quantity INT DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on fragment_sources (public read access)
ALTER TABLE public.fragment_sources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view fragment sources" ON public.fragment_sources
FOR SELECT USING (true);

-- Insert fragment source configurations
INSERT INTO public.fragment_sources (source_type, source_school, fragment_type, award_chance, min_quantity, max_quantity) VALUES
-- Ignition School fragments
('lesson', 'ignition', 'SPARK_FRAGMENT', 0.25, 1, 2),
('quiz', 'ignition', 'SPARK_FRAGMENT', 0.30, 1, 3),
('video_post', 'ignition', 'SPARK_FRAGMENT', 0.20, 1, 1),

-- Insight School fragments  
('lesson', 'insight', 'INSIGHT_FRAGMENT', 0.22, 1, 2),
('quiz', 'insight', 'INSIGHT_FRAGMENT', 0.28, 1, 3),
('video_post', 'insight', 'INSIGHT_FRAGMENT', 0.18, 1, 1),

-- Transformation School fragments
('lesson', 'transformation', 'TRANSFORMATION_FRAGMENT', 0.20, 1, 2),
('quiz', 'transformation', 'TRANSFORMATION_FRAGMENT', 0.25, 1, 2),
('video_post', 'transformation', 'TRANSFORMATION_FRAGMENT', 0.15, 1, 1),

-- Godhood School fragments (rare)
('lesson', 'godhood', 'TRANSCENDENCE_SHARD', 0.15, 1, 1),
('quiz', 'godhood', 'TRANSCENDENCE_SHARD', 0.20, 1, 2),
('video_post', 'godhood', 'TRANSCENDENCE_SHARD', 0.12, 1, 1),

-- Universal fragments (can drop from any school)
('lesson', NULL, 'KNOWLEDGE_CRYSTAL', 0.10, 1, 1),
('quiz', NULL, 'WISDOM_ORB', 0.08, 1, 1)

ON CONFLICT (id) DO NOTHING;

-- Function to award data fragments based on activity completion
CREATE OR REPLACE FUNCTION public.award_data_fragments(
    user_uuid UUID,
    activity_type TEXT,
    activity_school TEXT DEFAULT NULL
)
RETURNS TABLE(fragment_type TEXT, quantity INT) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    source_record RECORD;
    awarded_fragments RECORD;
    random_roll DECIMAL(4,3);
    fragment_quantity INT;
BEGIN
    -- Get all possible fragment sources for this activity type and school
    FOR source_record IN 
        SELECT fs.fragment_type, fs.award_chance, fs.min_quantity, fs.max_quantity
        FROM public.fragment_sources fs
        WHERE fs.source_type = activity_type
        AND (fs.source_school = activity_school OR fs.source_school IS NULL)
    LOOP
        -- Roll for chance to award this fragment type
        random_roll := RANDOM();
        
        IF random_roll <= source_record.award_chance THEN
            -- Determine quantity to award
            fragment_quantity := source_record.min_quantity;
            IF source_record.max_quantity > source_record.min_quantity THEN
                fragment_quantity := source_record.min_quantity + 
                    FLOOR(RANDOM() * (source_record.max_quantity - source_record.min_quantity + 1));
            END IF;
            
            -- Award the fragment (upsert)
            INSERT INTO public.user_fragments (user_id, fragment_type, quantity, last_earned)
            VALUES (user_uuid, source_record.fragment_type, fragment_quantity, NOW())
            ON CONFLICT (user_id, fragment_type)
            DO UPDATE SET 
                quantity = user_fragments.quantity + fragment_quantity,
                last_earned = NOW();
            
            -- Return the awarded fragment info
            RETURN QUERY SELECT source_record.fragment_type, fragment_quantity;
        END IF;
    END LOOP;
    
    RETURN;
END;
$$;

-- Function to get user's fragment collection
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
        uf.fragment_type,
        uf.quantity,
        uf.last_earned,
        CASE uf.fragment_type
            WHEN 'SPARK_FRAGMENT' THEN 'Spark Fragment'
            WHEN 'INSIGHT_FRAGMENT' THEN 'Insight Fragment'
            WHEN 'TRANSFORMATION_FRAGMENT' THEN 'Transformation Fragment'
            WHEN 'TRANSCENDENCE_SHARD' THEN 'Transcendence Shard'
            WHEN 'KNOWLEDGE_CRYSTAL' THEN 'Knowledge Crystal'
            WHEN 'WISDOM_ORB' THEN 'Wisdom Orb'
            ELSE uf.fragment_type
        END as display_name,
        CASE uf.fragment_type
            WHEN 'SPARK_FRAGMENT' THEN 'Raw energy from the Ignition realm, crackling with potential'
            WHEN 'INSIGHT_FRAGMENT' THEN 'Crystallized wisdom from the Insight dimension'
            WHEN 'TRANSFORMATION_FRAGMENT' THEN 'Metamorphic essence from the Transformation sphere'
            WHEN 'TRANSCENDENCE_SHARD' THEN 'Divine fragments from the highest realms of existence'
            WHEN 'KNOWLEDGE_CRYSTAL' THEN 'Pure crystallized knowledge from across all realms'
            WHEN 'WISDOM_ORB' THEN 'Concentrated wisdom orbs containing universal truths'
            ELSE 'A mysterious fragment of cosmic energy'
        END as description,
        CASE uf.fragment_type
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

-- Enhanced lesson completion function that awards fragments
CREATE OR REPLACE FUNCTION public.complete_lesson_with_fragments(
    user_uuid UUID,
    lesson_uuid UUID,
    school_level TEXT DEFAULT 'ignition'
)
RETURNS TABLE(
    xp_awarded INT,
    fragments_awarded JSONB
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    lesson_xp INT := 50; -- Default lesson XP
    fragment_results RECORD;
    fragments_json JSONB := '[]'::JSONB;
BEGIN
    -- Award XP (this would normally be done by the existing XP system)
    UPDATE public.user_progress 
    SET total_xp = total_xp + lesson_xp,
        updated_at = NOW()
    WHERE user_id = user_uuid;
    
    -- Award fragments
    FOR fragment_results IN 
        SELECT * FROM public.award_data_fragments(user_uuid, 'lesson', school_level)
    LOOP
        fragments_json := fragments_json || jsonb_build_object(
            'type', fragment_results.fragment_type,
            'quantity', fragment_results.quantity
        );
    END LOOP;
    
    RETURN QUERY SELECT lesson_xp, fragments_json;
END;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.award_data_fragments(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_fragments(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.complete_lesson_with_fragments(UUID, UUID, TEXT) TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE public.user_fragments IS 'Stores collectible data fragments earned by users from learning activities';
COMMENT ON TABLE public.fragment_sources IS 'Configuration for fragment award chances and quantities by activity type';
COMMENT ON FUNCTION public.award_data_fragments(UUID, TEXT, TEXT) IS 'Awards random data fragments based on activity completion with configurable probabilities';
COMMENT ON FUNCTION public.get_user_fragments(UUID) IS 'Retrieves all fragments collected by a user with display information';
COMMENT ON FUNCTION public.complete_lesson_with_fragments(UUID, UUID, TEXT) IS 'Enhanced lesson completion that awards both XP and potential data fragments';
