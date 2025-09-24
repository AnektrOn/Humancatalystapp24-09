-- Fix Profiles Table
-- Add missing columns that might be needed for the subscription system

-- Add xp_total column if it doesn't exist
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS xp_total INTEGER DEFAULT 0;

-- Add reach_count column if it doesn't exist
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS reach_count INTEGER DEFAULT 0;

-- Add subscription_status column if it doesn't exist
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'active';

-- Add is_active column if it doesn't exist
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Add last_seen column if it doesn't exist
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Update existing profiles to have default values
UPDATE profiles 
SET 
    xp_total = COALESCE(xp_total, 0),
    reach_count = COALESCE(reach_count, 0),
    subscription_status = COALESCE(subscription_status, 'active'),
    is_active = COALESCE(is_active, true),
    last_seen = COALESCE(last_seen, NOW())
WHERE 
    xp_total IS NULL 
    OR reach_count IS NULL 
    OR subscription_status IS NULL 
    OR is_active IS NULL 
    OR last_seen IS NULL;

-- Show the updated table structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Show sample data to verify
SELECT 
    id,
    email,
    first_name,
    last_name,
    subscription_tier,
    subscription_status,
    xp_total,
    reach_count,
    is_active,
    created_at
FROM profiles 
LIMIT 3; 