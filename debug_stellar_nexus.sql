-- Debug Stellar Nexus Posts Connection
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

-- Show sample posts for each level
SELECT 
  'Transformation' as level,
  COUNT(*) as count
FROM posts 
WHERE is_published = true AND level = 'Transformation'

UNION ALL

SELECT 
  'Insight' as level,
  COUNT(*) as count
FROM posts 
WHERE is_published = true AND level = 'Insight'

UNION ALL

SELECT 
  'Ignition' as level,
  COUNT(*) as count
FROM posts 
WHERE is_published = true AND level = 'Ignition'

UNION ALL

SELECT 
  'God Mode' as level,
  COUNT(*) as count
FROM posts 
WHERE is_published = true AND level = 'God Mode';

-- Show a few sample posts from each level
SELECT 
  '=== TRANSFORMATION POSTS ===' as info
UNION ALL
SELECT 
  title || ' (' || difficulty || '/10, ' || xp_reward || ' XP)' as post_info
FROM posts 
WHERE is_published = true AND level = 'Transformation'
LIMIT 3

UNION ALL

SELECT 
  '=== INSIGHT POSTS ===' as info
UNION ALL
SELECT 
  title || ' (' || difficulty || '/10, ' || xp_reward || ' XP)' as post_info
FROM posts 
WHERE is_published = true AND level = 'Insight'
LIMIT 3

UNION ALL

SELECT 
  '=== IGNITION POSTS ===' as info
UNION ALL
SELECT 
  title || ' (' || difficulty || '/10, ' || xp_reward || ' XP)' as post_info
FROM posts 
WHERE is_published = true AND level = 'Ignition'
LIMIT 3

UNION ALL

SELECT 
  '=== GOD MODE POSTS ===' as info
UNION ALL
SELECT 
  title || ' (' || difficulty || '/10, ' || xp_reward || ' XP)' as post_info
FROM posts 
WHERE is_published = true AND level = 'God Mode'
LIMIT 3;
