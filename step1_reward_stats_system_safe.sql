-- STEP 1: Reward Stats System (SAFE)
-- ===================================
-- This creates the foundation for the entire skill system

-- 1. Clear only skill_rewards to start fresh (keep existing user data)
DELETE FROM skill_rewards;
DELETE FROM skills;
DELETE FROM master_stats;

-- 2. Create the 6 Master Stats (the main categories)
INSERT INTO master_stats (name, display_name, description, color, created_at, updated_at)
VALUES 
    ('physical_mastery', 'Physical Mastery', 'Physical fitness and movement skills', '#ef4444', NOW(), NOW()),
    ('creative_reflective', 'Creative & Reflective', 'Creative expression and self-reflection', '#ec4899', NOW(), NOW()),
    ('discipline_ritual', 'Discipline & Ritual', 'Consistency and habit formation', '#a855f7', NOW(), NOW()),
    ('cognitive_theoretical', 'Cognitive & Theoretical', 'Mental processing and knowledge', '#3b82f6', NOW(), NOW()),
    ('inner_awareness', 'Inner Awareness', 'Self-awareness and mindfulness', '#f97316', NOW(), NOW()),
    ('social_influence', 'Social & Influence', 'Community engagement and leadership', '#22c55e', NOW(), NOW())
ON CONFLICT (name) DO NOTHING;

-- 3. Create the 20 Individual Skills (organized under master stats)
INSERT INTO skills (name, display_name, description, master_stat_id, max_value, created_at, updated_at)
SELECT 
    'movement_habit' as name,
    'Movement' as display_name,
    'Physical movement and exercise' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'physical_mastery'

UNION ALL SELECT 
    'workout_habit' as name,
    'Workout Habit' as display_name,
    'Regular exercise routine' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'physical_mastery'

UNION ALL SELECT 
    'nutrition_habit' as name,
    'Nutrition' as display_name,
    'Healthy eating habits' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'physical_mastery'

UNION ALL SELECT 
    'breathwork_habit' as name,
    'Breathwork' as display_name,
    'Breathing exercises and techniques' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'physical_mastery'

UNION ALL SELECT 
    'creative_expression_habit' as name,
    'Creative Expression' as display_name,
    'Artistic and creative activities' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'creative_reflective'

UNION ALL SELECT 
    'adaptation_habit' as name,
    'Adaptation' as display_name,
    'Flexibility and adaptability' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'creative_reflective'

UNION ALL SELECT 
    'journaling_habit' as name,
    'Journaling Habit' as display_name,
    'Regular writing and reflection' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'creative_reflective'

UNION ALL SELECT 
    'consistency_habit' as name,
    'Consistency' as display_name,
    'Regular habit formation' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'discipline_ritual'

UNION ALL SELECT 
    'ritual_discipline_habit' as name,
    'Ritual Discipline' as display_name,
    'Ritual and ceremonial practices' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'discipline_ritual'

UNION ALL SELECT 
    'habit_tracking_habit' as name,
    'Habit Tracking' as display_name,
    'Monitoring and tracking habits' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'discipline_ritual'

UNION ALL SELECT 
    'neuroscience_habit' as name,
    'Neuroscience' as display_name,
    'Understanding brain science' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'cognitive_theoretical'

UNION ALL SELECT 
    'psychology_habit' as name,
    'Psychology' as display_name,
    'Understanding human behavior' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'cognitive_theoretical'

UNION ALL SELECT 
    'quantum_understanding_habit' as name,
    'Quantum Understanding' as display_name,
    'Quantum physics concepts' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'cognitive_theoretical'

UNION ALL SELECT 
    'reading_habit' as name,
    'Reading' as display_name,
    'Regular reading and learning' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'cognitive_theoretical'

UNION ALL SELECT 
    'awareness_habit' as name,
    'Awareness' as display_name,
    'Mindfulness and presence' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'inner_awareness'

UNION ALL SELECT 
    'shadow_work_habit' as name,
    'Shadow Work' as display_name,
    'Exploring unconscious patterns' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'inner_awareness'

UNION ALL SELECT 
    'meditation_habit' as name,
    'Meditation Habit' as display_name,
    'Regular meditation practice' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'inner_awareness'

UNION ALL SELECT 
    'community_engagement_habit' as name,
    'Community Engagement' as display_name,
    'Participating in community' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'social_influence'

UNION ALL SELECT 
    'advocacy_habit' as name,
    'Advocacy' as display_name,
    'Speaking up for causes' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'social_influence'

UNION ALL SELECT 
    'peer_coaching_habit' as name,
    'Peer Coaching' as display_name,
    'Helping others grow' as description,
    ms.id as master_stat_id,
    100 as max_value,
    NOW() as created_at,
    NOW() as updated_at
FROM master_stats ms WHERE ms.name = 'social_influence'
ON CONFLICT (name) DO NOTHING;

-- 4. Create user_skills records for your user (all skills start at 0) - SAFE: uses ON CONFLICT
INSERT INTO user_skills (user_id, skill_id, current_value, total_xp_earned, created_at)
SELECT 
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126' as user_id,
    s.id as skill_id,
    0 as current_value,
    0 as total_xp_earned,
    NOW() as created_at
FROM skills s
ON CONFLICT (user_id, skill_id) DO NOTHING;

-- 5. Create user_master_stats records for your user (all master stats start at 0) - SAFE: uses ON CONFLICT
INSERT INTO user_master_stats (user_id, master_stat_id, calculated_value, created_at)
SELECT 
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126' as user_id,
    ms.id as master_stat_id,
    0 as calculated_value,
    NOW() as created_at
FROM master_stats ms
ON CONFLICT (user_id, master_stat_id) DO NOTHING;

-- 6. Verify what was created
SELECT 'STEP 1 VERIFICATION' as section, 'Checking what was created' as description;

SELECT 'MASTER_STATS' as table_name, COUNT(*) as count FROM master_stats;
SELECT 'SKILLS' as table_name, COUNT(*) as count FROM skills;
SELECT 'USER_SKILLS' as table_name, COUNT(*) as count FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
SELECT 'USER_MASTER_STATS' as table_name, COUNT(*) as count FROM user_master_stats WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- 7. Show the structure we created
SELECT 'MASTER_STATS_STRUCTURE' as section, name, display_name FROM master_stats ORDER BY name;
SELECT 'SKILLS_STRUCTURE' as section, s.name, s.display_name, ms.display_name as master_stat 
FROM skills s 
JOIN master_stats ms ON s.master_stat_id = ms.id 
ORDER BY ms.display_name, s.display_name;

-- 8. Show your current skill values (should all be 0)
SELECT 'YOUR_CURRENT_SKILLS' as section, s.display_name as skill_name, us.current_value, us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY s.display_name; 