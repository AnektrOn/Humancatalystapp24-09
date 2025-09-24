-- Insert sample toolbox data for testing
-- This will populate the toolbox_items table with some example data

INSERT INTO public.toolbox_items (
  title,
  description,
  category,
  content,
  video_url,
  download_url,
  author,
  tags,
  is_premium,
  rating,
  downloads
) VALUES 
(
  'Morning Meditation',
  'Start your day with a 10-minute guided meditation to center yourself and set positive intentions.',
  'Wellness',
  'Find a quiet space, sit comfortably, close your eyes, and focus on your breathing. Let thoughts pass without judgment.',
  'https://youtube.com/watch?v=example1',
  NULL,
  'System Admin',
  ARRAY['Meditation', 'Mindfulness', 'Wellness', 'Morning Routine'],
  false,
  4.5,
  150
),
(
  'Gratitude Journaling',
  'Write down three things you are grateful for each day to improve mental well-being and perspective.',
  'Personal Development',
  'Take 5 minutes each evening to reflect on your day and write down three specific things you are grateful for.',
  NULL,
  'https://example.com/gratitude-template.pdf',
  'System Admin',
  ARRAY['Gratitude', 'Journaling', 'Mental Health', 'Reflection'],
  false,
  4.8,
  200
),
(
  'Daily Exercise',
  'Engage in 30 minutes of physical activity to boost energy, mood, and overall health.',
  'Fitness',
  'Choose any form of exercise you enjoy: walking, running, yoga, strength training, or dancing. The key is consistency.',
  'https://youtube.com/watch?v=example2',
  NULL,
  'System Admin',
  ARRAY['Exercise', 'Fitness', 'Health', 'Physical Activity'],
  false,
  4.7,
  300
),
(
  'Learning New Skill',
  'Dedicate 20 minutes daily to learning something new to expand your knowledge and capabilities.',
  'Education',
  'Use online courses, tutorials, books, or practice sessions to develop a new skill or deepen existing knowledge.',
  NULL,
  NULL,
  'System Admin',
  ARRAY['Learning', 'Education', 'Skill Development', 'Growth'],
  false,
  4.6,
  180
),
(
  'Digital Detox',
  'Take a break from screens and digital devices to reduce stress and improve focus.',
  'Wellness',
  'Set aside 1 hour each day without phones, computers, or TV. Use this time for reading, nature walks, or face-to-face conversations.',
  NULL,
  NULL,
  'System Admin',
  ARRAY['Digital Wellness', 'Mindfulness', 'Stress Reduction', 'Focus'],
  false,
  4.4,
  120
);

-- Verify the data was inserted
SELECT 
  id,
  title,
  category,
  author,
  tags,
  created_at
FROM public.toolbox_items
ORDER BY created_at DESC;
