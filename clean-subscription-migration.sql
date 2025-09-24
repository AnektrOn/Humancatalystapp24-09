-- Clean Subscription Migration
-- This script can be run safely multiple times without conflicts

-- Create subscription tables for Stripe integration
-- This script creates the necessary tables and functions for the 4-tier subscription system

-- Create user_subscriptions table
CREATE TABLE IF NOT EXISTS user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'inactive' CHECK (status IN ('active', 'inactive', 'cancelled', 'past_due')),
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create subscription_plans table
CREATE TABLE IF NOT EXISTS subscription_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('free', 'paid', 'teacher', 'admin')),
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'EUR',
  interval TEXT NOT NULL DEFAULT 'monthly',
  features TEXT[] DEFAULT '{}',
  access_level JSONB NOT NULL DEFAULT '{}',
  stripe_price_id TEXT,
  stripe_product_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create post_views table for tracking usage
CREATE TABLE IF NOT EXISTS post_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

-- Add subscription_tier and reach_count to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'paid', 'teacher', 'admin'));
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS reach_count INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS xp_total INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'active';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe_id ON user_subscriptions(stripe_customer_id, stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_post_views_user_id ON post_views(user_id);
CREATE INDEX IF NOT EXISTS idx_post_views_post_id ON post_views(post_id);
CREATE INDEX IF NOT EXISTS idx_profiles_subscription_tier ON profiles(subscription_tier);

-- Insert subscription plans (with conflict handling)
INSERT INTO subscription_plans (id, name, tier, price, currency, interval, features, access_level, stripe_price_id, stripe_product_id) VALUES
('free', 'Free User', 'free', 0, 'EUR', 'monthly', 
 ARRAY['Access to Habits page', 'Access to Dashboard', 'Basic calendar functionality', 'Community features'],
 '{"canAccessHabits": true, "canAccessDashboard": true, "canAccessToolbox": false, "canAccessStellarNexus": false, "canAccessPosts": false, "canCreateCourses": false, "canCreateGroups": false, "canCreatePosts": false, "canCreateToolbox": false, "canAccessAdminPanel": false, "maxPostsPerMonth": 0, "maxDifficultyLevel": 0}',
 NULL, NULL),

('paid-monthly', 'Paid User Monthly', 'paid', 55, 'EUR', 'monthly',
 ARRAY['Full access to all content', 'Access to Stellar Nexus', 'Unlimited posts viewing', 'Advanced features', 'Priority support', 'Exclusive content'],
 '{"canAccessHabits": true, "canAccessDashboard": true, "canAccessToolbox": true, "canAccessStellarNexus": true, "canAccessPosts": true, "canCreateCourses": false, "canCreateGroups": false, "canCreatePosts": false, "canCreateToolbox": false, "canAccessAdminPanel": false, "maxPostsPerMonth": -1, "maxDifficultyLevel": 10}',
 'price_paid_monthly', 'prod_paid_user'),

('teacher-monthly', 'Teacher/Ambassador Monthly', 'teacher', 150, 'EUR', 'monthly',
 ARRAY['Everything from Paid User', 'Create courses', 'Create groups', 'Create posts', 'Create toolbox', 'Teacher dashboard', 'Student management', 'Analytics and insights'],
 '{"canAccessHabits": true, "canAccessDashboard": true, "canAccessToolbox": true, "canAccessStellarNexus": true, "canAccessPosts": true, "canCreateCourses": true, "canCreateGroups": true, "canCreatePosts": true, "canCreateToolbox": true, "canAccessAdminPanel": false, "maxPostsPerMonth": -1, "maxDifficultyLevel": 10}',
 'price_teacher_monthly', 'prod_teacher'),

('admin', 'Admin', 'admin', 0, 'EUR', 'monthly',
 ARRAY['Complete system access', 'User management', 'System administration', 'Analytics and reporting', 'Content moderation', 'Backend access'],
 '{"canAccessHabits": true, "canAccessDashboard": true, "canAccessToolbox": true, "canAccessStellarNexus": true, "canAccessPosts": true, "canCreateCourses": true, "canCreateGroups": true, "canCreatePosts": true, "canCreateToolbox": true, "canAccessAdminPanel": true, "maxPostsPerMonth": -1, "maxDifficultyLevel": 10}',
 NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  tier = EXCLUDED.tier,
  price = EXCLUDED.price,
  currency = EXCLUDED.currency,
  interval = EXCLUDED.interval,
  features = EXCLUDED.features,
  access_level = EXCLUDED.access_level,
  stripe_price_id = EXCLUDED.stripe_price_id,
  stripe_product_id = EXCLUDED.stripe_product_id,
  updated_at = NOW();

-- Create function to update user tier from subscription
CREATE OR REPLACE FUNCTION update_user_tier_from_subscription()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the user's subscription tier in profiles table
  UPDATE profiles 
  SET subscription_tier = (
    CASE 
      WHEN NEW.plan_id = 'free' THEN 'free'
      WHEN NEW.plan_id = 'paid-monthly' THEN 'paid'
      WHEN NEW.plan_id = 'teacher-monthly' THEN 'teacher'
      WHEN NEW.plan_id = 'admin' THEN 'admin'
      ELSE 'free'
    END
  )
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically update user tier
DROP TRIGGER IF EXISTS trigger_update_user_tier ON user_subscriptions;
CREATE TRIGGER trigger_update_user_tier
  AFTER INSERT OR UPDATE ON user_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_user_tier_from_subscription();

-- Create function to check if user can access content
CREATE OR REPLACE FUNCTION can_user_access_content(
  user_uuid UUID,
  content_type TEXT,
  difficulty_level INTEGER DEFAULT NULL,
  posts_used_this_month INTEGER DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  user_tier TEXT;
  plan_record RECORD;
  access_level JSONB;
BEGIN
  -- Get user's current tier
  SELECT subscription_tier INTO user_tier FROM profiles WHERE id = user_uuid;
  
  -- If no tier found, default to free
  IF user_tier IS NULL THEN
    user_tier := 'free';
  END IF;
  
  -- Get the plan details
  SELECT * INTO plan_record FROM subscription_plans WHERE tier = user_tier LIMIT 1;
  
  -- If no plan found, deny access
  IF plan_record IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Get access level from plan
  access_level := plan_record.access_level;
  
  -- Check specific content type access
  CASE content_type
    WHEN 'habits' THEN
      RETURN (access_level->>'canAccessHabits')::BOOLEAN;
    WHEN 'dashboard' THEN
      RETURN (access_level->>'canAccessDashboard')::BOOLEAN;
    WHEN 'toolbox' THEN
      RETURN (access_level->>'canAccessToolbox')::BOOLEAN;
    WHEN 'stellarNexus' THEN
      RETURN (access_level->>'canAccessStellarNexus')::BOOLEAN;
    WHEN 'posts' THEN
      -- Check if user can access posts
      IF NOT (access_level->>'canAccessPosts')::BOOLEAN THEN
        RETURN FALSE;
      END IF;
      
      -- Check posts per month limit
      IF posts_used_this_month IS NOT NULL AND (access_level->>'maxPostsPerMonth')::INTEGER != -1 THEN
        IF posts_used_this_month >= (access_level->>'maxPostsPerMonth')::INTEGER THEN
          RETURN FALSE;
        END IF;
      END IF;
      
      -- Check difficulty level limit
      IF difficulty_level IS NOT NULL AND (access_level->>'maxDifficultyLevel')::INTEGER != -1 THEN
        IF difficulty_level > (access_level->>'maxDifficultyLevel')::INTEGER THEN
          RETURN FALSE;
        END IF;
      END IF;
      
      RETURN TRUE;
    WHEN 'createCourses' THEN
      RETURN (access_level->>'canCreateCourses')::BOOLEAN;
    WHEN 'createGroups' THEN
      RETURN (access_level->>'canCreateGroups')::BOOLEAN;
    WHEN 'createPosts' THEN
      RETURN (access_level->>'canCreatePosts')::BOOLEAN;
    WHEN 'createToolbox' THEN
      RETURN (access_level->>'canCreateToolbox')::BOOLEAN;
    WHEN 'adminPanel' THEN
      RETURN (access_level->>'canAccessAdminPanel')::BOOLEAN;
    ELSE
      RETURN FALSE;
  END CASE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user can upgrade to teacher
CREATE OR REPLACE FUNCTION can_upgrade_to_teacher(user_uuid UUID)
RETURNS BOOLEAN AS $$
DECLARE
  user_xp INTEGER;
  user_reach INTEGER;
  XP_THRESHOLD INTEGER := 10000;
  REACH_THRESHOLD INTEGER := 1000;
BEGIN
  SELECT xp_total, reach_count INTO user_xp, user_reach FROM profiles WHERE id = user_uuid;
  RETURN COALESCE(user_xp, 0) >= XP_THRESHOLD OR COALESCE(user_reach, 0) >= REACH_THRESHOLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable RLS on new tables
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_views ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can view their own subscriptions" ON user_subscriptions;
DROP POLICY IF EXISTS "Users can insert their own subscriptions" ON user_subscriptions;
DROP POLICY IF EXISTS "Users can update their own subscriptions" ON user_subscriptions;
DROP POLICY IF EXISTS "Authenticated users can view subscription plans" ON subscription_plans;
DROP POLICY IF EXISTS "Users can view their own post views" ON post_views;
DROP POLICY IF EXISTS "Users can insert their own post views" ON post_views;

-- Create RLS policies for user_subscriptions
CREATE POLICY "Users can view their own subscriptions" ON user_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subscriptions" ON user_subscriptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscriptions" ON user_subscriptions
  FOR UPDATE USING (auth.uid() = user_id);

-- Create RLS policies for subscription_plans (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view subscription plans" ON subscription_plans
  FOR SELECT USING (auth.role() = 'authenticated');

-- Create RLS policies for post_views
CREATE POLICY "Users can view their own post views" ON post_views
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own post views" ON post_views
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON user_subscriptions TO authenticated;
GRANT ALL ON subscription_plans TO authenticated;
GRANT ALL ON post_views TO authenticated;
GRANT EXECUTE ON FUNCTION can_user_access_content(UUID, TEXT, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION can_upgrade_to_teacher(UUID) TO authenticated;

-- Update existing profiles to have subscription_tier if not set
UPDATE profiles SET subscription_tier = 'free' WHERE subscription_tier IS NULL;

-- Show migration completion status
SELECT 
  'Subscription Migration Complete' as status,
  COUNT(*) as total_profiles,
  COUNT(CASE WHEN subscription_tier = 'free' THEN 1 END) as free_users,
  COUNT(CASE WHEN subscription_tier = 'paid' THEN 1 END) as paid_users,
  COUNT(CASE WHEN subscription_tier = 'teacher' THEN 1 END) as teacher_users,
  COUNT(CASE WHEN subscription_tier = 'admin' THEN 1 END) as admin_users
FROM profiles; 