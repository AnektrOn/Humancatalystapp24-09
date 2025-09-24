-- Check Database Schema
-- This script helps identify what columns exist in the profiles table

-- Check profiles table structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Check if user_progress table exists
SELECT 
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_name IN ('profiles', 'user_progress', 'user_subscriptions')
AND table_schema = 'public';

-- Check user_progress table structure if it exists
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'user_progress' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Sample data from profiles table
SELECT 
    id,
    email,
    first_name,
    last_name,
    subscription_tier,
    role,
    created_at
FROM profiles 
LIMIT 5;

-- Check if xp_total and reach_count columns exist in profiles
SELECT 
    column_name
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
AND column_name IN ('xp_total', 'reach_count');

-- Check if user_progress has xp_total
SELECT 
    column_name
FROM information_schema.columns 
WHERE table_name = 'user_progress' 
AND table_schema = 'public'
AND column_name = 'xp_total'; 