-- Check ALL posts to see what's actually in the database
SELECT 
  id,
  title,
  level,
  difficulty,
  xp_reward,
  is_published,
  created_at
FROM posts 
ORDER BY created_at DESC;

-- Check what level values actually exist
SELECT 
  level,
  COUNT(*) as count
FROM posts 
GROUP BY level
ORDER BY level;

-- Check if posts are published
SELECT 
  is_published,
  COUNT(*) as count
FROM posts 
GROUP BY is_published;

-- Check posts with NULL or empty level
SELECT 
  COUNT(*) as posts_with_null_level
FROM posts 
WHERE level IS NULL OR level = '';

-- Check posts with different level values (case sensitive)
SELECT 
  level,
  COUNT(*) as count
FROM posts 
WHERE level IS NOT NULL AND level != ''
GROUP BY level
ORDER BY level;
