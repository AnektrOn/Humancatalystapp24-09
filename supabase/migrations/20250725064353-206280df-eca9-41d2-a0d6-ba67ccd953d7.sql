-- Comprehensive mock data migration for all tables
-- This will populate the database with sample data currently stored in localStorage

-- First, let's create some constellation families and constellations
INSERT INTO constellation_families (name, alias, level, description, color) VALUES
('Veil Piercers', 'veil-piercers', 'beginner', 'Masters of seeing through deception and manipulation', '#8b5cf6'),
('Thought Catchers', 'thought-catchers', 'intermediate', 'Experts in mindfulness and mental clarity', '#06b6d4'),
('Safe Havens', 'safe-havens', 'beginner', 'Creators of peace and emotional sanctuary', '#10b981'),
('Energy Architects', 'energy-architects', 'advanced', 'Builders of energetic awareness and healing', '#f59e0b');

INSERT INTO constellations (name, alias, family_id, description, color) VALUES
('Puppet Masters', 'puppet-masters', (SELECT id FROM constellation_families WHERE alias = 'veil-piercers'), 'Understanding manipulation techniques', '#8b5cf6'),
('Smoke & Mirrors', 'smoke-mirrors', (SELECT id FROM constellation_families WHERE alias = 'veil-piercers'), 'Seeing through illusions', '#8b5cf6'),
('Pause Buttons', 'pause-buttons', (SELECT id FROM constellation_families WHERE alias = 'thought-catchers'), 'Mindfulness and presence', '#06b6d4'),
('Breath Portals', 'breath-portals', (SELECT id FROM constellation_families WHERE alias = 'safe-havens'), 'Breathing and calm techniques', '#10b981'),
('Prana Weaver', 'prana-weaver', (SELECT id FROM constellation_families WHERE alias = 'energy-architects'), 'Energy healing fundamentals', '#f59e0b');

-- Insert sample courses
INSERT INTO courses (title, description, instructor, difficulty, is_published, xp_reward, duration_hours, order_index) VALUES
('Introduction to Psychology', 'Learn the fundamentals of human psychology and behavior', 'Dr. Sarah Wilson', 'beginner', true, 500, 8, 1),
('Mindfulness Mastery', 'Master the art of mindfulness and present-moment awareness', 'Master Chen', 'intermediate', true, 750, 12, 2),
('Energy Healing Fundamentals', 'Discover the principles of energy healing and chakra work', 'Healer Maria', 'advanced', true, 1000, 16, 3);

-- Insert chapters for courses
INSERT INTO chapters (title, description, course_id, order_index) VALUES
-- Psychology course chapters
('Understanding the Mind', 'Introduction to psychological principles', (SELECT id FROM courses WHERE title = 'Introduction to Psychology'), 1),
('Cognitive Patterns', 'How our minds process information', (SELECT id FROM courses WHERE title = 'Introduction to Psychology'), 2),
('Emotional Intelligence', 'Understanding and managing emotions', (SELECT id FROM courses WHERE title = 'Introduction to Psychology'), 3),

-- Mindfulness course chapters  
('Present Moment Awareness', 'Learning to be present', (SELECT id FROM courses WHERE title = 'Mindfulness Mastery'), 1),
('Breathing Techniques', 'Mastering breath awareness', (SELECT id FROM courses WHERE title = 'Mindfulness Mastery'), 2),
('Daily Practice', 'Integrating mindfulness into daily life', (SELECT id FROM courses WHERE title = 'Mindfulness Mastery'), 3),

-- Energy healing course chapters
('Energy Basics', 'Understanding life force energy', (SELECT id FROM courses WHERE title = 'Energy Healing Fundamentals'), 1),
('Chakra System', 'Working with the seven chakras', (SELECT id FROM courses WHERE title = 'Energy Healing Fundamentals'), 2),
('Healing Techniques', 'Practical energy healing methods', (SELECT id FROM courses WHERE title = 'Energy Healing Fundamentals'), 3);

-- Insert lessons for chapters
INSERT INTO lessons (title, content, chapter_id, course_id, order_index, xp_reward, duration_minutes) VALUES
-- Psychology course lessons
('What is Psychology?', 'Psychology is the scientific study of mind and behavior...', 
  (SELECT id FROM chapters WHERE title = 'Understanding the Mind'), 
  (SELECT id FROM courses WHERE title = 'Introduction to Psychology'), 1, 50, 15),
('History of Psychology', 'The evolution of psychological thought...', 
  (SELECT id FROM chapters WHERE title = 'Understanding the Mind'), 
  (SELECT id FROM courses WHERE title = 'Introduction to Psychology'), 2, 50, 20),
  
('Cognitive Biases', 'Understanding how our minds can be fooled...', 
  (SELECT id FROM chapters WHERE title = 'Cognitive Patterns'), 
  (SELECT id FROM courses WHERE title = 'Introduction to Psychology'), 3, 50, 25),
('Memory and Learning', 'How we store and retrieve information...', 
  (SELECT id FROM chapters WHERE title = 'Cognitive Patterns'), 
  (SELECT id FROM courses WHERE title = 'Introduction to Psychology'), 4, 50, 20),

-- Mindfulness course lessons
('What is Mindfulness?', 'Mindfulness is the practice of purposeful, non-judgmental awareness...', 
  (SELECT id FROM chapters WHERE title = 'Present Moment Awareness'), 
  (SELECT id FROM courses WHERE title = 'Mindfulness Mastery'), 1, 75, 20),
('Body Scan Meditation', 'Learn to systematically relax your entire body...', 
  (SELECT id FROM chapters WHERE title = 'Present Moment Awareness'), 
  (SELECT id FROM courses WHERE title = 'Mindfulness Mastery'), 2, 75, 30),

('Basic Breathing', 'Foundation breathing techniques for calm...', 
  (SELECT id FROM chapters WHERE title = 'Breathing Techniques'), 
  (SELECT id FROM courses WHERE title = 'Mindfulness Mastery'), 3, 75, 25),
  
-- Energy healing lessons
('Understanding Energy', 'Everything is energy vibrating at different frequencies...', 
  (SELECT id FROM chapters WHERE title = 'Energy Basics'), 
  (SELECT id FROM courses WHERE title = 'Energy Healing Fundamentals'), 1, 100, 30),
('Feeling Energy', 'Learn to sense and feel energy in your hands...', 
  (SELECT id FROM chapters WHERE title = 'Energy Basics'), 
  (SELECT id FROM courses WHERE title = 'Energy Healing Fundamentals'), 2, 100, 25);

-- Insert video posts
INSERT INTO video_posts (title, description, youtube_url, youtube_id, thumbnail_url, duration, family_alias, constellation_alias, tags, xp_reward, difficulty, language, is_published) VALUES
('Understanding Manipulation Techniques', 'Learn to identify and understand common manipulation techniques used in everyday interactions.', 
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', 
  180, 'veil-piercers', 'puppet-masters', ARRAY['psychology', 'manipulation', 'awareness'], 50, 'beginner', 'en', true),

('Mindfulness in Daily Life', 'Discover practical mindfulness techniques that you can integrate into your daily routine.', 
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', 
  240, 'thought-catchers', 'pause-buttons', ARRAY['mindfulness', 'meditation', 'stress-relief'], 75, 'intermediate', 'en', true),

('Energy Healing Fundamentals', 'Introduction to energy healing principles and basic techniques for self-healing and balance.', 
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', 
  300, 'energy-architects', 'prana-weaver', ARRAY['energy-healing', 'chakras', 'self-healing'], 100, 'advanced', 'en', true),

('Psychological Triggers Explained', 'Deep dive into the psychology behind manipulation triggers and how they affect human behavior.', 
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', 
  420, 'veil-piercers', 'smoke-mirrors', ARRAY['psychology', 'triggers', 'behavior'], 80, 'intermediate', 'en', true),

('Breathing Techniques for Calm', 'Master essential breathing techniques that can help you maintain calm in any situation.', 
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ', 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', 
  360, 'safe-havens', 'breath-portals', ARRAY['breathing', 'calm', 'techniques'], 60, 'beginner', 'en', true);

-- Insert quizzes for lessons
INSERT INTO quizzes (title, description, lesson_id, xp_reward, passing_score, time_limit_minutes) VALUES
('Psychology Basics Quiz', 'Test your understanding of basic psychology concepts', 
  (SELECT id FROM lessons WHERE title = 'What is Psychology?'), 25, 70, 10),
('Mindfulness Understanding Quiz', 'Check your comprehension of mindfulness principles', 
  (SELECT id FROM lessons WHERE title = 'What is Mindfulness?'), 35, 70, 15),
('Energy Concepts Quiz', 'Verify your grasp of energy healing fundamentals', 
  (SELECT id FROM lessons WHERE title = 'Understanding Energy'), 50, 70, 20);

-- Insert quiz questions
INSERT INTO quiz_questions (question, options, correct_answer, explanation, points) VALUES
('What is the primary focus of psychology?', 
  '["The study of mind and behavior", "The study of physics", "The study of plants", "The study of computers"]', 
  'The study of mind and behavior', 
  'Psychology is the scientific study of mind and behavior, including mental processes and actions.', 1),

('Which of the following is a key principle of mindfulness?', 
  '["Non-judgmental awareness", "Constant thinking", "Avoiding the present", "Multitasking"]', 
  'Non-judgmental awareness', 
  'Mindfulness involves paying attention to the present moment with acceptance and without judgment.', 1),

('What is considered the fundamental building block in energy healing?', 
  '["Life force energy", "Physical matter", "Emotions", "Thoughts"]', 
  'Life force energy', 
  'Energy healing works with life force energy, also known as chi, prana, or ki in different traditions.', 1);

-- Update quizzes with question IDs
UPDATE quizzes SET questions = ARRAY(
  SELECT id FROM quiz_questions WHERE question LIKE 'What is the primary focus of psychology?'
) WHERE title = 'Psychology Basics Quiz';

UPDATE quizzes SET questions = ARRAY(
  SELECT id FROM quiz_questions WHERE question LIKE 'Which of the following is a key principle of mindfulness?'
) WHERE title = 'Mindfulness Understanding Quiz';

UPDATE quizzes SET questions = ARRAY(
  SELECT id FROM quiz_questions WHERE question LIKE 'What is considered the fundamental building block%'
) WHERE title = 'Energy Concepts Quiz';

-- Insert achievements
INSERT INTO achievements (title, description, icon, category, xp_reward, rarity, unlock_criteria) VALUES
('First Steps', 'Complete your first lesson', '🚀', 'learning', 25, 'common', '{"lessons_completed": 1}'),
('Habit Builder', 'Complete a habit for 7 days straight', '💪', 'habits', 50, 'common', '{"streak": 7}'),
('Quiz Master', 'Pass your first quiz with 100% score', '🧠', 'learning', 75, 'uncommon', '{"perfect_quiz": 1}'),
('Mindful Warrior', 'Complete 10 mindfulness lessons', '🧘', 'mindfulness', 100, 'rare', '{"mindfulness_lessons": 10}'),
('Energy Healer', 'Complete energy healing fundamentals course', '✨', 'energy', 200, 'epic', '{"energy_course": 1}'),
('Dedication Master', 'Maintain a 30-day streak', '🔥', 'habits', 300, 'legendary', '{"streak": 30}');

-- Insert challenges
INSERT INTO challenges (title, description, difficulty, xp_reward, start_date, end_date, is_active) VALUES
('7-Day Mindfulness Challenge', 'Practice mindfulness for 7 consecutive days', 'easy', 150, CURRENT_DATE, CURRENT_DATE + INTERVAL '7 days', true),
('30-Day Habit Challenge', 'Build a consistent habit for 30 days', 'medium', 500, CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days', true),
('Learning Marathon', 'Complete 5 courses in 30 days', 'hard', 1000, CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days', true),
('Energy Mastery Challenge', 'Complete all energy healing content', 'expert', 2000, CURRENT_DATE, CURRENT_DATE + INTERVAL '60 days', true);

-- Insert sample resources
INSERT INTO resources (title, description, category, resource_type, url, is_external) VALUES
('Mindfulness Guide PDF', 'Comprehensive guide to mindfulness practices', 'mindfulness', 'document', 'https://example.com/mindfulness-guide.pdf', true),
('Psychology Research Database', 'Access to latest psychology research papers', 'psychology', 'database', 'https://psycnet.apa.org', true),
('Energy Healing Toolkit', 'Collection of energy healing techniques and tools', 'energy', 'toolkit', 'https://example.com/energy-toolkit', true),
('Meditation Timer App', 'Simple meditation timer with bells', 'mindfulness', 'app', 'https://example.com/meditation-timer', true);

-- Insert toolbox items
INSERT INTO toolbox_items (title, description, content, category, author, tags, rating, downloads, is_premium) VALUES
('Daily Reflection Template', 'A structured template for daily self-reflection and growth tracking', 
  'Morning Questions:\n1. What am I grateful for today?\n2. What is my main intention?\n3. How can I serve others?\n\nEvening Questions:\n1. What went well today?\n2. What did I learn?\n3. How can I improve tomorrow?', 
  'journaling', 'Wisdom Collective', ARRAY['reflection', 'journaling', 'growth'], 4.8, 1250, false),

('Chakra Balancing Meditation', 'Guided visualization for balancing your seven chakras', 
  'Begin by sitting comfortably and taking three deep breaths...\n\nRoot Chakra (Red): Visualize a spinning red wheel at the base of your spine...\nSacral Chakra (Orange): Move your attention to just below your navel...\n[Continue through all seven chakras]', 
  'meditation', 'Energy Master Lisa', ARRAY['chakras', 'meditation', 'energy'], 4.9, 890, true),

('Stress Relief Breathing Exercise', 'Simple 4-7-8 breathing technique for instant calm', 
  '1. Exhale completely through your mouth\n2. Close your mouth and inhale through nose for 4 counts\n3. Hold your breath for 7 counts\n4. Exhale through mouth for 8 counts\n5. Repeat 3-4 times', 
  'breathing', 'Dr. Calm', ARRAY['breathing', 'stress', 'calm'], 4.7, 2100, false);

-- Create some sample posts for social wall
INSERT INTO posts (content, user_id, is_public, likes_count, comments_count) VALUES
('Just completed my first mindfulness lesson! Feeling more centered already 🧘‍♀️', 
  (SELECT id FROM profiles LIMIT 1), true, 15, 3),
('The psychology course is mind-blowing! Learning so much about cognitive biases 🧠', 
  (SELECT id FROM profiles LIMIT 1), true, 22, 7),
('30-day streak achieved! The habit tracker is really helping me stay consistent 💪', 
  (SELECT id FROM profiles LIMIT 1), true, 45, 12);

COMMIT;