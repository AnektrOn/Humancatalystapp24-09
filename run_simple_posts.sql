-- Simple approach: Create posts using your existing user account
-- This avoids all foreign key constraint issues

-- Step 1: Get your current user ID
-- Run this first to see your user ID:
SELECT id, email, display_name FROM profiles LIMIT 5;

-- Step 2: Create sample posts using your existing user
-- Replace 'YOUR_USER_ID_HERE' with your actual user ID from step 1
-- For now, we'll use a placeholder that will be replaced

-- Create posts for both users
-- Note F0under posts
INSERT INTO posts (
  id, user_id, title, content, likes_count, comments_count, is_public, is_published, created_at
) VALUES 
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', '30-Day Meditation Streak Achieved!', 'Just hit my 30-day meditation streak! 🧘‍♀️ The key is starting with just 5 minutes. Anyone else finding peace in the chaos?', 24, 8, true, true, NOW() - INTERVAL '2 hours'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'Pro Tip: Workout Motivation Hack', '💡 Pro tip: I put my workout clothes next to my bed every night. Makes it so much easier to get up and exercise! What are your motivation hacks?', 18, 12, true, true, NOW() - INTERVAL '4 hours'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'New Habit: Learn 3 Words Daily', 'New habit idea: "Learn 3 new words daily" 📚 I use a vocabulary app during my coffee break. Small but mighty!', 15, 6, true, true, NOW() - INTERVAL '6 hours'),
('dddddddd-dddd-dddd-dddd-dddddddddddd', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'Reached Level 15! 🎉', 'Reached Level 15! 🎉 Thanks to everyone in this amazing community for the support and motivation. What''s your next milestone?', 31, 15, true, true, NOW() - INTERVAL '1 day'),
('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'Mindfulness Breathing Technique', 'Mindfulness tip: Take 3 deep breaths before responding to any stressful situation. It gives your brain time to process and respond instead of react. 🧘‍♀️✨', 22, 9, true, true, NOW() - INTERVAL '3 hours'),
('ffffffff-ffff-ffff-ffff-ffffffffffff', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'Coding Bootcamp Completed!', 'Finally completed my first coding bootcamp! 💻 The journey was tough but totally worth it. To anyone thinking about learning to code - just start!', 12, 4, true, true, NOW() - INTERVAL '5 hours')
ON CONFLICT (id) DO NOTHING;

-- EVOFX posts
INSERT INTO posts (
  id, user_id, title, content, likes_count, comments_count, is_public, is_published, created_at
) VALUES 
('77777777-7777-7777-7777-777777777777', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Trading Psychology Breakthrough', 'Just had a major breakthrough in my trading psychology! 📈 The key was learning to detach from outcomes and focus on the process. Anyone else struggle with emotional trading?', 42, 15, true, true, NOW() - INTERVAL '1 hour'),
('88888888-8888-8888-8888-888888888888', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Market Analysis: Key Levels', '📊 Key support and resistance levels for this week. Remember: price action is king! What levels are you watching?', 28, 8, true, true, NOW() - INTERVAL '3 hours'),
('99999999-9999-9999-9999-999999999999', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Risk Management Strategy', '💡 My golden rule: Never risk more than 1% of your account on any single trade. This simple rule has saved me countless times!', 35, 12, true, true, NOW() - INTERVAL '5 hours'),
('aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Trading Journal Success', '📝 Started keeping a detailed trading journal 3 months ago. The improvement in my decision-making is incredible! Consistency is everything.', 19, 6, true, true, NOW() - INTERVAL '1 day'),
('bbbbbbbb-cccc-dddd-eeee-ffffffffffff', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Technical Analysis Tip', '🔍 Pro tip: Always check multiple timeframes before entering a trade. The higher timeframe trend is your friend!', 31, 9, true, true, NOW() - INTERVAL '2 days'),
('cccccccc-dddd-eeee-ffff-ffffffffffff', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Community Support', '🤝 This trading community has been incredible! Learning from others'' experiences and sharing knowledge. What''s your biggest trading lesson?', 25, 11, true, true, NOW() - INTERVAL '3 days')
ON CONFLICT (id) DO NOTHING;

-- Step 3: Show results
SELECT 'Sample posts created successfully!' as status;

-- Step 4: Show the created posts
SELECT 
  p.title,
  p.content,
  COALESCE(pr.display_name, 'Unknown User') as author,
  p.likes_count,
  p.comments_count,
  p.created_at
FROM posts p
LEFT JOIN profiles pr ON p.user_id = pr.id
WHERE p.user_id IN ('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'b235bdc3-c161-4916-852b-a8849e1e8a86')
ORDER BY p.created_at DESC; 