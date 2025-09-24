-- Skills System Database Schema
-- This schema supports the hierarchical skills system where:
-- 1. Individual skills are tracked (20 skills total)
-- 2. Master stats are calculated as averages of related skills
-- 3. Habits/toolbox items can reward specific skills
-- 4. User progress is persistent and shared

-- ========================================
-- 1. MASTER STATS DEFINITION
-- ========================================
CREATE TABLE IF NOT EXISTS master_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    color VARCHAR(20) NOT NULL, -- CSS color for UI
    icon VARCHAR(50), -- Emoji or icon name
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- 2. INDIVIDUAL SKILLS DEFINITION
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
-- 3. USER SKILL PROGRESS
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
-- 4. USER MASTER STATS (CACHED CALCULATIONS)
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
-- 5. SKILL REWARDS (FOR HABITS/TOOLBOX ITEMS)
-- ========================================
CREATE TABLE IF NOT EXISTS skill_rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_type VARCHAR(50) NOT NULL, -- 'habit', 'toolbox_item', 'course', etc.
    activity_id UUID NOT NULL, -- ID of the specific activity
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    xp_reward INTEGER NOT NULL DEFAULT 0,
    skill_value_increase INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(activity_type, activity_id, skill_id)
);

-- ========================================
-- 6. SKILL PROGRESS HISTORY
-- ========================================
CREATE TABLE IF NOT EXISTS skill_progress_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    activity_type VARCHAR(50) NOT NULL,
    activity_id UUID,
    previous_value INTEGER NOT NULL,
    new_value INTEGER NOT NULL,
    xp_earned INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- INDEXES FOR PERFORMANCE
-- ========================================
CREATE INDEX IF NOT EXISTS idx_user_skills_user_id ON user_skills(user_id);
CREATE INDEX IF NOT EXISTS idx_user_skills_skill_id ON user_skills(skill_id);
CREATE INDEX IF NOT EXISTS idx_user_master_stats_user_id ON user_master_stats(user_id);
CREATE INDEX IF NOT EXISTS idx_user_master_stats_master_stat_id ON user_master_stats(master_stat_id);
CREATE INDEX IF NOT EXISTS idx_skill_rewards_activity ON skill_rewards(activity_type, activity_id);
CREATE INDEX IF NOT EXISTS idx_skill_progress_history_user_id ON skill_progress_history(user_id);
CREATE INDEX IF NOT EXISTS idx_skill_progress_history_skill_id ON skill_progress_history(skill_id);

-- ========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ========================================
ALTER TABLE user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_master_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_progress_history ENABLE ROW LEVEL SECURITY;

-- Users can only see their own skill data
CREATE POLICY "Users can view own skills" ON user_skills
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own skills" ON user_skills
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own skills" ON user_skills
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can only see their own master stats
CREATE POLICY "Users can view own master stats" ON user_master_stats
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own master stats" ON user_master_stats
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own master stats" ON user_master_stats
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can only see their own progress history
CREATE POLICY "Users can view own progress history" ON skill_progress_history
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress history" ON skill_progress_history
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ========================================
-- FUNCTIONS FOR AUTOMATIC CALCULATIONS
-- ========================================

-- Function to calculate and update master stats for a user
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
        COALESCE(ROUND(AVG(us.current_value)), 0) as calculated_value,
        NOW()
    FROM master_stats ms
    LEFT JOIN skills s ON s.master_stat_id = ms.id
    LEFT JOIN user_skills us ON us.skill_id = s.id AND us.user_id = user_uuid
    GROUP BY ms.id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to award skill XP and update progress
CREATE OR REPLACE FUNCTION award_skill_xp(
    user_uuid UUID,
    skill_name VARCHAR(100),
    xp_amount INTEGER,
    activity_type VARCHAR(50),
    activity_id UUID DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
    skill_uuid UUID;
    current_skill_value INTEGER;
    new_skill_value INTEGER;
    skill_record RECORD;
BEGIN
    -- Get skill ID
    SELECT id INTO skill_uuid FROM skills WHERE name = skill_name;
    
    IF skill_uuid IS NULL THEN
        RAISE EXCEPTION 'Skill % not found', skill_name;
    END IF;
    
    -- Get or create user skill record
    SELECT * INTO skill_record FROM user_skills 
    WHERE user_id = user_uuid AND skill_id = skill_uuid;
    
    IF skill_record IS NULL THEN
        -- Create new user skill record
        INSERT INTO user_skills (user_id, skill_id, current_value, total_xp_earned)
        VALUES (user_uuid, skill_uuid, 0, xp_amount);
        current_skill_value := 0;
        new_skill_value := LEAST(xp_amount, 100); -- Cap at max value
    ELSE
        -- Update existing record
        current_skill_value := skill_record.current_value;
        new_skill_value := LEAST(skill_record.current_value + xp_amount, 100);
        
        UPDATE user_skills 
        SET current_value = new_skill_value,
            total_xp_earned = total_xp_earned + xp_amount,
            last_updated = NOW()
        WHERE user_id = user_uuid AND skill_id = skill_uuid;
    END IF;
    
    -- Record progress history
    INSERT INTO skill_progress_history (
        user_id, skill_id, activity_type, activity_id, 
        previous_value, new_value, xp_earned
    ) VALUES (
        user_uuid, skill_uuid, activity_type, activity_id,
        current_skill_value, new_skill_value, xp_amount
    );
    
    -- Recalculate master stats
    PERFORM calculate_user_master_stats(user_uuid);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================
-- TRIGGERS FOR AUTOMATIC UPDATES
-- ========================================

-- Trigger to update master stats when user skills change
CREATE OR REPLACE FUNCTION trigger_update_master_stats()
RETURNS TRIGGER AS $$
BEGIN
    PERFORM calculate_user_master_stats(NEW.user_id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_master_stats_trigger
    AFTER INSERT OR UPDATE ON user_skills
    FOR EACH ROW
    EXECUTE FUNCTION trigger_update_master_stats();

-- ========================================
-- SAMPLE DATA INSERTION
-- ========================================

-- Insert Master Stats
INSERT INTO master_stats (name, display_name, description, color, icon) VALUES
('physical_mastery', 'Physical Mastery', 'Mastery of physical health and movement', '#ef4444', '🏃‍♂️'),
('creative_reflective', 'Creative & Reflective', 'Creative expression and self-reflection', '#ec4899', '🎨'),
('discipline_ritual', 'Discipline & Ritual', 'Consistency and ritual practices', '#a855f7', '⏳'),
('cognitive_theoretical', 'Cognitive & Theoretical', 'Mental and theoretical knowledge', '#3b82f6', '🧠'),
('inner_awareness', 'Inner Awareness', 'Self-awareness and mindfulness', '#f97316', '🔮'),
('social_influence', 'Social & Influence', 'Community engagement and leadership', '#22c55e', '🤝')
ON CONFLICT (name) DO NOTHING;

-- Insert Individual Skills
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

-- ========================================
-- SAMPLE SKILL REWARDS (EXAMPLE HABITS)
-- ========================================

-- Example: Morning Exercise habit rewards multiple skills
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', '11111111-1111-1111-1111-111111111111', id, 10, 2 FROM skills WHERE name = 'movement'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', '11111111-1111-1111-1111-111111111111', id, 15, 3 FROM skills WHERE name = 'workout_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', '11111111-1111-1111-1111-111111111111', id, 5, 1 FROM skills WHERE name = 'consistency'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Example: Meditation habit rewards
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', '22222222-2222-2222-2222-222222222222', id, 20, 4 FROM skills WHERE name = 'meditation_habit'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', '22222222-2222-2222-2222-222222222222', id, 15, 3 FROM skills WHERE name = 'awareness'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', '22222222-2222-2222-2222-222222222222', id, 10, 2 FROM skills WHERE name = 'breathwork'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- Example: Reading habit rewards
INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', '33333333-3333-3333-3333-333333333333', id, 25, 5 FROM skills WHERE name = 'reading'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

INSERT INTO skill_rewards (activity_type, activity_id, skill_id, xp_reward, skill_value_increase) 
SELECT 'habit', '33333333-3333-3333-3333-333333333333', id, 10, 2 FROM skills WHERE name = 'cognitive_theoretical'
ON CONFLICT (activity_type, activity_id, skill_id) DO NOTHING;

-- ========================================
-- USEFUL QUERIES FOR THE APPLICATION
-- ========================================

-- Query to get all skills with their master stats
-- SELECT s.name, s.display_name, ms.display_name as master_stat, ms.color
-- FROM skills s
-- JOIN master_stats ms ON s.master_stat_id = ms.id
-- ORDER BY ms.name, s.name;

-- Query to get user's current skill values
-- SELECT s.name, s.display_name, us.current_value, ms.display_name as master_stat
-- FROM user_skills us
-- JOIN skills s ON us.skill_id = s.id
-- JOIN master_stats ms ON s.master_stat_id = ms.id
-- WHERE us.user_id = 'user-uuid-here'
-- ORDER BY ms.name, s.name;

-- Query to get user's master stats
-- SELECT ms.display_name, ums.calculated_value, ms.color
-- FROM user_master_stats ums
-- JOIN master_stats ms ON ums.master_stat_id = ms.id
-- WHERE ums.user_id = 'user-uuid-here'
-- ORDER BY ms.name; 