-- Add email column to profiles table for better user management
-- This allows us to display user emails in the admin panel without complex joins

ALTER TABLE public.profiles 
ADD COLUMN email TEXT;

-- Update existing profiles with email from auth.users
-- Note: This requires admin privileges and should be run manually if needed
-- UPDATE public.profiles 
-- SET email = auth.users.email 
-- FROM auth.users 
-- WHERE profiles.id = auth.users.id;

-- Add comment to document the new column
COMMENT ON COLUMN public.profiles.email IS 'User email address for display purposes in admin panel'; 