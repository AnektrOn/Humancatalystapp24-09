-- Create User Skills Data with Correct Skill Names
-- ================================================

-- Clear existing data for the test user
DELETE FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
DELETE FROM user_master_stats WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Create sample skills data with varied values (using correct skill names with _habit suffix)
INSERT INTO user_skills (user_id, skill_id, current_value, total_xp_earned, last_updated) VALUES
-- Physical Mastery Skills
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'movement_habit'), 45, 120, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'workout_habit'), 38, 95, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'nutrition_habit'), 52, 140, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'breathwork_habit'), 28, 75, NOW()),

-- Creative & Reflective Skills
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'creative_expression_habit'), 65, 180, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'adaptation_habit'), 42, 110, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'journaling_habit'), 35, 90, NOW()),

-- Discipline & Ritual Skills
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'consistency_habit'), 58, 150, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'ritual_discipline_habit'), 48, 125, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'habit_tracking_habit'), 32, 85, NOW()),

-- Cognitive & Theoretical Skills
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'neuroscience_habit'), 72, 200, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'psychology_habit'), 68, 185, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'quantum_understanding_habit'), 55, 145, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'reading_habit'), 75, 220, NOW()),

-- Inner Awareness Skills
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'awareness_habit'), 62, 170, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'shadow_work_habit'), 25, 65, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'meditation_habit'), 40, 105, NOW()),

-- Social & Influence Skills
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'community_engagement_habit'), 33, 88, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'advocacy_habit'), 18, 45, NOW()),
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'peer_coaching_habit'), 22, 58, NOW());

-- Calculate master stats
SELECT calculate_user_master_stats('30d7e7b8-2f26-4079-ba98-9d2e9e974126');

-- Verify the data
SELECT 'SKILLS_CREATED' as status, COUNT(*) as count FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
SELECT 'MASTER_STATS_CREATED' as status, COUNT(*) as count FROM user_master_stats WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Show the created skills data
SELECT 
    s.display_name as skill_name,
    us.current_value as chart_value,
    us.total_xp_earned as total_xp,
    ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY s.display_name; 