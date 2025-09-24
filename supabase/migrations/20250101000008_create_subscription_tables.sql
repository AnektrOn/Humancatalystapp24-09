-- Create subscription tables for Stripe integration

-- User subscriptions table
CREATE TABLE IF NOT EXISTS user_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'inactive', 'cancelled', 'expired')),
  current_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
  current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure one active subscription per user
  UNIQUE(user_id, status) WHERE status = 'active'
);

-- User post views tracking for usage limits
CREATE TABLE IF NOT EXISTS user_post_views (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Prevent duplicate views in the same day
  UNIQUE(user_id, post_id, DATE(viewed_at))
);

-- Subscription plans table (for reference)
CREATE TABLE IF NOT EXISTS subscription_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('free', 'paid', 'teacher', 'admin')),
  price DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  interval TEXT NOT NULL CHECK (interval IN ('monthly', 'yearly')),
  features JSONB NOT NULL DEFAULT '[]',
  access_level JSONB NOT NULL DEFAULT '{}',
  stripe_price_id TEXT,
  stripe_product_id TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default subscription plans
INSERT INTO subscription_plans (id, name, tier, price, currency, interval, features, access_level, stripe_price_id, stripe_product_id) VALUES
  ('free', 'Free User', 'free', 0.00, 'EUR', 'monthly', 
   '["Access to Habits page", "Access to Dashboard", "Basic calendar functionality", "Community features"]',
   '{"canAccessHabits": true, "canAccessDashboard": true, "canAccessToolbox": false, "canAccessStellarNexus": false, "canAccessPosts": false, "canCreateCourses": false, "canCreateGroups": false, "canCreatePosts": false, "canCreateToolbox": false, "canAccessAdminPanel": false, "maxPostsPerMonth": 0, "maxDifficultyLevel": 0}',
   NULL, NULL),
   
  ('paid-monthly', 'Paid User Monthly', 'paid', 55.00, 'EUR', 'monthly',
   '["Full access to all content", "Access to Stellar Nexus", "Unlimited posts viewing", "Advanced features", "Priority support", "Exclusive content"]',
   '{"canAccessHabits": true, "canAccessDashboard": true, "canAccessToolbox": true, "canAccessStellarNexus": true, "canAccessPosts": true, "canCreateCourses": false, "canCreateGroups": false, "canCreatePosts": false, "canCreateToolbox": false, "canAccessAdminPanel": false, "maxPostsPerMonth": -1, "maxDifficultyLevel": 10}',
   'price_paid_monthly', 'prod_paid_user'),
   
  ('teacher-monthly', 'Teacher/Ambassador Monthly', 'teacher', 150.00, 'EUR', 'monthly',
   '["Everything from Paid User", "Create courses", "Create groups", "Create posts", "Create toolbox", "Teacher dashboard", "Student management", "Analytics and insights"]',
   '{"canAccessHabits": true, "canAccessDashboard": true, "canAccessToolbox": true, "canAccessStellarNexus": true, "canAccessPosts": true, "canCreateCourses": true, "canCreateGroups": true, "canCreatePosts": true, "canCreateToolbox": true, "canAccessAdminPanel": false, "maxPostsPerMonth": -1, "maxDifficultyLevel": 10}',
   'price_teacher_monthly', 'prod_teacher'),
   
  ('admin', 'Admin', 'admin', 0.00, 'EUR', 'monthly',
   '["Complete system access", "User management", "System administration", "Analytics and reporting", "Content moderation", "Backend access"]',
   '{"canAccessHabits": true, "canAccessDashboard": true, "canAccessToolbox": true, "canAccessStellarNexus": true, "canAccessPosts": true, "canCreateCourses": true, "canCreateGroups": true, "canCreatePosts": true, "canCreateToolbox": true, "canAccessAdminPanel": true, "maxPostsPerMonth": -1, "maxDifficultyLevel": 10}',
   NULL, NULL)
ON CONFLICT (id) DO NOTHING;

-- Add subscription-related columns to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'paid', 'teacher', 'admin'));
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'inactive' CHECK (subscription_status IN ('active', 'inactive', 'cancelled', 'pending', 'expired'));
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS reach_count INTEGER DEFAULT 0;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status ON user_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe_id ON user_subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_user_post_views_user_id ON user_post_views(user_id);
CREATE INDEX IF NOT EXISTS idx_user_post_views_viewed_at ON user_post_views(viewed_at);
CREATE INDEX IF NOT EXISTS idx_profiles_subscription_tier ON profiles(subscription_tier);

-- Create RLS policies
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_post_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

-- User subscriptions policies
CREATE POLICY "Users can view their own subscriptions" ON user_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subscriptions" ON user_subscriptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscriptions" ON user_subscriptions
  FOR UPDATE USING (auth.uid() = user_id);

-- Admin can view all subscriptions
CREATE POLICY "Admins can view all subscriptions" ON user_subscriptions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.subscription_tier = 'admin'
    )
  );

-- User post views policies
CREATE POLICY "Users can view their own post views" ON user_post_views
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own post views" ON user_post_views
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Subscription plans policies (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view subscription plans" ON subscription_plans
  FOR SELECT USING (auth.role() = 'authenticated');

-- Create function to update user tier based on subscription
CREATE OR REPLACE FUNCTION update_user_tier_from_subscription()
RETURNS TRIGGER AS $$
BEGIN
  -- Update user's subscription tier in profiles table
  UPDATE profiles 
  SET 
    subscription_tier = CASE 
      WHEN NEW.status = 'active' THEN 
        CASE 
          WHEN NEW.plan_id LIKE '%teacher%' THEN 'teacher'
          WHEN NEW.plan_id LIKE '%paid%' THEN 'paid'
          ELSE 'free'
        END
      ELSE 'free'
    END,
    subscription_status = NEW.status,
    subscription_expires_at = NEW.current_period_end,
    updated_at = NOW()
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update user tier
CREATE TRIGGER trigger_update_user_tier
  AFTER INSERT OR UPDATE ON user_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_user_tier_from_subscription();

-- Create function to get user's current subscription tier
CREATE OR REPLACE FUNCTION get_user_subscription_tier(user_uuid UUID)
RETURNS TEXT AS $$
DECLARE
  user_tier TEXT;
BEGIN
  SELECT subscription_tier INTO user_tier
  FROM profiles
  WHERE id = user_uuid;
  
  RETURN COALESCE(user_tier, 'free');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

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
  -- Get user's subscription tier
  SELECT subscription_tier INTO user_tier
  FROM profiles
  WHERE id = user_uuid;
  
  user_tier := COALESCE(user_tier, 'free');
  
  -- Get plan details
  SELECT access_level INTO plan_record
  FROM subscription_plans
  WHERE tier = user_tier AND is_active = TRUE
  LIMIT 1;
  
  access_level := plan_record.access_level;
  
  -- Check access based on content type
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
      -- Check posts limit
      IF (access_level->>'maxPostsPerMonth')::INTEGER = -1 THEN
        RETURN TRUE; -- Unlimited
      END IF;
      
      IF posts_used_this_month IS NOT NULL AND posts_used_this_month >= (access_level->>'maxPostsPerMonth')::INTEGER THEN
        RETURN FALSE;
      END IF;
      
      -- Check difficulty level
      IF difficulty_level IS NOT NULL AND difficulty_level > (access_level->>'maxDifficultyLevel')::INTEGER THEN
        RETURN FALSE;
      END IF;
      
      RETURN (access_level->>'canAccessPosts')::BOOLEAN;
      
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

-- Create function to check teacher upgrade eligibility
CREATE OR REPLACE FUNCTION can_upgrade_to_teacher(user_uuid UUID)
RETURNS BOOLEAN AS $$
DECLARE
  user_xp INTEGER;
  user_reach INTEGER;
  XP_THRESHOLD INTEGER := 10000;
  REACH_THRESHOLD INTEGER := 1000;
BEGIN
  SELECT xp_total, reach_count INTO user_xp, user_reach
  FROM profiles
  WHERE id = user_uuid;
  
  user_xp := COALESCE(user_xp, 0);
  user_reach := COALESCE(user_reach, 0);
  
  RETURN user_xp >= XP_THRESHOLD OR user_reach >= REACH_THRESHOLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER; 