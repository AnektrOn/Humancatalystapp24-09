-- EPIC 1, Feature 1.1: Daily "Stellar Flare" (Loot Box System)
-- This migration creates the reward system infrastructure

-- Table to define all possible rewards and their rarities
CREATE TABLE IF NOT EXISTS public.reward_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_type TEXT NOT NULL CHECK (item_type IN ('XP', 'XP_BOOST', 'STREAK_SHIELD', 'COSMETIC', 'DATA_FRAGMENT')),
    value_string TEXT, -- e.g., 'profile_banner_cosmic_dragon'
    value_integer INT, -- e.g., 100 (for XP) or 2 (for a 2x boost)
    rarity TEXT NOT NULL CHECK (rarity IN ('COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY')),
    display_name TEXT NOT NULL,
    description TEXT,
    icon_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table to store cosmetics unlocked by users
CREATE TABLE IF NOT EXISTS public.user_cosmetics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_id UUID REFERENCES public.reward_items(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMPTZ DEFAULT NOW(),
    is_equipped BOOLEAN DEFAULT FALSE,
    UNIQUE(user_id, item_id)
);

-- Add column to track the last claim time for daily flares
ALTER TABLE public.user_progress
ADD COLUMN IF NOT EXISTS last_flare_claim TIMESTAMPTZ;

-- Add columns for streak shields and XP boosts
ALTER TABLE public.user_progress
ADD COLUMN IF NOT EXISTS streak_shields INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS active_xp_boost_multiplier DECIMAL(3,2) DEFAULT 1.0,
ADD COLUMN IF NOT EXISTS xp_boost_expires_at TIMESTAMPTZ;

-- Enable RLS on new tables
ALTER TABLE public.reward_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_cosmetics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for reward_items (public read access)
CREATE POLICY "Anyone can view reward items" ON public.reward_items
FOR SELECT USING (true);

-- RLS Policies for user_cosmetics (users can only see their own)
CREATE POLICY "Users can view own cosmetics" ON public.user_cosmetics
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cosmetics" ON public.user_cosmetics
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cosmetics" ON public.user_cosmetics
FOR UPDATE USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_reward_items_rarity ON public.reward_items(rarity);
CREATE INDEX IF NOT EXISTS idx_reward_items_type ON public.reward_items(item_type);
CREATE INDEX IF NOT EXISTS idx_user_cosmetics_user_id ON public.user_cosmetics(user_id);
CREATE INDEX IF NOT EXISTS idx_user_cosmetics_equipped ON public.user_cosmetics(user_id, is_equipped) WHERE is_equipped = true;

-- Insert sample reward items
INSERT INTO public.reward_items (item_type, value_integer, rarity, display_name, description, icon_url) VALUES
-- XP Rewards
('XP', 50, 'COMMON', '50 Stellar Energy', 'A small burst of cosmic energy to fuel your journey', '⚡'),
('XP', 100, 'COMMON', '100 Stellar Energy', 'A moderate dose of cosmic energy', '✨'),
('XP', 200, 'UNCOMMON', '200 Stellar Energy', 'A significant boost of cosmic power', '🌟'),
('XP', 500, 'RARE', '500 Stellar Energy', 'A massive surge of stellar power', '💫'),
('XP', 1000, 'EPIC', '1000 Stellar Energy', 'An epic infusion of cosmic force', '🌠'),

-- XP Boost Multipliers
('XP_BOOST', 150, 'UNCOMMON', '1.5x XP Boost (2h)', 'Amplifies all XP gains by 50% for 2 hours', '🚀'),
('XP_BOOST', 200, 'RARE', '2x XP Boost (2h)', 'Doubles all XP gains for 2 hours', '🔥'),
('XP_BOOST', 300, 'EPIC', '3x XP Boost (1h)', 'Triples all XP gains for 1 hour', '⚡'),

-- Streak Shields
('STREAK_SHIELD', 1, 'UNCOMMON', 'Streak Shield', 'Protects your daily streak from being broken once', '🛡️'),
('STREAK_SHIELD', 3, 'RARE', 'Triple Streak Shield', 'Protects your streak three times', '🏰'),

-- Cosmetic Items
('COSMETIC', NULL, 'RARE', 'Cosmic Dragon Banner', 'A magnificent cosmic dragon profile banner', '🐉'),
('COSMETIC', NULL, 'EPIC', 'Nebula Aura', 'Surrounds your avatar with swirling nebula effects', '🌌'),
('COSMETIC', NULL, 'LEGENDARY', 'Stellar Crown', 'The ultimate symbol of cosmic mastery', '👑'),
('COSMETIC', NULL, 'UNCOMMON', 'Star Particle Trail', 'Leaves a trail of twinkling stars', '✨'),
('COSMETIC', NULL, 'RARE', 'Galaxy Orb', 'A floating galaxy that orbits your avatar', '🌍'),

-- Data Fragments (for Feature 1.2)
('DATA_FRAGMENT', 1, 'COMMON', 'Insight Fragment', 'A crystallized piece of knowledge from the Insight realm', '🔮'),
('DATA_FRAGMENT', 1, 'UNCOMMON', 'Transformation Fragment', 'Rare essence from the Transformation school', '💎'),
('DATA_FRAGMENT', 1, 'RARE', 'Transcendence Shard', 'A powerful fragment from the highest realms', '💠')

ON CONFLICT (id) DO NOTHING;

-- Set cosmetic value_string for cosmetics
UPDATE public.reward_items SET value_string = 'cosmic_dragon_banner' WHERE display_name = 'Cosmic Dragon Banner';
UPDATE public.reward_items SET value_string = 'nebula_aura' WHERE display_name = 'Nebula Aura';
UPDATE public.reward_items SET value_string = 'stellar_crown' WHERE display_name = 'Stellar Crown';
UPDATE public.reward_items SET value_string = 'star_particle_trail' WHERE display_name = 'Star Particle Trail';
UPDATE public.reward_items SET value_string = 'galaxy_orb' WHERE display_name = 'Galaxy Orb';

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

-- Function to get weighted random reward based on rarity
CREATE OR REPLACE FUNCTION public.get_random_reward()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    reward_id UUID;
    random_value DECIMAL(4,3);
BEGIN
    -- Generate random number between 0 and 1
    random_value := RANDOM();
    
    -- Weighted probability based on rarity:
    -- COMMON: 50% (0.0 - 0.5)
    -- UNCOMMON: 30% (0.5 - 0.8)
    -- RARE: 15% (0.8 - 0.95)
    -- EPIC: 4% (0.95 - 0.99)
    -- LEGENDARY: 1% (0.99 - 1.0)
    
    IF random_value < 0.5 THEN
        -- Common reward
        SELECT id INTO reward_id FROM public.reward_items 
        WHERE rarity = 'COMMON' 
        ORDER BY RANDOM() LIMIT 1;
    ELSIF random_value < 0.8 THEN
        -- Uncommon reward
        SELECT id INTO reward_id FROM public.reward_items 
        WHERE rarity = 'UNCOMMON' 
        ORDER BY RANDOM() LIMIT 1;
    ELSIF random_value < 0.95 THEN
        -- Rare reward
        SELECT id INTO reward_id FROM public.reward_items 
        WHERE rarity = 'RARE' 
        ORDER BY RANDOM() LIMIT 1;
    ELSIF random_value < 0.99 THEN
        -- Epic reward
        SELECT id INTO reward_id FROM public.reward_items 
        WHERE rarity = 'EPIC' 
        ORDER BY RANDOM() LIMIT 1;
    ELSE
        -- Legendary reward
        SELECT id INTO reward_id FROM public.reward_items 
        WHERE rarity = 'LEGENDARY' 
        ORDER BY RANDOM() LIMIT 1;
    END IF;
    
    RETURN reward_id;
END;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.can_claim_daily_flare(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_random_reward() TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE public.reward_items IS 'Defines all possible rewards in the Stellar Flare system with rarity-based distribution';
COMMENT ON TABLE public.user_cosmetics IS 'Tracks cosmetic items unlocked by users from Stellar Flares';
COMMENT ON FUNCTION public.can_claim_daily_flare(UUID) IS 'Checks if user can claim their daily Stellar Flare (22-hour cooldown)';
COMMENT ON FUNCTION public.get_random_reward() IS 'Returns a random reward ID based on weighted rarity probabilities';
