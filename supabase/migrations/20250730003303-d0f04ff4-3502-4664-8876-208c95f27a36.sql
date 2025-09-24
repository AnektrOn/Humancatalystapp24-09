-- Create sample challenges for the gamification system
INSERT INTO public.challenges (title, description, difficulty, start_date, end_date, xp_reward, is_active) VALUES
('7-Day Learning Sprint', 'Complete at least one lesson every day for 7 days', 'easy', CURRENT_DATE, CURRENT_DATE + INTERVAL '7 days', 200, true),
('Knowledge Master', 'Complete 3 courses this month', 'medium', DATE_TRUNC('month', CURRENT_DATE), DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month' - INTERVAL '1 day', 500, true),
('Habit Consistency', 'Maintain all your habits for 14 days straight', 'hard', CURRENT_DATE, CURRENT_DATE + INTERVAL '14 days', 300, true),
('Quiz Champion', 'Score 90% or higher on 10 quizzes', 'medium', CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days', 400, true),
('Social Explorer', 'Join 3 new groups and make 5 new friends', 'easy', CURRENT_DATE, CURRENT_DATE + INTERVAL '21 days', 150, true),
('Content Creator Challenge', 'Create and publish 5 posts', 'medium', CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days', 350, true);

-- Create sample courses with proper content
INSERT INTO public.courses (title, description, difficulty, instructor, duration_hours, xp_reward, is_published) VALUES
('Introduction to Personal Development', 'Learn the fundamentals of personal growth and self-improvement', 'beginner', 'Dr. Sarah Johnson', 8, 200, true),
('Advanced Productivity Techniques', 'Master time management and productivity systems', 'intermediate', 'Mark Thompson', 12, 300, true),
('Mindfulness and Meditation', 'Develop inner peace and mental clarity through mindfulness practices', 'beginner', 'Lisa Chen', 6, 150, true),
('Leadership Skills Development', 'Build essential leadership qualities and communication skills', 'advanced', 'Robert Davis', 15, 400, true),
('Emotional Intelligence Mastery', 'Understand and manage emotions for better relationships', 'intermediate', 'Dr. Maria Rodriguez', 10, 250, true);

-- Add lessons to the courses
WITH course_ids AS (
  SELECT id, title FROM courses WHERE is_published = true
)
INSERT INTO public.lessons (title, content, course_id, order_index, duration_minutes, xp_reward) 
SELECT 
  lesson_data.title,
  lesson_data.content,
  course_ids.id,
  lesson_data.order_index,
  lesson_data.duration_minutes,
  lesson_data.xp_reward
FROM course_ids
CROSS JOIN (
  VALUES 
    ('Getting Started', 'Welcome to your personal development journey. In this lesson, we''ll explore the fundamentals of growth mindset and goal setting.', 1, 30, 25),
    ('Building Self-Awareness', 'Learn to understand your strengths, weaknesses, and core values through practical exercises and reflection techniques.', 2, 45, 35),
    ('Creating Action Plans', 'Transform your goals into actionable steps with proven planning methodologies and tracking systems.', 3, 40, 30)
) AS lesson_data(title, content, order_index, duration_minutes, xp_reward)
WHERE course_ids.title = 'Introduction to Personal Development'

UNION ALL

SELECT 
  lesson_data.title,
  lesson_data.content,
  course_ids.id,
  lesson_data.order_index,
  lesson_data.duration_minutes,
  lesson_data.xp_reward
FROM course_ids
CROSS JOIN (
  VALUES 
    ('Time Management Fundamentals', 'Master the core principles of effective time management and priority setting.', 1, 35, 30),
    ('The Pomodoro Technique', 'Learn and implement the famous Pomodoro Technique for enhanced focus and productivity.', 2, 25, 25),
    ('Digital Productivity Tools', 'Discover and setup digital tools that will streamline your workflow and boost efficiency.', 3, 50, 40),
    ('Energy Management', 'Understand how to manage your energy levels throughout the day for optimal performance.', 4, 40, 35)
) AS lesson_data(title, content, order_index, duration_minutes, xp_reward)
WHERE course_ids.title = 'Advanced Productivity Techniques';

-- Create sample posts for the community
INSERT INTO public.posts (title, content, excerpt, user_id, is_published, post_type, featured, tags) 
SELECT 
  post_data.title,
  post_data.content,
  post_data.excerpt,
  (SELECT id FROM profiles WHERE email = 'humancatalystnote@gmail.com' LIMIT 1),
  true,
  'article',
  post_data.featured,
  post_data.tags
FROM (
  VALUES 
    ('Welcome to Human Catalyst', 'Welcome to our learning community! This is a place where growth-minded individuals come together to learn, share, and support each other on their personal development journey.', 'Join our vibrant learning community focused on personal growth and development.', true, ARRAY['welcome', 'community', 'introduction']),
    ('5 Essential Habits for Success', 'Success isn''t just about talent or luck—it''s about developing the right habits. Here are five essential habits that successful people practice daily: 1. Morning routine, 2. Continuous learning, 3. Goal setting, 4. Networking, 5. Reflection.', 'Discover the five daily habits that can transform your path to success.', false, ARRAY['habits', 'success', 'productivity']),
    ('The Power of Mindful Learning', 'Mindful learning involves being fully present and engaged with the material you''re studying. This approach not only improves retention but also makes the learning process more enjoyable and effective.', 'Learn how mindfulness can revolutionize your learning experience.', false, ARRAY['mindfulness', 'learning', 'education']),
    ('Building Your Personal Learning System', 'Creating a personalized learning system is crucial for continuous growth. This involves identifying your learning style, setting up regular study schedules, and creating feedback loops to track your progress.', 'Design a learning system that fits your lifestyle and accelerates your growth.', true, ARRAY['learning', 'system', 'personal-development'])
) AS post_data(title, content, excerpt, featured, tags);

-- Create sample resources
INSERT INTO public.resources (title, description, category, resource_type, url, file_url, is_external) VALUES
('Personal Development Reading List', 'A curated list of the best books for personal growth and development', 'Books', 'document', null, null, false),
('Productivity Apps Guide', 'Comprehensive guide to the best productivity applications and tools', 'Tools', 'guide', 'https://example.com/productivity-guide', null, true),
('Meditation Timer', 'A simple meditation timer with different ambient sounds', 'Wellness', 'tool', null, null, false),
('Goal Setting Template', 'A downloadable template for effective goal setting and tracking', 'Templates', 'document', null, null, false),
('Learning Journal Template', 'Track your learning progress with this comprehensive journal template', 'Templates', 'document', null, null, false);

-- Create sample toolbox items
INSERT INTO public.toolbox_items (title, description, category, author, rating, downloads, tags, is_premium) VALUES
('Daily Reflection Worksheet', 'A structured worksheet for daily self-reflection and growth tracking', 'Productivity', 'Human Catalyst Team', 4.8, 1250, ARRAY['reflection', 'daily', 'growth'], false),
('Habit Tracker Pro', 'Advanced habit tracking system with analytics and insights', 'Habits', 'Productivity Experts', 4.9, 2100, ARRAY['habits', 'tracking', 'analytics'], true),
('Goal Mapping Canvas', 'Visual tool for mapping out your goals and action steps', 'Planning', 'Strategy Consultants', 4.7, 890, ARRAY['goals', 'planning', 'visual'], false),
('Learning Path Designer', 'Create custom learning paths for any skill or subject', 'Education', 'Learning Specialists', 4.6, 1500, ARRAY['learning', 'education', 'path'], true),
('Energy Management Guide', 'Complete guide to managing your energy for peak performance', 'Wellness', 'Energy Coaches', 4.8, 950, ARRAY['energy', 'performance', 'wellness'], false);