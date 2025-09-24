-- Populate email column in profiles table
-- Run this in Supabase SQL Editor to add email addresses to user profiles

-- First, add the email column if it doesn't exist
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS email TEXT;

-- Update profiles with email from auth.users
UPDATE public.profiles 
SET email = auth_users.email 
FROM auth.users auth_users 
WHERE profiles.id = auth_users.id;

-- Show the results
SELECT 
  id,
  first_name,
  last_name,
  email,
  created_at
FROM public.profiles 
ORDER BY created_at;

-- Verify the update worked
SELECT 
  COUNT(*) as total_profiles,
  COUNT(email) as profiles_with_email,
  COUNT(*) - COUNT(email) as profiles_without_email
FROM public.profiles; 