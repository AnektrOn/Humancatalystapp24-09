-- Add Missing Skills
-- ==================
-- Run this if the skills table is empty but master_stats exists

-- Check current skills count
SELECT 'CURRENT_SKILLS_COUNT' as section, COUNT(*) as count FROM skills;

-- Insert skills if they don't exist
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

-- Check final skills count
SELECT 'FINAL_SKILLS_COUNT' as section, COUNT(*) as count FROM skills;

-- Show all skills
SELECT 'ALL_SKILLS' as section;
SELECT 
    s.name,
    s.display_name,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY s.name; 