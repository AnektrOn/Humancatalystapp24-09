-- Create Sample Skills Data for Profile Chart Testing
-- ==================================================

-- Clear existing data for the test user
DELETE FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
DELETE FROM user_master_stats WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Create sample skills data with varied values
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
('30d7e7b8-2f26-4079-ba98-9d2e9e974126', (SELECT id FROM skills WHERE name = 'peer_coaching'), 22, 58, NOW());

-- Calculate master stats
SELECT calculate_user_master_stats('30d7e7b8-2f26-4079-ba98-9d2e9e974126');

-- Verify the data
SELECT 'SKILLS_CREATED' as status, COUNT(*) as count FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
SELECT 'MASTER_STATS_CREATED' as status, COUNT(*) as count FROM user_master_stats WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'; 