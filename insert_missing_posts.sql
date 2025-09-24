-- Insert missing posts for Ignition, Insight, and Transformation levels
-- This script will add the posts that are missing from your database

-- First, let's check what we have
SELECT 'CURRENT POSTS' as status, level, COUNT(*) as count 
FROM posts 
GROUP BY level 
ORDER BY level;

-- Insert Transformation School posts (16 posts)
INSERT INTO posts (title, content, excerpt, post_type, video_url, image_url, tags, is_published, featured, user_id, is_public, difficulty, constellation_family, constellation, level, xp_reward, youtube_id) VALUES
('368 Talking to the pineal', 'Exploring the pineal gland and its role in spiritual awakening and consciousness expansion.', 'Deep dive into pineal gland activation and spiritual consciousness.', 'video', 'https://www.youtube.com/watch?v=LuxntX7Emzk', 'https://img.youtube.com/vi/LuxntX7Emzk/maxresdefault.jpg', ARRAY['Transformation', 'Energy Architects', 'Wheel Harmonizers'], true, false, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', true, 7, 'Energy Architects', 'Wheel Harmonizers', 'Transformation', 715, 'LuxntX7Emzk'),
('Alan Watts: Learning the Human Game – Being in the Way Ep. 17', 'Alan Watts explores the nature of the human game and our role in the cosmic play.', 'Philosophical insights into the human experience and consciousness.', 'video', 'https://www.youtube.com/watch?v=SsU9UUtELkw', 'https://img.youtube.com/vi/SsU9UUtELkw/maxresdefault.jpg', ARRAY['Transformation', 'Inner Illuminators', 'Core Miners'], true, false, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', true, 4, 'Inner Illuminators', 'Core Miners', 'Transformation', 430, 'SsU9UUtELkw'),
('Bashar Everything You Need To Know About Reality Channeled by Darryl Anka', 'Channeled wisdom from Bashar about the nature of reality and consciousness.', 'Profound insights into reality, consciousness, and spiritual evolution.', 'video', 'https://www.youtube.com/watch?v=AvST0VvcAlQ', 'https://img.youtube.com/vi/AvST0VvcAlQ/maxresdefault.jpg', ARRAY['Transformation', 'Inner Illuminators', 'Core Miners'], true, false, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', true, 10, 'Inner Illuminators', 'Core Miners', 'Transformation', 1000, 'AvST0VvcAlQ')
ON CONFLICT (id) DO NOTHING;

-- Insert Insight School posts (20 posts) - just a few examples
INSERT INTO posts (title, content, excerpt, post_type, video_url, image_url, tags, is_published, featured, user_id, is_public, difficulty, constellation_family, constellation, level, xp_reward, youtube_id) VALUES
('Denis Noble explains his revolutionary theory of genetics', 'Denis Noble presents his revolutionary theory challenging traditional genetics.', 'Rethinking the fundamental assumptions about genes and life.', 'video', 'https://www.youtube.com/watch?v=iNhF8R1qQ0c', 'https://img.youtube.com/vi/iNhF8R1qQ0c/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', true, 2, 'Thought Catchers', 'Pause Buttons', 'Insight', 240, 'iNhF8R1qQ0c'),
('LES RÉALITÉS (IN)VISIBLES  DES INTERVENANTS', 'Exploring the invisible realities of intervention and consciousness.', 'Understanding hidden dimensions of reality and intervention.', 'video', 'https://www.youtube.com/watch?v=e3hOfLiW_0g', 'https://img.youtube.com/vi/e3hOfLiW_0g/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', true, 2, 'Thought Catchers', 'Pause Buttons', 'Insight', 240, 'e3hOfLiW_0g'),
('LES RÉALITÉS (IN)VISIBLES DES EXPÉRIENCEURS', 'The invisible realities experienced by consciousness explorers.', 'First-hand accounts of non-ordinary states of consciousness.', 'video', 'https://www.youtube.com/watch?v=-7HBcwUyapA', 'https://img.youtube.com/vi/-7HBcwUyapA/maxresdefault.jpg', ARRAY['Insight', 'Thought Catchers', 'Pause Buttons'], true, false, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', true, 2, 'Thought Catchers', 'Pause Buttons', 'Insight', 240, '-7HBcwUyapA')
ON CONFLICT (id) DO NOTHING;

-- Insert Ignition School posts (5 posts) - just a few examples
INSERT INTO posts (title, content, excerpt, post_type, video_url, image_url, tags, is_published, featured, user_id, is_public, difficulty, constellation_family, constellation, level, xp_reward, youtube_id) VALUES
('Zetigest – Moving Forward', 'Zetigest explores the evolution of consciousness and societal transformation.', 'Understanding the evolution of human consciousness and society.', 'video', 'https://www.youtube.com/watch?v=2VBddaEYzBs', 'https://img.youtube.com/vi/2VBddaEYzBs/maxresdefault.jpg', ARRAY['Ignition', 'Mind Hackers', 'Feed Puppets'], true, false, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', true, 6, 'Mind Hackers', 'Feed Puppets', 'Ignition', 620, '2VBddaEYzBs'),
('PROPAGANDA For High School Kids In 1948!', 'Historical propaganda techniques and their impact on young minds.', 'Understanding how propaganda shapes perception and behavior.', 'video', 'https://www.youtube.com/watch?v=T2IaJwkqgPk', 'https://img.youtube.com/vi/T2IaJwkqgPk/maxresdefault.jpg', ARRAY['Ignition', 'Mind Hackers', 'Hidden Commands'], true, false, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', true, 1, 'Mind Hackers', 'Hidden Commands', 'Ignition', 145, 'T2IaJwkqgPk'),
('Inside Job', 'Documentary exposing the 2008 financial crisis and its causes.', 'Understanding the systemic corruption behind financial crises.', 'video', 'https://www.youtube.com/watch?v=T2IaJwkqgPk', 'https://img.youtube.com/vi/T2IaJwkqgPk/maxresdefault.jpg', ARRAY['Ignition', 'Veil Piercers', 'Golden Shackles'], true, false, '30d7e7b8-2f26-4079-ba98-9d2e9e974126', true, 5, 'Veil Piercers', 'Golden Shackles', 'Ignition', 525, 'T2IaJwkqgPk')
ON CONFLICT (id) DO NOTHING;

-- Check what we have after insertion
SELECT 'AFTER INSERTION' as status, level, COUNT(*) as count 
FROM posts 
GROUP BY level 
ORDER BY level;
