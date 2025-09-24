-- Create toolbox items from the Toolbox component mock data
-- This script will add the 4 specific toolbox items with their skill rewards

-- ========================================
-- CHECK TOOLBOX_ITEMS TABLE STRUCTURE
-- ========================================
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'toolbox_items') THEN
        RAISE NOTICE '=== TOOLBOX_ITEMS TABLE EXISTS ===';
    ELSE
        RAISE NOTICE '=== CREATING TOOLBOX_ITEMS TABLE ===';
        CREATE TABLE toolbox_items (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            title VARCHAR(255) NOT NULL,
            description TEXT,
            objective TEXT,
            duration VARCHAR(100),
            recommended_frequency VARCHAR(100),
            skill_emphasis TEXT[], -- Array of skill names
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
    END IF;
END $$;

-- Show current table structure
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'toolbox_items' 
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- ========================================
-- ADD MISSING COLUMNS IF THEY DON'T EXIST
-- ========================================
DO $$
BEGIN
    -- Add objective column if it doesn't exist
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'toolbox_items' AND column_name = 'objective') THEN
        ALTER TABLE toolbox_items ADD COLUMN objective TEXT;
        RAISE NOTICE 'Added objective column to toolbox_items';
    END IF;
    
    -- Add duration column if it doesn't exist
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'toolbox_items' AND column_name = 'duration') THEN
        ALTER TABLE toolbox_items ADD COLUMN duration VARCHAR(100);
        RAISE NOTICE 'Added duration column to toolbox_items';
    END IF;
    
    -- Add recommended_frequency column if it doesn't exist
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'toolbox_items' AND column_name = 'recommended_frequency') THEN
        ALTER TABLE toolbox_items ADD COLUMN recommended_frequency VARCHAR(100);
        RAISE NOTICE 'Added recommended_frequency column to toolbox_items';
    END IF;
    
    -- Add skill_emphasis column if it doesn't exist
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'toolbox_items' AND column_name = 'skill_emphasis') THEN
        ALTER TABLE toolbox_items ADD COLUMN skill_emphasis TEXT[];
        RAISE NOTICE 'Added skill_emphasis column to toolbox_items';
    END IF;
END $$;

-- ========================================
-- INSERT TOOLBOX ITEMS FROM MOCK DATA
-- ========================================

-- 1. Prana Pulse
INSERT INTO toolbox_items (title, description, objective, duration, recommended_frequency, skill_emphasis) VALUES
('Prana Pulse', 
 'A set of science-backed breathing protocols to balance autonomic tone.',
 'Modulate nervous system, increase focus & resilience.',
 '2–10 min',
 'daily',
 ARRAY['Breathwork', 'Awareness', 'Resilience']);

-- 2. Elixir Lab
INSERT INTO toolbox_items (title, description, objective, duration, recommended_frequency, skill_emphasis) VALUES
('Elixir Lab',
 'Recipes for anti-inflammatory smoothies and quantum-inspired elixirs.',
 'Support cellular regeneration and mind-body coherence.',
 '5–15 min prep',
 'tri-weekly',
 ARRAY['Nutrition', 'Consistency', 'Vitality']);

-- 3. Inner Voyage
INSERT INTO toolbox_items (title, description, objective, duration, recommended_frequency, skill_emphasis) VALUES
('Inner Voyage',
 'Layered journeys blending focused attention, open awareness & visualization.',
 'Enhance meta-awareness and shift brainwave states.',
 '5–20 min',
 'daily',
 ARRAY['Meditation', 'Awareness', 'Psychology']);

-- 4. Spark Rituals
INSERT INTO toolbox_items (title, description, objective, duration, recommended_frequency, skill_emphasis) VALUES
('Spark Rituals',
 'Quick reset rituals: cold showers, gratitude scans, mindful walking prompts.',
 'Anchor daily presence and reinforce habit formation.',
 '1–5 min',
 'on-demand',
 ARRAY['Consistency', 'Habit Tracking', 'Awareness']);

-- ========================================
-- CREATE SKILL REWARDS FOR TOOLBOX ITEMS
-- ========================================

-- Prana Pulse skill rewards
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 20, 4
FROM toolbox_items t, skills s 
WHERE t.title = 'Prana Pulse' AND s.name = 'breathwork';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 15, 3
FROM toolbox_items t, skills s 
WHERE t.title = 'Prana Pulse' AND s.name = 'awareness';

-- Elixir Lab skill rewards
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 20, 4
FROM toolbox_items t, skills s 
WHERE t.title = 'Elixir Lab' AND s.name = 'nutrition';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 15, 3
FROM toolbox_items t, skills s 
WHERE t.title = 'Elixir Lab' AND s.name = 'consistency';

-- Inner Voyage skill rewards
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 25, 5
FROM toolbox_items t, skills s 
WHERE t.title = 'Inner Voyage' AND s.name = 'meditation_habit';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 20, 4
FROM toolbox_items t, skills s 
WHERE t.title = 'Inner Voyage' AND s.name = 'awareness';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 15, 3
FROM toolbox_items t, skills s 
WHERE t.title = 'Inner Voyage' AND s.name = 'psychology';

-- Spark Rituals skill rewards
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 15, 3
FROM toolbox_items t, skills s 
WHERE t.title = 'Spark Rituals' AND s.name = 'consistency';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 15, 3
FROM toolbox_items t, skills s 
WHERE t.title = 'Spark Rituals' AND s.name = 'habit_tracking';

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'toolbox_item', t.id, s.id, 10, 2
FROM toolbox_items t, skills s 
WHERE t.title = 'Spark Rituals' AND s.name = 'awareness';

-- ========================================
-- SHOW RESULTS
-- ========================================

-- Show all toolbox items
SELECT 
    'toolbox_items' as table_name,
    id,
    title,
    description,
    objective,
    duration,
    recommended_frequency,
    skill_emphasis
FROM toolbox_items 
ORDER BY title;

-- Show all skill rewards for toolbox items
SELECT 
    'skill_rewards' as table_name,
    sr.activity_type,
    sr.activity_id,
    t.title as toolbox_item_title,
    s.display_name as skill_name,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN toolbox_items t ON sr.activity_id = t.id
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type = 'toolbox_item'
ORDER BY t.title, s.display_name;

-- Show count of rewards by toolbox item
SELECT 
    t.title as toolbox_item,
    COUNT(*) as skill_rewards_count,
    STRING_AGG(s.display_name, ', ' ORDER BY s.display_name) as skills
FROM skill_rewards sr
JOIN toolbox_items t ON sr.activity_id = t.id
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type = 'toolbox_item'
GROUP BY t.title, t.id
ORDER BY t.title; 