-- Simple Debug Stellar Nexus Posts Connection
-- This script checks if posts are properly linked to Stellar Nexus

-- Check total posts
SELECT COUNT(*) as total_posts FROM posts;

-- Check published posts
SELECT COUNT(*) as published_posts FROM posts WHERE is_published = true;

-- Check posts by level (core)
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

-- Check posts with missing data
SELECT 
  COUNT(*) as posts_with_missing_data
FROM posts 
WHERE is_published = true 
  AND (level IS NULL OR level = '' OR difficulty IS NULL OR xp_reward IS NULL);

-- Show Transformation posts
SELECT 
  'TRANSFORMATION POSTS' as section,
  title,
  difficulty,
  xp_reward,
  constellation_family,
  constellation
FROM posts 
WHERE is_published = true AND level = 'Transformation'
ORDER BY difficulty
LIMIT 5;

-- Show Insight posts
SELECT 
  'INSIGHT POSTS' as section,
  title,
  difficulty,
  xp_reward,
  constellation_family,
  constellation
FROM posts 
WHERE is_published = true AND level = 'Insight'
ORDER BY difficulty
LIMIT 5;

-- Show Ignition posts
SELECT 
  'IGNITION POSTS' as section,
  title,
  difficulty,
  xp_reward,
  constellation_family,
  constellation
FROM posts 
WHERE is_published = true AND level = 'Ignition'
ORDER BY difficulty
LIMIT 5;

-- Show God Mode posts
SELECT 
  'GOD MODE POSTS' as section,
  title,
  difficulty,
  xp_reward,
  constellation_family,
  constellation
FROM posts 
WHERE is_published = true AND level = 'God Mode'
ORDER BY difficulty
LIMIT 5;
