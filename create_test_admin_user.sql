-- Create a test admin user for testing the toolbox + button
-- This script will help you test the admin functionality

-- First, check if you have any users in the auth.users table
SELECT id, email, created_at FROM auth.users LIMIT 5;

-- Check current user roles
SELECT 
  ur.user_id,
  ur.role,
  p.email,
  p.full_name
FROM public.user_roles ur
LEFT JOIN auth.users p ON ur.user_id = p.id
ORDER BY ur.created_at DESC;

-- If you want to make your current user an admin, replace 'YOUR_USER_ID' with your actual user ID
-- You can get your user ID from the first query above
-- UPDATE public.user_roles SET role = 'admin' WHERE user_id = 'YOUR_USER_ID';

-- Or insert a new admin role for your user (replace with your actual user ID)
-- INSERT INTO public.user_roles (user_id, role) 
-- VALUES ('YOUR_USER_ID', 'admin')
-- ON CONFLICT (user_id, role) DO NOTHING;

-- To make a user a teacher instead:
-- INSERT INTO public.user_roles (user_id, role) 
-- VALUES ('YOUR_USER_ID', 'teacher')
-- ON CONFLICT (user_id, role) DO NOTHING;

-- Verify the role was set
SELECT 
  ur.user_id,
  ur.role,
  p.email
FROM public.user_roles ur
LEFT JOIN auth.users p ON ur.user_id = p.id
WHERE ur.role IN ('admin', 'teacher');
