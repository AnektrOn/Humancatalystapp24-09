-- Check posts table structure and data
SELECT 
  id, 
  title, 
  level, 
  difficulty, 
  constellation_family, 
  constellation, 
  xp_reward, 
  is_published,
  created_at
FROM posts 
ORDER BY created_at DESC 
LIMIT 10;

-- Check level distribution
SELECT 
  level,
  COUNT(*) as post_count,
  MIN(difficulty) as min_difficulty,
  MAX(difficulty) as max_difficulty,
  AVG(xp_reward) as avg_xp
FROM posts 
WHERE is_published = true
GROUP BY level
ORDER BY level;

-- Check if any posts have NULL level
SELECT COUNT(*) as posts_with_null_level
FROM posts 
WHERE level IS NULL OR level = '';

-- Check total published posts
SELECT COUNT(*) as total_published_posts
FROM posts 
WHERE is_published = true;
