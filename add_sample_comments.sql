-- Add sample comments to existing posts
-- Run this after the posts have been created

-- Add comments to Note F0under's posts
INSERT INTO comments (
  id, post_id, user_id, content, created_at
) VALUES 
('aaaa1111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Amazing achievement! I started with 5 minutes too and now I''m up to 20 minutes daily. Keep it up! 🧘‍♀️', NOW() - INTERVAL '1 hour'),
('bbbb2222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'This is so inspiring! I need to get back into meditation. Thanks for the motivation!', NOW() - INTERVAL '30 minutes'),
('cccc3333-cccc-cccc-cccc-cccccccccccc', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Great tip! I also put my water bottle next to my bed. Hydration first thing in the morning makes a huge difference! 💧', NOW() - INTERVAL '2 hours'),
('dddd4444-dddd-dddd-dddd-dddddddddddd', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'I love this idea! I use Duolingo for language learning during my coffee breaks. Small consistent efforts add up! 📚', NOW() - INTERVAL '45 minutes');

-- Add comments to EVOFX's posts
INSERT INTO comments (
  id, post_id, user_id, content, created_at
) VALUES 
('eeee5555-eeee-eeee-eeee-eeeeeeeeeeee', '77777777-7777-7777-7777-777777777777', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'This is exactly what I needed to hear! Emotional trading has been my biggest challenge. Thanks for sharing! 📈', NOW() - INTERVAL '30 minutes'),
('ffff6666-ffff-ffff-ffff-ffffffffffff', '77777777-7777-7777-7777-777777777777', 'b235bdc3-c161-4916-852b-a8849e1e8a86', 'Great insight! I''ve been working on this too. The process over outcome mindset is key!', NOW() - INTERVAL '15 minutes'),
('11117777-1111-1111-1111-111111111111', '88888888-8888-8888-8888-888888888888', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'What timeframes are you watching this week? I''m focusing on the 4H and daily charts.', NOW() - INTERVAL '1 hour'),
('22228888-2222-2222-2222-222222222222', '99999999-9999-9999-9999-999999999999', '30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'This is a golden rule! I learned this the hard way. Never risk more than you can afford to lose.', NOW() - INTERVAL '20 minutes');

-- Update post comment counts
UPDATE posts SET comments_count = 2 WHERE id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
UPDATE posts SET comments_count = 1 WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
UPDATE posts SET comments_count = 1 WHERE id = 'cccccccc-cccc-cccc-cccc-cccccccccccc';
UPDATE posts SET comments_count = 2 WHERE id = '77777777-7777-7777-7777-777777777777';
UPDATE posts SET comments_count = 1 WHERE id = '88888888-8888-8888-8888-888888888888';
UPDATE posts SET comments_count = 1 WHERE id = '99999999-9999-9999-9999-999999999999';

-- Show results
SELECT 'Sample comments added successfully!' as status;

-- Show comments with author info
SELECT 
  c.content,
  p.display_name as author,
  c.created_at
FROM comments c
JOIN profiles p ON c.user_id = p.id
ORDER BY c.created_at DESC; 