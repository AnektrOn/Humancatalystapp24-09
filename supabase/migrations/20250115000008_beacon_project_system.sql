-- EPIC 4, Feature 4.1: The "Beacon Project" 
-- This migration implements the long-term 3D beacon upgrade system

-- Table to store user beacon projects
CREATE TABLE IF NOT EXISTS public.beacon_projects (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    level INT DEFAULT 1 CHECK (level >= 1 AND level <= 100),
    visual_state_json JSONB DEFAULT '{"core": "basic_crystal", "orbitals": 0, "aura": "none", "size_multiplier": 1.0}',
    total_investment INT DEFAULT 0, -- Total resources invested
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table to define beacon upgrade requirements and unlocks
CREATE TABLE IF NOT EXISTS public.beacon_upgrades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    level INT NOT NULL UNIQUE CHECK (level >= 1 AND level <= 100),
    title TEXT NOT NULL,
    description TEXT,
    requirements_json JSONB NOT NULL, -- e.g., {"spark_fragments": 10, "xp_investment": 1000}
    visual_upgrades_json JSONB NOT NULL, -- e.g., {"core": "ignis_crystal", "new_orbitals": 1}
    special_abilities_json JSONB, -- e.g., {"xp_bonus": 0.05, "fragment_boost": 1.1}
    unlock_message TEXT,
    is_major_milestone BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table to track beacon upgrade history
CREATE TABLE IF NOT EXISTS public.beacon_upgrade_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    from_level INT NOT NULL,
    to_level INT NOT NULL,
    resources_spent_json JSONB NOT NULL,
    upgraded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on new tables
ALTER TABLE public.beacon_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beacon_upgrades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beacon_upgrade_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for beacon_projects
CREATE POLICY "Users can view own beacon project" ON public.beacon_projects
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own beacon project" ON public.beacon_projects
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own beacon project" ON public.beacon_projects
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for beacon_upgrades (public read access)
CREATE POLICY "Anyone can view beacon upgrades" ON public.beacon_upgrades
FOR SELECT USING (true);

-- RLS Policies for beacon_upgrade_history
CREATE POLICY "Users can view own upgrade history" ON public.beacon_upgrade_history
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own upgrade history" ON public.beacon_upgrade_history
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_beacon_projects_level ON public.beacon_projects(level);
CREATE INDEX IF NOT EXISTS idx_beacon_upgrades_level ON public.beacon_upgrades(level);
CREATE INDEX IF NOT EXISTS idx_beacon_history_user ON public.beacon_upgrade_history(user_id);

-- Insert beacon upgrade configuration (levels 1-50 for now)
INSERT INTO public.beacon_upgrades (level, title, description, requirements_json, visual_upgrades_json, special_abilities_json, unlock_message, is_major_milestone) VALUES
-- Basic Levels (1-10)
(1, 'Awakening Crystal', 'Your beacon begins its journey with a simple crystal core.', '{}', '{"core": "basic_crystal", "orbitals": 0}', '{}', 'Your beacon has awakened!', true),
(2, 'First Resonance', 'The crystal begins to pulse with energy.', '{"spark_fragments": 5, "xp_investment": 500}', '{"core": "pulsing_crystal", "aura": "faint_glow"}', '{"xp_bonus": 0.02}', 'Your beacon resonates with cosmic energy!', false),
(3, 'Orbital Initiation', 'A small energy orb begins to orbit your beacon.', '{"spark_fragments": 8, "insight_fragments": 2}', '{"orbitals": 1, "orbital_type": "energy_spark"}', '{"fragment_find_bonus": 0.05}', 'Your first orbital has formed!', false),
(4, 'Crystal Evolution', 'The core crystal evolves to a more refined form.', '{"spark_fragments": 12, "xp_investment": 1000}', '{"core": "refined_crystal", "size_multiplier": 1.2}', '{"xp_bonus": 0.03}', 'Your beacon core has evolved!', false),
(5, 'Dual Harmony', 'A second orbital joins the first in perfect harmony.', '{"spark_fragments": 15, "insight_fragments": 5}', '{"orbitals": 2, "orbital_type": "harmony_spheres"}', '{"streak_protection": 1}', 'Dual orbitals achieved!', true),

-- Intermediate Levels (6-15)
(6, 'Aura Manifestation', 'A visible aura begins to emanate from your beacon.', '{"insight_fragments": 10, "xp_investment": 1500}', '{"aura": "blue_shimmer", "aura_intensity": 0.3}', '{"xp_bonus": 0.04}', 'Your beacon radiates with cosmic aura!', false),
(7, 'Prismatic Core', 'The crystal core becomes prismatic, refracting light.', '{"insight_fragments": 12, "transformation_fragments": 3}', '{"core": "prismatic_crystal", "light_effects": true}', '{"all_fragment_bonus": 0.08}', 'Prismatic light refracts through your beacon!', false),
(8, 'Triple Orbital', 'A third orbital joins the constellation.', '{"insight_fragments": 15, "transformation_fragments": 5}', '{"orbitals": 3, "orbital_pattern": "triangle"}', '{"daily_bonus_multiplier": 1.1}', 'Triple orbital formation complete!', false),
(9, 'Energy Conduit', 'Your beacon becomes a conduit for cosmic energy.', '{"transformation_fragments": 8, "xp_investment": 2500}', '{"energy_streams": true, "core": "conduit_crystal"}', '{"xp_bonus": 0.06}', 'Your beacon channels cosmic energy!', false),
(10, 'First Ascension', 'Your beacon achieves its first major transformation.', '{"transformation_fragments": 15, "transcendence_shards": 1}', '{"core": "ascended_crystal", "size_multiplier": 1.5, "aura": "golden_radiance"}', '{"major_xp_bonus": 0.1, "cosmic_resonance": 1}', 'First Ascension achieved!', true),

-- Advanced Levels (11-25)
(11, 'Stellar Infusion', 'Your beacon begins to channel stellar energy.', '{"transformation_fragments": 20, "transcendence_shards": 2}', '{"core": "stellar_core", "stellar_effects": true}', '{"stellar_multiplier": 1.15}', 'Stellar energy infused!', false),
(12, 'Quad Orbital', 'A fourth orbital completes the square formation.', '{"transformation_fragments": 25, "transcendence_shards": 2}', '{"orbitals": 4, "orbital_pattern": "square"}', '{"shield_generation": 1}', 'Quad orbital formation achieved!', false),
(13, 'Reality Anchor', 'Your beacon begins to anchor local reality.', '{"transcendence_shards": 3, "knowledge_crystals": 5}', '{"reality_field": true, "field_intensity": 0.2}', '{"reality_bonus": 0.12}', 'Reality anchor established!', false),
(14, 'Cosmic Harmonics', 'Your beacon resonates with cosmic frequencies.', '{"transcendence_shards": 4, "wisdom_orbs": 2}', '{"harmonic_waves": true, "frequency_patterns": true}', '{"harmonic_bonus": 0.15}', 'Cosmic harmonics achieved!', false),
(15, 'Dimensional Gateway', 'Your beacon opens pathways to other dimensions.', '{"transcendence_shards": 6, "wisdom_orbs": 3}', '{"dimensional_portal": true, "portal_effects": true}', '{"dimensional_access": true}', 'Dimensional gateway opened!', true),

-- Master Levels (16-30)
(16, 'Pentagonal Perfection', 'Five orbitals achieve perfect pentagonal formation.', '{"transcendence_shards": 8, "wisdom_orbs": 4}', '{"orbitals": 5, "orbital_pattern": "pentagon"}', '{"perfection_bonus": 0.18}', 'Pentagonal perfection achieved!', false),
(17, 'Void Nexus', 'Your beacon taps into the cosmic void.', '{"transcendence_shards": 10, "void_essences": 2}', '{"void_effects": true, "dark_energy": true}', '{"void_mastery": 0.2}', 'Void nexus established!', false),
(18, 'Time Dilation Field', 'Your beacon begins to manipulate time itself.', '{"wisdom_orbs": 6, "temporal_fragments": 3}', '{"time_field": true, "temporal_distortion": 0.1}', '{"time_bonus": 0.25}', 'Time dilation field active!', false),
(19, 'Consciousness Link', 'Your beacon connects to cosmic consciousness.', '{"wisdom_orbs": 8, "consciousness_nodes": 2}', '{"consciousness_web": true, "neural_patterns": true}', '{"consciousness_boost": 0.3}', 'Consciousness link established!', false),
(20, 'Second Ascension', 'Your beacon undergoes its second major transformation.', '{"transcendence_shards": 15, "cosmic_seeds": 3}', '{"core": "transcendent_nexus", "size_multiplier": 2.0, "aura": "cosmic_storm"}', '{"transcendent_power": 0.5}', 'Second Ascension achieved!', true),

-- Legendary Levels (21-35)
(21, 'Galaxy Seed', 'Your beacon contains the seed of a new galaxy.', '{"cosmic_seeds": 5, "galactic_essence": 1}', '{"galaxy_core": true, "star_formation": true}', '{"galactic_power": 0.6}', 'Galaxy seed implanted!', false),
(22, 'Hexa Formation', 'Six orbitals form a perfect hexagonal pattern.', '{"cosmic_seeds": 6, "geometric_perfection": 2}', '{"orbitals": 6, "orbital_pattern": "hexagon"}', '{"geometric_bonus": 0.35}', 'Hexagonal perfection achieved!', false),
(23, 'Universal Constant', 'Your beacon becomes a universal constant.', '{"galactic_essence": 2, "universal_keys": 1}', '{"constant_field": true, "universal_influence": 0.3}', '{"universal_power": 0.75}', 'Universal constant status achieved!', false),
(24, 'Multiverse Node', 'Your beacon becomes a node in the multiverse.', '{"universal_keys": 2, "multiverse_fragments": 1}', '{"multiverse_connection": true, "parallel_effects": true}', '{"multiverse_access": true}', 'Multiverse node established!', false),
(25, 'Third Ascension', 'The ultimate transformation of your beacon.', '{"multiverse_fragments": 3, "ascension_catalysts": 1}', '{"core": "omniscient_singularity", "size_multiplier": 3.0, "aura": "reality_storm"}', '{"omniscience": 1.0}', 'Third Ascension - Reality Mastery!', true),

-- Ultimate Levels (26-50)
(30, 'Cosmic Architect', 'Your beacon gains the power to architect reality.', '{"architect_blueprints": 5, "creation_matrices": 2}', '{"architect_tools": true, "reality_manipulation": 0.5}', '{"creation_power": 2.0}', 'Cosmic Architect status achieved!', true),
(35, 'Dimensional Sovereign', 'Your beacon rules over multiple dimensions.', '{"sovereign_crowns": 3, "dimensional_keys": 5}', '{"sovereign_regalia": true, "dimensional_throne": true}', '{"dimensional_mastery": true}', 'Dimensional Sovereignty achieved!', true),
(40, 'Universal Catalyst', 'Your beacon can catalyze universal changes.', '{"catalyst_cores": 2, "universal_permission": 1}', '{"catalyst_matrix": true, "universal_influence": 1.0}', '{"universal_catalyst": true}', 'Universal Catalyst activated!', true),
(45, 'Reality Weaver', 'Your beacon weaves the fabric of reality itself.', '{"weaver_looms": 1, "reality_threads": 10}', '{"weaving_apparatus": true, "reality_loom": true}', '{"reality_weaving": true}', 'Reality Weaver status unlocked!', true),
(50, 'The Human Catalyst', 'Your beacon becomes the ultimate catalyst for human potential.', '{"catalyst_essence": 1, "human_potential": 1}', '{"ultimate_form": true, "human_catalyst": true, "infinite_potential": true}', '{"catalyst_mastery": true, "human_transcendence": true}', 'You have become The Human Catalyst!', true)

ON CONFLICT (level) DO NOTHING;

-- Function to get user's beacon status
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
    user_fragments RECORD;
    next_level_requirements JSONB;
    can_afford BOOLEAN := true;
    requirement_key TEXT;
    required_amount INT;
    available_amount INT;
BEGIN
    -- Get or create user's beacon project
    INSERT INTO public.beacon_projects (user_id) 
    VALUES (user_uuid) 
    ON CONFLICT (user_id) DO NOTHING;
    
    -- Get current beacon status
    SELECT bp.level, bp.visual_state_json, bp.total_investment,
           bu.requirements_json, bu.title, bu.description
    INTO current_level, visual_state_json, total_investment,
         next_upgrade_requirements, next_upgrade_title, next_upgrade_description
    FROM public.beacon_projects bp
    LEFT JOIN public.beacon_upgrades bu ON bu.level = bp.level + 1
    WHERE bp.user_id = user_uuid;
    
    -- Get user's available fragments and resources
    SELECT 
        COALESCE(SUM(CASE WHEN fragment_type = 'SPARK_FRAGMENT' THEN quantity END), 0) as spark_fragments,
        COALESCE(SUM(CASE WHEN fragment_type = 'INSIGHT_FRAGMENT' THEN quantity END), 0) as insight_fragments,
        COALESCE(SUM(CASE WHEN fragment_type = 'TRANSFORMATION_FRAGMENT' THEN quantity END), 0) as transformation_fragments,
        COALESCE(SUM(CASE WHEN fragment_type = 'TRANSCENDENCE_SHARD' THEN quantity END), 0) as transcendence_shards,
        COALESCE(SUM(CASE WHEN fragment_type = 'KNOWLEDGE_CRYSTAL' THEN quantity END), 0) as knowledge_crystals,
        COALESCE(SUM(CASE WHEN fragment_type = 'WISDOM_ORB' THEN quantity END), 0) as wisdom_orbs
    INTO user_fragments
    FROM public.user_fragments
    WHERE user_id = user_uuid;
    
    -- Check if user can afford next upgrade
    IF next_upgrade_requirements IS NOT NULL THEN
        FOR requirement_key, required_amount IN SELECT * FROM jsonb_each_text(next_upgrade_requirements)
        LOOP
            CASE requirement_key
                WHEN 'spark_fragments' THEN available_amount := user_fragments.spark_fragments;
                WHEN 'insight_fragments' THEN available_amount := user_fragments.insight_fragments;
                WHEN 'transformation_fragments' THEN available_amount := user_fragments.transformation_fragments;
                WHEN 'transcendence_shards' THEN available_amount := user_fragments.transcendence_shards;
                WHEN 'knowledge_crystals' THEN available_amount := user_fragments.knowledge_crystals;
                WHEN 'wisdom_orbs' THEN available_amount := user_fragments.wisdom_orbs;
                WHEN 'xp_investment' THEN 
                    SELECT total_xp INTO available_amount 
                    FROM public.user_progress 
                    WHERE user_id = user_uuid;
                ELSE available_amount := 0;
            END CASE;
            
            IF available_amount < required_amount::INT THEN
                can_afford := false;
                EXIT;
            END IF;
        END LOOP;
    END IF;
    
    can_upgrade := (next_upgrade_requirements IS NOT NULL AND can_afford);
    
    -- Count how many upgrades are available
    SELECT COUNT(*)::INT INTO upgrades_available
    FROM public.beacon_upgrades bu
    WHERE bu.level > current_level;
    
    RETURN QUERY SELECT 
        current_level, 
        visual_state_json, 
        total_investment,
        next_upgrade_requirements,
        next_upgrade_title,
        next_upgrade_description,
        can_upgrade,
        upgrades_available;
END;
$$;

-- Function to upgrade beacon
CREATE OR REPLACE FUNCTION public.upgrade_beacon(user_uuid UUID)
RETURNS TABLE(success BOOLEAN, message TEXT, new_level INT, visual_upgrades JSONB)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_beacon RECORD;
    upgrade_config RECORD;
    requirement_key TEXT;
    required_amount INT;
    new_visual_state JSONB;
    total_cost INT := 0;
BEGIN
    -- Get current beacon status
    SELECT * INTO current_beacon FROM public.get_user_beacon_status(user_uuid);
    
    IF NOT current_beacon.can_upgrade THEN
        RETURN QUERY SELECT FALSE, 'Insufficient resources for upgrade'::TEXT, current_beacon.current_level, '{}'::JSONB;
        RETURN;
    END IF;
    
    -- Get upgrade configuration
    SELECT * INTO upgrade_config
    FROM public.beacon_upgrades
    WHERE level = current_beacon.current_level + 1;
    
    -- Consume required resources
    FOR requirement_key, required_amount IN SELECT * FROM jsonb_each_text(upgrade_config.requirements_json)
    LOOP
        CASE requirement_key
            WHEN 'spark_fragments', 'insight_fragments', 'transformation_fragments', 
                 'transcendence_shards', 'knowledge_crystals', 'wisdom_orbs' THEN
                UPDATE public.user_fragments
                SET quantity = quantity - required_amount
                WHERE user_id = user_uuid 
                AND fragment_type = UPPER(requirement_key);
            WHEN 'xp_investment' THEN
                total_cost := total_cost + required_amount;
            -- Future: Add other resource types as needed
        END CASE;
    END LOOP;
    
    -- Merge visual upgrades with current state
    new_visual_state := current_beacon.visual_state_json || upgrade_config.visual_upgrades_json;
    
    -- Update beacon project
    UPDATE public.beacon_projects
    SET 
        level = current_beacon.current_level + 1,
        visual_state_json = new_visual_state,
        total_investment = total_investment + total_cost,
        updated_at = NOW()
    WHERE user_id = user_uuid;
    
    -- Record upgrade history
    INSERT INTO public.beacon_upgrade_history (
        user_id, from_level, to_level, resources_spent_json
    ) VALUES (
        user_uuid, 
        current_beacon.current_level, 
        current_beacon.current_level + 1,
        upgrade_config.requirements_json
    );
    
    RETURN QUERY SELECT 
        TRUE, 
        upgrade_config.unlock_message::TEXT, 
        current_beacon.current_level + 1,
        upgrade_config.visual_upgrades_json;
END;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.get_user_beacon_status(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.upgrade_beacon(UUID) TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE public.beacon_projects IS 'Stores each user\'s personal beacon project with level and visual state';
COMMENT ON TABLE public.beacon_upgrades IS 'Configuration for all beacon upgrade levels, requirements, and visual changes';
COMMENT ON TABLE public.beacon_upgrade_history IS 'Historical record of all beacon upgrades performed by users';
COMMENT ON FUNCTION public.get_user_beacon_status(UUID) IS 'Returns comprehensive beacon status including upgrade availability';
COMMENT ON FUNCTION public.upgrade_beacon(UUID) IS 'Processes beacon upgrade, consuming resources and updating visual state';
