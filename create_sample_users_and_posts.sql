-- Create Sample Users and Posts for Testing Public Profiles
-- This script will create realistic users and posts for the community

-- First, let's create some sample users in the profiles table
-- Note: We'll use UUIDs that are valid but not conflicting with auth.users

-- Sample User 1: Sarah Champion (Teacher)
INSERT INTO profiles (
  id,
  first_name,
  last_name,
  display_name,
  avatar_url,
  bio,
  email,
  phone,
  location,
  website,
  level,
  total_xp,
  streak_count,
  subscription_tier,
  reach_count,
  last_seen,
  created_at
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Sarah',
  'Champion',
  'Sarah Champion',
  '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png',
  'Passionate about personal development and helping others grow. I believe in the power of small, consistent actions to create lasting change.',
  'sarah.champion@example.com',
  '+1-555-0123',
  'San Francisco, CA',
  'https://sarahchampion.com',
  8,
  2450,
  15,
  'teacher',
  150,
  NOW(),
  NOW() - INTERVAL '30 days'
) ON CONFLICT (id) DO NOTHING;

-- Sample User 2: Mike Fitness (Premium User)
INSERT INTO profiles (
  id,
  first_name,
  last_name,
  display_name,
  avatar_url,
  bio,
  email,
  phone,
  location,
  website,
  level,
  total_xp,
  streak_count,
  subscription_tier,
  reach_count,
  last_seen,
  created_at
) VALUES (
  '22222222-2222-2222-2222-222222222222',
  'Mike',
  'Fitness',
  'Mike Fitness',
  '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png',
  'Fitness enthusiast and wellness coach. Helping people build sustainable healthy habits through science-backed approaches.',
  'mike.fitness@example.com',
  '+1-555-0124',
  'Austin, TX',
  'https://mikefitness.com',
  12,
  3890,
  28,
  'paid',
  89,
  NOW() - INTERVAL '2 hours',
  NOW() - INTERVAL '45 days'
) ON CONFLICT (id) DO NOTHING;

-- Sample User 3: Emma Reader (Free User)
INSERT INTO profiles (
  id,
  first_name,
  last_name,
  display_name,
  avatar_url,
  bio,
  email,
  phone,
  location,
  website,
  level,
  total_xp,
  streak_count,
  subscription_tier,
  reach_count,
  last_seen,
  created_at
) VALUES (
  '33333333-3333-3333-3333-333333333333',
  'Emma',
  'Reader',
  'Emma Reader',
  '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png',
  'Book lover and lifelong learner. Always exploring new ideas and sharing knowledge with the community.',
  'emma.reader@example.com',
  '+1-555-0125',
  'Portland, OR',
  NULL,
  6,
  1890,
  7,
  'free',
  45,
  NOW() - INTERVAL '6 hours',
  NOW() - INTERVAL '60 days'
) ON CONFLICT (id) DO NOTHING;

-- Sample User 4: Alex Rodriguez (Admin)
INSERT INTO profiles (
  id,
  first_name,
  last_name,
  display_name,
  avatar_url,
  bio,
  email,
  phone,
  location,
  website,
  level,
  total_xp,
  streak_count,
  subscription_tier,
  reach_count,
  last_seen,
  created_at
) VALUES (
  '44444444-4444-4444-4444-444444444444',
  'Alex',
  'Rodriguez',
  'Alex Rodriguez',
  '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png',
  'Community leader and learning advocate. Building tools and systems to help people achieve their full potential.',
  'alex.rodriguez@example.com',
  '+1-555-0126',
  'New York, NY',
  'https://alexrodriguez.dev',
  15,
  5670,
  42,
  'admin',
  320,
  NOW() - INTERVAL '1 hour',
  NOW() - INTERVAL '90 days'
) ON CONFLICT (id) DO NOTHING;

-- Sample User 5: Jessica Kim (Teacher)
INSERT INTO profiles (
  id,
  first_name,
  last_name,
  display_name,
  avatar_url,
  bio,
  email,
  phone,
  location,
  website,
  level,
  total_xp,
  streak_count,
  subscription_tier,
  reach_count,
  last_seen,
  created_at
) VALUES (
  '55555555-5555-5555-5555-555555555555',
  'Jessica',
  'Kim',
  'Jessica Kim',
  '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png',
  'Mindfulness coach and meditation teacher. Helping people find peace and clarity in their daily lives.',
  'jessica.kim@example.com',
  '+1-555-0127',
  'Seattle, WA',
  'https://jessicakim.com',
  10,
  3120,
  21,
  'teacher',
  180,
  NOW() - INTERVAL '30 minutes',
  NOW() - INTERVAL '75 days'
) ON CONFLICT (id) DO NOTHING;

-- Sample User 6: David Wilson (Free User)
INSERT INTO profiles (
  id,
  first_name,
  last_name,
  display_name,
  avatar_url,
  bio,
  email,
  phone,
  location,
  website,
  level,
  total_xp,
  streak_count,
  subscription_tier,
  reach_count,
  last_seen,
  created_at
) VALUES (
  '66666666-6666-6666-6666-666666666666',
  'David',
  'Wilson',
  'David Wilson',
  '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png',
  'Software developer by day, productivity enthusiast by night. Always looking for ways to optimize and improve.',
  'david.wilson@example.com',
  '+1-555-0128',
  'Denver, CO',
  NULL,
  4,
  1200,
  3,
  'free',
  23,
  NOW() - INTERVAL '1 day',
  NOW() - INTERVAL '120 days'
) ON CONFLICT (id) DO NOTHING;

-- Now let's create some sample posts in the posts table
-- These will be linked to our sample users

-- Post 1: Achievement by Sarah Champion
INSERT INTO posts (
  id,
  user_id,
  content,
  image_url,
  video_url,
  likes_count,
  comments_count,
  is_public,
  created_at
) VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  '11111111-1111-1111-1111-111111111111',
  'Just hit my 30-day meditation streak! 🧘‍♀️ The key is starting with just 5 minutes. Anyone else finding peace in the chaos?',
  NULL,
  NULL,
  24,
  8,
  true,
  NOW() - INTERVAL '2 hours'
) ON CONFLICT (id) DO NOTHING;

-- Post 2: Tip by Mike Fitness
INSERT INTO posts (
  id,
  user_id,
  content,
  image_url,
  video_url,
  likes_count,
  comments_count,
  is_public,
  created_at
) VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  '22222222-2222-2222-2222-222222222222',
  '💡 Pro tip: I put my workout clothes next to my bed every night. Makes it so much easier to get up and exercise! What are your motivation hacks?',
  NULL,
  NULL,
  18,
  12,
  true,
  NOW() - INTERVAL '4 hours'
) ON CONFLICT (id) DO NOTHING;

-- Post 3: Habit suggestion by Emma Reader
INSERT INTO posts (
  id,
  user_id,
  content,
  image_url,
  video_url,
  likes_count,
  comments_count,
  is_public,
  created_at
) VALUES (
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  '33333333-3333-3333-3333-333333333333',
  'New habit idea: "Learn 3 new words daily" 📚 I use a vocabulary app during my coffee break. Small but mighty!',
  NULL,
  NULL,
  15,
  6,
  true,
  NOW() - INTERVAL '6 hours'
) ON CONFLICT (id) DO NOTHING;

-- Post 4: Achievement by Alex Rodriguez
INSERT INTO posts (
  id,
  user_id,
  content,
  image_url,
  video_url,
  likes_count,
  comments_count,
  is_public,
  created_at
) VALUES (
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  '44444444-4444-4444-4444-444444444444',
  'Reached Level 15! 🎉 Thanks to everyone in this amazing community for the support and motivation. What''s your next milestone?',
  NULL,
  NULL,
  31,
  15,
  true,
  NOW() - INTERVAL '1 day'
) ON CONFLICT (id) DO NOTHING;

-- Post 5: Tip by Jessica Kim
INSERT INTO posts (
  id,
  user_id,
  content,
  image_url,
  video_url,
  likes_count,
  comments_count,
  is_public,
  created_at
) VALUES (
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
  '55555555-5555-5555-5555-555555555555',
  'Mindfulness tip: Take 3 deep breaths before responding to any stressful situation. It gives your brain time to process and respond instead of react. 🧘‍♀️✨',
  NULL,
  NULL,
  22,
  9,
  true,
  NOW() - INTERVAL '3 hours'
) ON CONFLICT (id) DO NOTHING;

-- Post 6: Achievement by David Wilson
INSERT INTO posts (
  id,
  user_id,
  content,
  image_url,
  video_url,
  likes_count,
  comments_count,
  is_public,
  created_at
) VALUES (
  'ffffffff-ffff-ffff-ffff-ffffffffffff',
  '66666666-6666-6666-6666-666666666666',
  'Finally completed my first coding bootcamp! 💻 The journey was tough but totally worth it. To anyone thinking about learning to code - just start!',
  NULL,
  NULL,
  12,
  4,
  true,
  NOW() - INTERVAL '5 hours'
) ON CONFLICT (id) DO NOTHING;

-- Post 7: Tip by Sarah Champion
INSERT INTO posts (
  id,
  user_id,
  content,
  image_url,
  video_url,
  likes_count,
  comments_count,
  is_public,
  created_at
) VALUES (
  'gggggggg-gggg-gggg-gggg-gggggggggggg',
  '11111111-1111-1111-1111-111111111111',
  'Productivity hack: Use the "2-minute rule" - if something takes less than 2 minutes, do it now instead of putting it off. Game changer! ⚡',
  NULL,
  NULL,
  19,
  7,
  true,
  NOW() - INTERVAL '8 hours'
) ON CONFLICT (id) DO NOTHING;

-- Post 8: Habit suggestion by Mike Fitness
INSERT INTO posts (
  id,
  user_id,
  content,
  image_url,
  video_url,
  likes_count,
  comments_count,
  is_public,
  created_at
) VALUES (
  'hhhhhhhh-hhhh-hhhh-hhhh-hhhhhhhhhhhh',
  '22222222-2222-2222-2222-222222222222',
  'Habit idea: "10-minute daily mobility routine" 🏃‍♂️ I do this every morning and it''s transformed how I feel throughout the day. Anyone want to join the challenge?',
  NULL,
  NULL,
  14,
  11,
  true,
  NOW() - INTERVAL '12 hours'
) ON CONFLICT (id) DO NOTHING;

-- Create some sample friend relationships
-- Sarah and Mike are friends
INSERT INTO friends (
  id,
  user_id,
  friend_id,
  status,
  created_at,
  accepted_at
) VALUES (
  'friend-1-2',
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  'accepted',
  NOW() - INTERVAL '10 days',
  NOW() - INTERVAL '9 days'
) ON CONFLICT (user_id, friend_id) DO NOTHING;

-- Sarah and Emma are friends
INSERT INTO friends (
  id,
  user_id,
  friend_id,
  status,
  created_at,
  accepted_at
) VALUES (
  'friend-1-3',
  '11111111-1111-1111-1111-111111111111',
  '33333333-3333-3333-3333-333333333333',
  'accepted',
  NOW() - INTERVAL '15 days',
  NOW() - INTERVAL '14 days'
) ON CONFLICT (user_id, friend_id) DO NOTHING;

-- Mike and Jessica are friends
INSERT INTO friends (
  id,
  user_id,
  friend_id,
  status,
  created_at,
  accepted_at
) VALUES (
  'friend-2-5',
  '22222222-2222-2222-2222-222222222222',
  '55555555-5555-5555-5555-555555555555',
  'accepted',
  NOW() - INTERVAL '7 days',
  NOW() - INTERVAL '6 days'
) ON CONFLICT (user_id, friend_id) DO NOTHING;

-- Alex and Sarah are friends
INSERT INTO friends (
  id,
  user_id,
  friend_id,
  status,
  created_at,
  accepted_at
) VALUES (
  'friend-4-1',
  '44444444-4444-4444-4444-444444444444',
  '11111111-1111-1111-1111-111111111111',
  'accepted',
  NOW() - INTERVAL '20 days',
  NOW() - INTERVAL '19 days'
) ON CONFLICT (user_id, friend_id) DO NOTHING;

-- David has a pending friend request to Sarah
INSERT INTO friends (
  id,
  user_id,
  friend_id,
  status,
  created_at
) VALUES (
  'friend-6-1',
  '66666666-6666-6666-6666-666666666666',
  '11111111-1111-1111-1111-111111111111',
  'pending',
  NOW() - INTERVAL '2 days'
) ON CONFLICT (user_id, friend_id) DO NOTHING;

-- Jessica has a pending friend request to Alex
INSERT INTO friends (
  id,
  user_id,
  friend_id,
  status,
  created_at
) VALUES (
  'friend-5-4',
  '55555555-5555-5555-5555-555555555555',
  '44444444-4444-4444-4444-444444444444',
  'pending',
  NOW() - INTERVAL '1 day'
) ON CONFLICT (user_id, friend_id) DO NOTHING;

-- Add some sample comments to posts
INSERT INTO comments (
  id,
  user_id,
  post_id,
  content,
  created_at
) VALUES 
-- Comments on Sarah's meditation post
('comment-1-1', '22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Amazing! I''m on day 15 myself. The 5-minute rule is exactly what got me started too!', NOW() - INTERVAL '1 hour'),
('comment-1-2', '33333333-3333-3333-3333-333333333333', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'This is so inspiring! What time of day do you meditate?', NOW() - INTERVAL '30 minutes'),
('comment-1-3', '44444444-4444-4444-4444-444444444444', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Congratulations Sarah! Your consistency is truly admirable.', NOW() - INTERVAL '15 minutes'),

-- Comments on Mike's workout tip
('comment-2-1', '11111111-1111-1111-1111-111111111111', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'This is genius! I''m going to try this tonight.', NOW() - INTERVAL '3 hours'),
('comment-2-2', '55555555-5555-5555-5555-555555555555', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'I do the same thing! It really works wonders for morning motivation.', NOW() - INTERVAL '2 hours'),

-- Comments on Emma's vocabulary habit
('comment-3-1', '11111111-1111-1111-1111-111111111111', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Love this idea! Which vocabulary app do you recommend?', NOW() - INTERVAL '5 hours'),
('comment-3-2', '66666666-6666-6666-6666-666666666666', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Small habits really do add up! Great suggestion.', NOW() - INTERVAL '4 hours');

-- Add some sample likes to posts
INSERT INTO post_likes (
  id,
  user_id,
  post_id,
  created_at
) VALUES 
-- Likes on Sarah's meditation post
('like-1-1', '22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', NOW() - INTERVAL '1 hour'),
('like-1-2', '33333333-3333-3333-3333-333333333333', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', NOW() - INTERVAL '45 minutes'),
('like-1-3', '44444444-4444-4444-4444-444444444444', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', NOW() - INTERVAL '30 minutes'),
('like-1-4', '55555555-5555-5555-5555-555555555555', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', NOW() - INTERVAL '15 minutes'),

-- Likes on Mike's workout tip
('like-2-1', '11111111-1111-1111-1111-111111111111', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', NOW() - INTERVAL '3 hours'),
('like-2-2', '33333333-3333-3333-3333-333333333333', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', NOW() - INTERVAL '2 hours'),
('like-2-3', '55555555-5555-5555-5555-555555555555', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', NOW() - INTERVAL '1 hour'),

-- Likes on Emma's vocabulary habit
('like-3-1', '11111111-1111-1111-1111-111111111111', 'cccccccc-cccc-cccc-cccc-cccccccccccc', NOW() - INTERVAL '5 hours'),
('like-3-2', '22222222-2222-2222-2222-222222222222', 'cccccccc-cccc-cccc-cccc-cccccccccccc', NOW() - INTERVAL '4 hours'),
('like-3-3', '44444444-4444-4444-4444-444444444444', 'cccccccc-cccc-cccc-cccc-cccccccccccc', NOW() - INTERVAL '3 hours');

-- Update the posts table with the correct like and comment counts
UPDATE posts SET 
  likes_count = 4,
  comments_count = 3
WHERE id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

UPDATE posts SET 
  likes_count = 3,
  comments_count = 2
WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

UPDATE posts SET 
  likes_count = 3,
  comments_count = 2
WHERE id = 'cccccccc-cccc-cccc-cccc-cccccccccccc';

-- Display the results
SELECT 'Sample data created successfully!' as status;

-- Show the created users
SELECT 
  display_name,
  subscription_tier,
  level,
  total_xp,
  streak_count,
  reach_count
FROM profiles 
WHERE id IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555',
  '66666666-6666-6666-6666-666666666666'
)
ORDER BY level DESC;

-- Show the created posts
SELECT 
  p.content,
  pr.display_name as author,
  p.likes_count,
  p.comments_count,
  p.created_at
FROM posts p
JOIN profiles pr ON p.user_id = pr.id
ORDER BY p.created_at DESC; 