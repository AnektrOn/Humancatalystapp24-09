-- Update existing posts to use the new XP reward system
-- This script maps difficulty levels to specific XP rewards

-- Create a function to calculate XP based on difficulty
CREATE OR REPLACE FUNCTION calculate_xp_from_difficulty(difficulty INTEGER)
RETURNS INTEGER AS $$
BEGIN
  CASE difficulty
    WHEN 0 THEN RETURN 50;   -- Blind
    WHEN 1 THEN RETURN 145;  -- Blurred
    WHEN 2 THEN RETURN 240;  -- Fuzzy
    WHEN 3 THEN RETURN 335;  -- Glimpses
    WHEN 4 THEN RETURN 430;  -- Focused
    WHEN 5 THEN RETURN 525;  -- Clear
    WHEN 6 THEN RETURN 620;  -- Zoomed-in
    WHEN 7 THEN RETURN 715;  -- 3D
    WHEN 8 THEN RETURN 810;  -- Eagle-eyed
    WHEN 9 THEN RETURN 905;  -- Multi-layered
    WHEN 10 THEN RETURN 1000; -- X-Ray-Clarity
    ELSE RETURN 50; -- Default to Blind
  END CASE;
END;
$$ LANGUAGE plpgsql;

-- Update all existing posts with the new XP system
UPDATE posts 
SET xp_reward = calculate_xp_from_difficulty(difficulty)
WHERE difficulty IS NOT NULL;

-- Show the results
SELECT 
  difficulty,
  COUNT(*) as post_count,
  MIN(xp_reward) as min_xp,
  MAX(xp_reward) as max_xp,
  AVG(xp_reward) as avg_xp
FROM posts 
WHERE difficulty IS NOT NULL
GROUP BY difficulty
ORDER BY difficulty;

-- Show total posts updated
SELECT 
  COUNT(*) as total_posts_updated,
  SUM(xp_reward) as total_xp_rewards
FROM posts 
WHERE difficulty IS NOT NULL;

-- Clean up the function
DROP FUNCTION calculate_xp_from_difficulty(INTEGER); 