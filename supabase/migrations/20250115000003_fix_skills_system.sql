-- ========================================
-- CRITICAL BUG FIX #3: SKILLS SYSTEM SETUP
-- ========================================
-- This migration ensures the skills system is properly configured
-- Fixes data mapping issues and ensures all required data exists

-- ========================================
-- 1. ENSURE MASTER STATS TABLE EXISTS
-- ========================================

CREATE TABLE IF NOT EXISTS master_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    color VARCHAR(20) NOT NULL DEFAULT '#3B82F6',
    icon VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- 2. ENSURE SKILLS TABLE EXISTS
-- ========================================

CREATE TABLE IF NOT EXISTS skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    master_stat_id UUID NOT NULL REFERENCES master_stats(id) ON DELETE CASCADE,
    max_value INTEGER DEFAULT 100,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- 3. ENSURE USER SKILLS TABLE EXISTS
-- ========================================

CREATE TABLE IF NOT EXISTS user_skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    current_value INTEGER DEFAULT 0,
    total_xp_earned INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, skill_id)
);

-- ========================================
-- 4. ENSURE USER MASTER STATS TABLE EXISTS
-- ========================================

CREATE TABLE IF NOT EXISTS user_master_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    master_stat_id UUID NOT NULL REFERENCES master_stats(id) ON DELETE CASCADE,
    calculated_value INTEGER DEFAULT 0,
    last_calculated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, master_stat_id)
);

-- ========================================
-- 5. INSERT MASTER STATS IF NOT EXISTS
-- ========================================

INSERT INTO master_stats (name, display_name, description, color, icon) VALUES
    ('physical_mastery', 'Physical Mastery', 'Physical fitness and movement skills', '#ef4444', '💪'),
    ('creative_reflective', 'Creative & Reflective', 'Creative expression and self-reflection', '#ec4899', '🎨'),
    ('discipline_ritual', 'Discipline & Ritual', 'Consistency and habit formation', '#a855f7', '⚡'),
    ('cognitive_theoretical', 'Cognitive & Theoretical', 'Mental processing and knowledge', '#3b82f6', '🧠'),
    ('inner_awareness', 'Inner Awareness', 'Self-awareness and mindfulness', '#f97316', '🧘'),
    ('social_influence', 'Social & Influence', 'Community engagement and leadership', '#22c55e', '👥')
ON CONFLICT (name) DO NOTHING;

-- ========================================
-- 6. INSERT SKILLS IF NOT EXISTS
-- ========================================

-- Physical Mastery Skills
INSERT INTO skills (name, display_name, description, master_stat_id, max_value) VALUES
    ('movement_habit', 'Movement', 'Physical movement and exercise', (SELECT id FROM master_stats WHERE name = 'physical_mastery'), 100),
    ('workout_habit', 'Workout Habit', 'Regular exercise routine', (SELECT id FROM master_stats WHERE name = 'physical_mastery'), 100),
    ('nutrition_habit', 'Nutrition', 'Healthy eating habits', (SELECT id FROM master_stats WHERE name = 'physical_mastery'), 100),
    ('breathwork_habit', 'Breathwork', 'Breathing techniques and practices', (SELECT id FROM master_stats WHERE name = 'physical_mastery'), 100)
ON CONFLICT (name) DO NOTHING;

-- Creative & Reflective Skills
INSERT INTO skills (name, display_name, description, master_stat_id, max_value) VALUES
    ('creative_expression', 'Creative Expression', 'Artistic and creative activities', (SELECT id FROM master_stats WHERE name = 'creative_reflective'), 100),
    ('adaptation', 'Adaptation', 'Ability to adapt to change', (SELECT id FROM master_stats WHERE name = 'creative_reflective'), 100),
    ('reflection_habit', 'Reflection', 'Self-reflection and introspection', (SELECT id FROM master_stats WHERE name = 'creative_reflective'), 100),
    ('journaling_habit', 'Journaling', 'Written self-expression', (SELECT id FROM master_stats WHERE name = 'creative_reflective'), 100)
ON CONFLICT (name) DO NOTHING;

-- Discipline & Ritual Skills
INSERT INTO skills (name, display_name, description, master_stat_id, max_value) VALUES
    ('consistency', 'Consistency', 'Maintaining regular habits', (SELECT id FROM master_stats WHERE name = 'discipline_ritual'), 100),
    ('ritual_creation', 'Ritual Creation', 'Creating meaningful routines', (SELECT id FROM master_stats WHERE name = 'discipline_ritual'), 100),
    ('time_management', 'Time Management', 'Effective use of time', (SELECT id FROM master_stats WHERE name = 'discipline_ritual'), 100),
    ('goal_setting', 'Goal Setting', 'Setting and achieving goals', (SELECT id FROM master_stats WHERE name = 'discipline_ritual'), 100)
ON CONFLICT (name) DO NOTHING;

-- Cognitive & Theoretical Skills
INSERT INTO skills (name, display_name, description, master_stat_id, max_value) VALUES
    ('learning_habit', 'Learning', 'Continuous learning and education', (SELECT id FROM master_stats WHERE name = 'cognitive_theoretical'), 100),
    ('critical_thinking', 'Critical Thinking', 'Analytical and logical reasoning', (SELECT id FROM master_stats WHERE name = 'cognitive_theoretical'), 100),
    ('problem_solving', 'Problem Solving', 'Finding solutions to challenges', (SELECT id FROM master_stats WHERE name = 'cognitive_theoretical'), 100),
    ('memory_techniques', 'Memory Techniques', 'Improving memory and recall', (SELECT id FROM master_stats WHERE name = 'cognitive_theoretical'), 100)
ON CONFLICT (name) DO NOTHING;

-- Inner Awareness Skills
INSERT INTO skills (name, display_name, description, master_stat_id, max_value) VALUES
    ('mindfulness_habit', 'Mindfulness', 'Present moment awareness', (SELECT id FROM master_stats WHERE name = 'inner_awareness'), 100),
    ('emotional_regulation', 'Emotional Regulation', 'Managing emotions effectively', (SELECT id FROM master_stats WHERE name = 'inner_awareness'), 100),
    ('self_awareness', 'Self Awareness', 'Understanding oneself', (SELECT id FROM master_stats WHERE name = 'inner_awareness'), 100),
    ('meditation_habit', 'Meditation', 'Meditation and contemplation', (SELECT id FROM master_stats WHERE name = 'inner_awareness'), 100)
ON CONFLICT (name) DO NOTHING;

-- Social & Influence Skills
INSERT INTO skills (name, display_name, description, master_stat_id, max_value) VALUES
    ('communication', 'Communication', 'Effective communication skills', (SELECT id FROM master_stats WHERE name = 'social_influence'), 100),
    ('leadership', 'Leadership', 'Leading and inspiring others', (SELECT id FROM master_stats WHERE name = 'social_influence'), 100),
    ('empathy', 'Empathy', 'Understanding and relating to others', (SELECT id FROM master_stats WHERE name = 'social_influence'), 100),
    ('networking', 'Networking', 'Building professional relationships', (SELECT id FROM master_stats WHERE name = 'social_influence'), 100)
ON CONFLICT (name) DO NOTHING;

-- ========================================
-- 7. CREATE INDEXES FOR PERFORMANCE
-- ========================================

CREATE INDEX IF NOT EXISTS idx_user_skills_user_id ON user_skills(user_id);
CREATE INDEX IF NOT EXISTS idx_user_skills_skill_id ON user_skills(skill_id);
CREATE INDEX IF NOT EXISTS idx_user_master_stats_user_id ON user_master_stats(user_id);
CREATE INDEX IF NOT EXISTS idx_user_master_stats_master_stat_id ON user_master_stats(master_stat_id);
CREATE INDEX IF NOT EXISTS idx_skills_master_stat_id ON skills(master_stat_id);

-- ========================================
-- 8. CREATE ROW LEVEL SECURITY POLICIES
-- ========================================

-- Enable RLS
ALTER TABLE user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_master_stats ENABLE ROW LEVEL SECURITY;

-- User skills policies
CREATE POLICY "Users can view their own skills" ON user_skills
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own skills" ON user_skills
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own skills" ON user_skills
    FOR UPDATE USING (auth.uid() = user_id);

-- User master stats policies
CREATE POLICY "Users can view their own master stats" ON user_master_stats
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own master stats" ON user_master_stats
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own master stats" ON user_master_stats
    FOR UPDATE USING (auth.uid() = user_id);

-- ========================================
-- 9. CREATE HELPER FUNCTIONS
-- ========================================

-- Function to initialize user skills
CREATE OR REPLACE FUNCTION initialize_user_skills(user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    skill_record RECORD;
    existing_count INTEGER;
BEGIN
    -- Check if user already has skills
    SELECT COUNT(*) INTO existing_count
    FROM user_skills
    WHERE user_id = user_uuid;
    
    IF existing_count > 0 THEN
        RETURN true; -- Already initialized
    END IF;
    
    -- Insert user skills for all existing skills
    FOR skill_record IN 
        SELECT id FROM skills
    LOOP
        INSERT INTO user_skills (user_id, skill_id, current_value, total_xp_earned)
        VALUES (user_uuid, skill_record.id, 0, 0)
        ON CONFLICT (user_id, skill_id) DO NOTHING;
    END LOOP;
    
    RETURN true;
END;
$$;

-- Function to calculate master stats
CREATE OR REPLACE FUNCTION calculate_master_stats(user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    master_stat_record RECORD;
    avg_value INTEGER;
BEGIN
    -- Calculate average skill values for each master stat
    FOR master_stat_record IN 
        SELECT ms.id, ms.name
        FROM master_stats ms
    LOOP
        -- Calculate average of all skills in this master stat
        SELECT COALESCE(AVG(us.current_value), 0)::INTEGER INTO avg_value
        FROM user_skills us
        JOIN skills s ON us.skill_id = s.id
        WHERE us.user_id = user_uuid
        AND s.master_stat_id = master_stat_record.id;
        
        -- Insert or update user master stat
        INSERT INTO user_master_stats (user_id, master_stat_id, calculated_value, last_calculated)
        VALUES (user_uuid, master_stat_record.id, avg_value, NOW())
        ON CONFLICT (user_id, master_stat_id) 
        DO UPDATE SET 
            calculated_value = EXCLUDED.calculated_value,
            last_calculated = EXCLUDED.last_calculated;
    END LOOP;
    
    RETURN true;
END;
$$;

-- ========================================
-- 10. GRANT PERMISSIONS
-- ========================================

GRANT EXECUTE ON FUNCTION initialize_user_skills(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_master_stats(UUID) TO authenticated;

-- ========================================
-- COMPLETION MESSAGE
-- ========================================

SELECT 'CRITICAL BUG FIX #3 COMPLETED: Skills System Setup' as status,
       'Skills system properly configured with all required data and functions' as message;
