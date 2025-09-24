-- Add email column to profiles table and populate it
-- This migration adds email to profiles for better user display

-- Add email column to profiles
ALTER TABLE public.profiles 
ADD COLUMN email TEXT;

-- Update existing profiles with email from auth.users
-- Note: This requires admin privileges and should be run manually
-- The following query can be run in SQL Editor to populate emails:

/*
UPDATE public.profiles 
SET email = auth_users.email 
FROM auth.users auth_users 
WHERE profiles.id = auth_users.id;
*/

-- Add comment
COMMENT ON COLUMN public.profiles.email IS 'User email address for display purposes';

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email); 