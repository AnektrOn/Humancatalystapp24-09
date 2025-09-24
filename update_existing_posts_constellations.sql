-- Update existing posts with basic constellation data for Stellar Nexus
-- This will make posts visible in the Stellar Nexus even if they don't have specific constellation data

-- Update posts that don't have constellation data
UPDATE posts 
SET 
  constellation_family = CASE 
    WHEN constellation_family IS NULL OR constellation_family = '' THEN 'Default Family'
    ELSE constellation_family
  END,
  constellation = CASE 
    WHEN constellation IS NULL OR constellation = '' THEN 'Default Constellation'
    ELSE constellation
  END,
  difficulty = CASE 
    WHEN difficulty IS NULL THEN 5
    ELSE difficulty
  END,
  xp_reward = CASE 
    WHEN xp_reward IS NULL THEN 525  -- Default to "Clear" level XP
    ELSE xp_reward
  END,
  level = CASE 
    WHEN level IS NULL OR level = '' THEN 'Ignition'
    ELSE level
  END
WHERE 
  constellation_family IS NULL 
  OR constellation_family = '' 
  OR constellation IS NULL 
  OR constellation = '';

-- Show the results
SELECT 
  level,
  COUNT(*) as post_count,
  MIN(difficulty) as min_difficulty,
  MAX(difficulty) as max_difficulty,
  AVG(difficulty) as avg_difficulty
FROM posts 
WHERE is_published = true
GROUP BY level
ORDER BY level;

-- Show sample of updated posts
SELECT 
  title,
  level,
  difficulty,
  xp_reward,
  constellation_family,
  constellation
FROM posts 
WHERE is_published = true
ORDER BY level, difficulty
LIMIT 10; 