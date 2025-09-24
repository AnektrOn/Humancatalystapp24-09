-- Complete Skills System Setup
-- ============================
-- Run this if the skills table is empty

-- 1. Create master_stats table if it doesn't exist
CREATE TABLE IF NOT EXISTS master_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    color VARCHAR(7) DEFAULT '#3B82F6',
    icon VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create skills table if it doesn't exist
CREATE TABLE IF NOT EXISTS skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    master_stat_id UUID REFERENCES master_stats(id),
    max_value INTEGER DEFAULT 100,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create user_skills table if it doesn't exist
CREATE TABLE IF NOT EXISTS user_skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    skill_id UUID REFERENCES skills(id),
    current_value INTEGER DEFAULT 0,
    total_xp_earned INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, skill_id)
);

-- 4. Create user_master_stats table if it doesn't exist
CREATE TABLE IF NOT EXISTS user_master_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    master_stat_id UUID REFERENCES master_stats(id),
    calculated_value INTEGER DEFAULT 0,
    last_calculated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, master_stat_id)
);

-- 5. Insert master stats
INSERT INTO master_stats (name, display_name, description, color, icon) VALUES
('physical_mastery', 'Physical Mastery', 'Physical health and fitness skills', '#EF4444', '💪'),
('creative_reflective', 'Creative & Reflective', 'Creative expression and self-reflection', '#F59E0B', '🎨'),
('discipline_ritual', 'Discipline & Ritual', 'Consistency and ritual practices', '#10B981', '⚡'),
('cognitive_theoretical', 'Cognitive & Theoretical', 'Mental and theoretical knowledge', '#3B82F6', '🧠'),
('inner_awareness', 'Inner Awareness', 'Self-awareness and mindfulness', '#8B5CF6', '🧘'),
('social_influence', 'Social & Influence', 'Social skills and community impact', '#EC4899', '🤝')
ON CONFLICT (name) DO NOTHING;

-- 6. Insert skills
INSERT INTO skills (name, display_name, description, master_stat_id) VALUES
-- Physical Mastery Skills
('movement', 'Movement', 'Physical movement and mobility', (SELECT id FROM master_stats WHERE name = 'physical_mastery')),
('workout_habit', 'Workout Habit', 'Regular exercise routine', (SELECT id FROM master_stats WHERE name = 'physical_mastery')),
('nutrition', 'Nutrition', 'Healthy eating habits', (SELECT id FROM master_stats WHERE name = 'physical_mastery')),
('breathwork', 'Breathwork', 'Breathing techniques and practices', (SELECT id FROM master_stats WHERE name = 'physical_mastery')),

-- Creative & Reflective Skills
('creative_expression', 'Creative Expression', 'Artistic and creative activities', (SELECT id FROM master_stats WHERE name = 'creative_reflective')),
('adaptation', 'Adaptation', 'Ability to adapt to change', (SELECT id FROM master_stats WHERE name = 'creative_reflective')),
('journaling_habit', 'Journaling Habit', 'Regular journaling practice', (SELECT id FROM master_stats WHERE name = 'creative_reflective')),

-- Discipline & Ritual Skills
('consistency', 'Consistency', 'Maintaining regular habits', (SELECT id FROM master_stats WHERE name = 'discipline_ritual')),
('ritual_discipline', 'Ritual Discipline', 'Following structured rituals', (SELECT id FROM master_stats WHERE name = 'discipline_ritual')),
('habit_tracking', 'Habit Tracking', 'Monitoring and tracking habits', (SELECT id FROM master_stats WHERE name = 'discipline_ritual')),

-- Cognitive & Theoretical Skills
('neuroscience', 'Neuroscience', 'Understanding of brain science', (SELECT id FROM master_stats WHERE name = 'cognitive_theoretical')),
('psychology', 'Psychology', 'Understanding of human behavior', (SELECT id FROM master_stats WHERE name = 'cognitive_theoretical')),
('quantum_understanding', 'Quantum Understanding', 'Knowledge of quantum concepts', (SELECT id FROM master_stats WHERE name = 'cognitive_theoretical')),
('reading', 'Reading', 'Reading comprehension and speed', (SELECT id FROM master_stats WHERE name = 'cognitive_theoretical')),

-- Inner Awareness Skills
('awareness', 'Awareness', 'Self-awareness and mindfulness', (SELECT id FROM master_stats WHERE name = 'inner_awareness')),
('shadow_work', 'Shadow Work', 'Working with unconscious patterns', (SELECT id FROM master_stats WHERE name = 'inner_awareness')),
('meditation_habit', 'Meditation Habit', 'Regular meditation practice', (SELECT id FROM master_stats WHERE name = 'inner_awareness')),

-- Social & Influence Skills
('community_engagement', 'Community Engagement', 'Active participation in community', (SELECT id FROM master_stats WHERE name = 'social_influence')),
('advocacy', 'Advocacy', 'Speaking up for causes', (SELECT id FROM master_stats WHERE name = 'social_influence')),
('peer_coaching', 'Peer Coaching', 'Helping others grow', (SELECT id FROM master_stats WHERE name = 'social_influence'))
ON CONFLICT (name) DO NOTHING;

-- 7. Create the master stats calculation function
CREATE OR REPLACE FUNCTION calculate_user_master_stats(user_uuid UUID)
RETURNS VOID AS $$
BEGIN
    -- Delete existing master stats for this user
    DELETE FROM user_master_stats WHERE user_id = user_uuid;
    
    -- Insert calculated master stats
    INSERT INTO user_master_stats (user_id, master_stat_id, calculated_value, last_calculated)
    SELECT 
        user_uuid,
        ms.id,
        COALESCE(AVG(us.current_value), 0)::INTEGER,
        NOW()
    FROM master_stats ms
    LEFT JOIN skills s ON s.master_stat_id = ms.id
    LEFT JOIN user_skills us ON us.skill_id = s.id AND us.user_id = user_uuid
    GROUP BY ms.id;
END;
$$ LANGUAGE plpgsql;

-- 8. Create sample user skills data
INSERT INTO user_skills (user_id, skill_id, current_value, total_xp_earned, last_updated) VALUES
-- Physical Mastery Skills
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'movement'), 45, 120, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'workout_habit'), 38, 95, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'nutrition'), 52, 140, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'breathwork'), 28, 75, NOW()),

-- Creative & Reflective Skills
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'creative_expression'), 65, 180, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'adaptation'), 42, 110, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'journaling_habit'), 35, 90, NOW()),

-- Discipline & Ritual Skills
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'consistency'), 58, 150, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'ritual_discipline'), 48, 125, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'habit_tracking'), 32, 85, NOW()),

-- Cognitive & Theoretical Skills
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'neuroscience'), 72, 200, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'psychology'), 68, 185, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'quantum_understanding'), 55, 145, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'reading'), 75, 220, NOW()),

-- Inner Awareness Skills
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'awareness'), 62, 170, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'shadow_work'), 25, 65, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'meditation_habit'), 40, 105, NOW()),

-- Social & Influence Skills
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'community_engagement'), 33, 88, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'advocacy'), 18, 45, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'peer_coaching'), 22, 58, NOW())
ON CONFLICT (user_id, skill_id) DO UPDATE SET
    current_value = EXCLUDED.current_value,
    total_xp_earned = EXCLUDED.total_xp_earned,
    last_updated = NOW();

-- 9. Calculate master stats
SELECT calculate_user_master_stats('30d7e7b8-2f26-4079-ba98-9d2e9e974126');

-- 10. Verify everything worked
SELECT 'VERIFICATION' as section;
SELECT 'SKILLS_CREATED' as status, COUNT(*) as count FROM skills;
SELECT 'USER_SKILLS_CREATED' as status, COUNT(*) as count FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
SELECT 'MASTER_STATS_CREATED' as status, COUNT(*) as count FROM user_master_stats WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'; 