-- Simple approach: Create sample posts using your existing user
-- This avoids the auth.users foreign key constraint issue

-- First, let's get your current user ID
-- Replace 'YOUR_EMAIL@example.com' with your actual email
-- Run this first to get your user ID:
-- SELECT id FROM auth.users WHERE email = 'YOUR_EMAIL@example.com';

-- For now, let's create posts with a placeholder user ID
-- You can replace this with your actual user ID later

-- Create a temporary profile for testing (using a UUID that doesn't conflict)
INSERT INTO profiles (
  id, first_name, last_name, display_name, avatar_url, bio, email, phone, location, website, level, total_xp, streak_count, subscription_tier, reach_count, last_seen, created_at
) VALUES 
('99999999-9999-9999-9999-999999999999', 'Test', 'User', 'Test User', '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png', 'Test user for development.', 'test@example.com', '+1-555-0000', 'Test City', NULL, 5, 1500, 10, 'free', 50, NOW(), NOW() - INTERVAL '30 days')
ON CONFLICT (id) DO NOTHING;

-- Create Sample Posts using the test user
INSERT INTO posts (
  id, user_id, content, likes_count, comments_count, is_public, created_at
) VALUES 
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '99999999-9999-9999-9999-999999999999', 'Just hit my 30-day meditation streak! 🧘‍♀️ The key is starting with just 5 minutes. Anyone else finding peace in the chaos?', 24, 8, true, NOW() - INTERVAL '2 hours'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '99999999-9999-9999-9999-999999999999', '💡 Pro tip: I put my workout clothes next to my bed every night. Makes it so much easier to get up and exercise! What are your motivation hacks?', 18, 12, true, NOW() - INTERVAL '4 hours'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '99999999-9999-9999-9999-999999999999', 'New habit idea: "Learn 3 new words daily" 📚 I use a vocabulary app during my coffee break. Small but mighty!', 15, 6, true, NOW() - INTERVAL '6 hours'),
('dddddddd-dddd-dddd-dddd-dddddddddddd', '99999999-9999-9999-9999-999999999999', 'Reached Level 15! 🎉 Thanks to everyone in this amazing community for the support and motivation. What''s your next milestone?', 31, 15, true, NOW() - INTERVAL '1 day'),
('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '99999999-9999-9999-9999-999999999999', 'Mindfulness tip: Take 3 deep breaths before responding to any stressful situation. It gives your brain time to process and respond instead of react. 🧘‍♀️✨', 22, 9, true, NOW() - INTERVAL '3 hours'),
('ffffffff-ffff-ffff-ffff-ffffffffffff', '99999999-9999-9999-9999-999999999999', 'Finally completed my first coding bootcamp! 💻 The journey was tough but totally worth it. To anyone thinking about learning to code - just start!', 12, 4, true, NOW() - INTERVAL '5 hours')
ON CONFLICT (id) DO NOTHING;

-- Show results
SELECT 'Sample posts created successfully!' as status;

-- Show the created posts
SELECT 
  p.content,
  pr.display_name as author,
  p.likes_count,
  p.comments_count,
  p.created_at
FROM posts p
JOIN profiles pr ON p.user_id = pr.id
WHERE p.user_id = '99999999-9999-9999-9999-999999999999'
ORDER BY p.created_at DESC; 