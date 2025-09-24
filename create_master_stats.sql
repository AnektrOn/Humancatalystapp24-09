-- Create Master Stats Only
-- ========================

-- 1. Check what master stats currently exist
SELECT 'CURRENT_MASTER_STATS' as section, COUNT(*) as count FROM master_stats;

-- 2. Show existing master stats (if any)
SELECT 'EXISTING_MASTER_STATS' as section, name, display_name FROM master_stats ORDER BY name;

-- 3. Create the 6 Master Stats (the main categories)
INSERT INTO master_stats (name, display_name, description, color, created_at, updated_at)
VALUES 
    ('physical_mastery', 'Physical Mastery', 'Physical fitness and movement skills', '#ef4444', NOW(), NOW()),
    ('creative_reflective', 'Creative & Reflective', 'Creative expression and self-reflection', '#ec4899', NOW(), NOW()),
    ('discipline_ritual', 'Discipline & Ritual', 'Consistency and habit formation', '#a855f7', NOW(), NOW()),
    ('cognitive_theoretical', 'Cognitive & Theoretical', 'Mental processing and knowledge', '#3b82f6', NOW(), NOW()),
    ('inner_awareness', 'Inner Awareness', 'Self-awareness and mindfulness', '#f97316', NOW(), NOW()),
    ('social_influence', 'Social & Influence', 'Community engagement and leadership', '#22c55e', NOW(), NOW())
ON CONFLICT (name) DO NOTHING;

-- 4. Verify master stats were created
SELECT 'MASTER_STATS_CREATED' as section, COUNT(*) as count FROM master_stats;

-- 5. Show all master stats
SELECT 'ALL_MASTER_STATS' as section, name, display_name, description FROM master_stats ORDER BY name;

-- 6. Check if skills exist and their master_stat_id
SELECT 'SKILLS_WITH_MASTER_STATS' as section, s.name, s.display_name, ms.display_name as master_stat
FROM skills s
LEFT JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY ms.display_name, s.display_name;

-- 7. Count skills per master stat
SELECT 'SKILLS_PER_MASTER_STAT' as section, ms.display_name as master_stat, COUNT(s.id) as skill_count
FROM master_stats ms
LEFT JOIN skills s ON ms.id = s.master_stat_id
GROUP BY ms.id, ms.display_name
ORDER BY ms.display_name; 