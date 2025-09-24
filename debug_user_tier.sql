-- Debug User Tier and Subscription Data
-- This script helps debug why free users might not be getting the correct tier

-- 1. Check current user's profile data
SELECT 
  id,
  email,
  display_name,
  subscription_tier,
  subscription_status,
  created_at
FROM profiles 
WHERE email = 'test@example.com'  -- Replace with actual test user email
ORDER BY created_at DESC
LIMIT 5;

-- 2. Check user roles
SELECT 
  ur.user_id,
  ur.role,
  p.email,
  p.subscription_tier
FROM user_roles ur
JOIN profiles p ON ur.user_id = p.id
WHERE p.email = 'test@example.com'  -- Replace with actual test user email
ORDER BY ur.created_at DESC;

-- 3. Check if user has any subscriptions
SELECT 
  us.id,
  us.user_id,
  us.plan_id,
  us.status,
  us.current_period_start,
  us.current_period_end,
  p.email
FROM user_subscriptions us
JOIN profiles p ON us.user_id = p.id
WHERE p.email = 'test@example.com'  -- Replace with actual test user email
ORDER BY us.created_at DESC;

-- 4. Check subscription plans configuration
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

-- 5. Check if the signup trigger is working properly
SELECT 
  routine_name,
  routine_type
FROM information_schema.routines 
WHERE routine_name = 'handle_new_user' 
  AND routine_schema = 'public';

-- 6. Check if the trigger exists
SELECT 
  trigger_name,
  event_manipulation,
  action_statement
FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created' 
  AND event_object_table = 'users';

-- 7. Test the subscription service logic manually
-- This simulates what the getUserTier function does
WITH user_data AS (
  SELECT 
    p.id as user_id,
    p.email,
    p.subscription_tier as profile_tier,
    ur.role as user_role
  FROM profiles p
  LEFT JOIN user_roles ur ON p.id = ur.user_id AND ur.role = 'admin'
  WHERE p.email = 'test@example.com'  -- Replace with actual test user email
)
SELECT 
  user_id,
  email,
  profile_tier,
  user_role,
  CASE 
    WHEN user_role = 'admin' OR profile_tier = 'admin' OR email = 'humancatalystnote@gmail.com' THEN 'admin'
    WHEN profile_tier IS NOT NULL THEN profile_tier
    ELSE 'free'
  END as calculated_tier
FROM user_data;
