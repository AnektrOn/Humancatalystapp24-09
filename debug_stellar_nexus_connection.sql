-- Debug the exact query that StellarNexusService uses
-- This replicates what the service does to find posts

-- 1. Check the exact query the service runs
SELECT 
  id,
  title,
  difficulty,
  constellation_family,
  constellation,
  xp_reward,
  youtube_id,
  level,
  is_published
FROM posts
WHERE is_published = true
ORDER BY difficulty ASC;

-- 2. Check posts by level (case sensitive)
SELECT 
  level,
  COUNT(*) as count,
  MIN(difficulty) as min_diff,
  MAX(difficulty) as max_diff
FROM posts 
WHERE is_published = true
GROUP BY level
ORDER BY level;

-- 3. Check for any posts with different level values
SELECT DISTINCT level FROM posts WHERE is_published = true;

-- 4. Check if there are any posts with NULL or empty values
SELECT 
  COUNT(*) as posts_with_null_level,
  COUNT(*) as posts_with_null_difficulty,
  COUNT(*) as posts_with_null_xp
FROM posts 
WHERE is_published = true 
  AND (level IS NULL OR level = '' OR difficulty IS NULL OR xp_reward IS NULL);

-- 5. Show a sample post from each level
SELECT 
  'SAMPLE POSTS' as info,
  level,
  title,
  difficulty,
  xp_reward
FROM posts 
WHERE is_published = true 
  AND level IN ('Ignition', 'Insight', 'Transformation', 'God Mode')
ORDER BY level, difficulty
LIMIT 8;
