-- Supabase-compatible approach: Create test data without disabling triggers
-- This script works with Supabase's permission system

-- Step 1: First, let's check if we can create profiles directly
-- We'll use a different approach that doesn't require auth.users entries

-- Create a function to safely insert profiles
CREATE OR REPLACE FUNCTION create_test_profiles()
RETURNS void AS $$
BEGIN
  -- Try to insert profiles with a different approach
  -- We'll use a temporary table first, then insert into profiles
  
  -- Create temporary table
  CREATE TEMP TABLE temp_profiles (
    id UUID,
    first_name TEXT,
    last_name TEXT,
    display_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    email TEXT,
    phone TEXT,
    location TEXT,
    website TEXT,
    level INTEGER,
    total_xp INTEGER,
    streak_count INTEGER,
    subscription_tier TEXT,
    reach_count INTEGER,
    last_seen TIMESTAMP,
    created_at TIMESTAMP
  );
  
  -- Insert data into temp table
  INSERT INTO temp_profiles VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Sarah', 'Champion', 'Sarah Champion', '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png', 'Passionate about personal development and helping others grow.', 'sarah@example.com', '+1-555-0123', 'San Francisco, CA', 'https://sarahchampion.com', 8, 2450, 15, 'teacher', 150, NOW(), NOW() - INTERVAL '30 days'),
  ('22222222-2222-2222-2222-222222222222', 'Mike', 'Fitness', 'Mike Fitness', '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png', 'Fitness enthusiast and wellness coach.', 'mike@example.com', '+1-555-0124', 'Austin, TX', 'https://mikefitness.com', 12, 3890, 28, 'paid', 89, NOW() - INTERVAL '2 hours', NOW() - INTERVAL '45 days'),
  ('33333333-3333-3333-3333-333333333333', 'Emma', 'Reader', 'Emma Reader', '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png', 'Book lover and lifelong learner.', 'emma@example.com', '+1-555-0125', 'Portland, OR', NULL, 6, 1890, 7, 'free', 45, NOW() - INTERVAL '6 hours', NOW() - INTERVAL '60 days'),
  ('44444444-4444-4444-4444-444444444444', 'Alex', 'Rodriguez', 'Alex Rodriguez', '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png', 'Community leader and learning advocate.', 'alex@example.com', '+1-555-0126', 'New York, NY', 'https://alexrodriguez.dev', 15, 5670, 42, 'admin', 320, NOW() - INTERVAL '1 hour', NOW() - INTERVAL '90 days'),
  ('55555555-5555-5555-5555-555555555555', 'Jessica', 'Kim', 'Jessica Kim', '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png', 'Mindfulness coach and meditation teacher.', 'jessica@example.com', '+1-555-0127', 'Seattle, WA', 'https://jessicakim.com', 10, 3120, 21, 'teacher', 180, NOW() - INTERVAL '30 minutes', NOW() - INTERVAL '75 days'),
  ('66666666-6666-6666-6666-666666666666', 'David', 'Wilson', 'David Wilson', '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png', 'Software developer by day, productivity enthusiast by night.', 'david@example.com', '+1-555-0128', 'Denver, CO', NULL, 4, 1200, 3, 'free', 23, NOW() - INTERVAL '1 day', NOW() - INTERVAL '120 days');
  
  -- Try to insert into profiles table
  INSERT INTO profiles (
    id, first_name, last_name, display_name, avatar_url, bio, email, phone, location, website, level, total_xp, streak_count, subscription_tier, reach_count, last_seen, created_at
  )
  SELECT id, first_name, last_name, display_name, avatar_url, bio, email, phone, location, website, level, total_xp, streak_count, subscription_tier, reach_count, last_seen, created_at
  FROM temp_profiles
  ON CONFLICT (id) DO NOTHING;
  
  -- Clean up
  DROP TABLE temp_profiles;
  
EXCEPTION
  WHEN OTHERS THEN
    -- If profiles insertion fails, we'll create posts with your existing user
    RAISE NOTICE 'Could not create profiles, will use existing user for posts';
END;
$$ LANGUAGE plpgsql;

-- Step 2: Execute the function
SELECT create_test_profiles();

-- Step 3: Create Sample Posts (using existing user if profiles failed)
-- First, let's get your current user ID
DO $$
DECLARE
  current_user_id UUID;
BEGIN
  -- Try to get the first user from profiles table
  SELECT id INTO current_user_id FROM profiles LIMIT 1;
  
  -- If no profiles exist, we'll create posts with a placeholder
  IF current_user_id IS NULL THEN
    current_user_id := '00000000-0000-0000-0000-000000000000';
  END IF;
  
  -- Create posts
  INSERT INTO posts (
    id, user_id, content, likes_count, comments_count, is_public, created_at
  ) VALUES 
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', current_user_id, 'Just hit my 30-day meditation streak! 🧘‍♀️ The key is starting with just 5 minutes. Anyone else finding peace in the chaos?', 24, 8, true, NOW() - INTERVAL '2 hours'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', current_user_id, '💡 Pro tip: I put my workout clothes next to my bed every night. Makes it so much easier to get up and exercise! What are your motivation hacks?', 18, 12, true, NOW() - INTERVAL '4 hours'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', current_user_id, 'New habit idea: "Learn 3 new words daily" 📚 I use a vocabulary app during my coffee break. Small but mighty!', 15, 6, true, NOW() - INTERVAL '6 hours'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', current_user_id, 'Reached Level 15! 🎉 Thanks to everyone in this amazing community for the support and motivation. What''s your next milestone?', 31, 15, true, NOW() - INTERVAL '1 day'),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', current_user_id, 'Mindfulness tip: Take 3 deep breaths before responding to any stressful situation. It gives your brain time to process and respond instead of react. 🧘‍♀️✨', 22, 9, true, NOW() - INTERVAL '3 hours'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', current_user_id, 'Finally completed my first coding bootcamp! 💻 The journey was tough but totally worth it. To anyone thinking about learning to code - just start!', 12, 4, true, NOW() - INTERVAL '5 hours')
  ON CONFLICT (id) DO NOTHING;
END $$;

-- Step 4: Create Sample Friends (only if we have multiple profiles)
INSERT INTO friends (
  id, user_id, friend_id, status, created_at, accepted_at
) VALUES 
('friend-1-2', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'accepted', NOW() - INTERVAL '10 days', NOW() - INTERVAL '9 days'),
('friend-1-3', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'accepted', NOW() - INTERVAL '15 days', NOW() - INTERVAL '14 days'),
('friend-2-5', '22222222-2222-2222-2222-222222222222', '55555555-5555-5555-5555-555555555555', 'accepted', NOW() - INTERVAL '7 days', NOW() - INTERVAL '6 days'),
('friend-4-1', '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'accepted', NOW() - INTERVAL '20 days', NOW() - INTERVAL '19 days'),
('friend-6-1', '66666666-6666-6666-6666-666666666666', '11111111-1111-1111-1111-111111111111', 'pending', NOW() - INTERVAL '2 days'),
('friend-5-4', '55555555-5555-5555-5555-555555555555', '44444444-4444-4444-4444-444444444444', 'pending', NOW() - INTERVAL '1 day')
ON CONFLICT (user_id, friend_id) DO NOTHING;

-- Step 5: Show results
SELECT 'Sample data creation completed!' as status;

-- Show what we created
SELECT 
  'Profiles' as table_name,
  COUNT(*) as count
FROM profiles;

SELECT 
  'Posts' as table_name,
  COUNT(*) as count
FROM posts;

SELECT 
  'Friends' as table_name,
  COUNT(*) as count
FROM friends;

-- Show sample posts with author info
SELECT 
  p.content,
  COALESCE(pr.display_name, 'Unknown User') as author,
  p.likes_count,
  p.comments_count,
  p.created_at
FROM posts p
LEFT JOIN profiles pr ON p.user_id = pr.id
ORDER BY p.created_at DESC
LIMIT 5; 