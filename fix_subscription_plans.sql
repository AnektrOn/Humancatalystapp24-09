-- Fix Subscription Plans Configuration
-- This script ensures the subscription plans are properly set up

-- First, let's check what's currently in the database
SELECT 
  id,
  name,
  tier,
  price,
  features,
  access_level
FROM subscription_plans 
ORDER BY 
  CASE tier 
    WHEN 'free' THEN 1 
    WHEN 'paid' THEN 2 
    WHEN 'teacher' THEN 3 
    WHEN 'admin' THEN 4 
  END;

-- Now let's update the free plan to have the correct access level
UPDATE subscription_plans 
SET 
  features = ARRAY[
    'Access to Habits page',
    'Access to Dashboard', 
    'Basic calendar functionality'
  ],
  access_level = '{
    "canAccessHabits": true,
    "canAccessDashboard": true,
    "canAccessToolbox": false,
    "canAccessStellarNexus": false,
    "canAccessPosts": false,
    "canCreateCourses": false,
    "canCreateGroups": false,
    "canCreatePosts": false,
    "canCreateToolbox": false,
    "canAccessAdminPanel": false,
    "maxPostsPerMonth": 0,
    "maxDifficultyLevel": 0
  }'::jsonb
WHERE tier = 'free';

-- Verify the update
SELECT 
  id,
  name,
  tier,
  price,
  features,
  access_level
FROM subscription_plans 
WHERE tier = 'free';

-- Also ensure all users have the correct default tier
UPDATE profiles 
SET subscription_tier = 'free' 
WHERE subscription_tier IS NULL OR subscription_tier = '';

-- Check a few user profiles to make sure they have the correct tier
SELECT 
  id,
  email,
  subscription_tier,
  created_at
FROM profiles 
ORDER BY created_at DESC 
LIMIT 5;
