-- Create test roles for existing users
-- Run this in Supabase SQL Editor after the main database update script

-- First, let's see what users we have
SELECT p.id, p.first_name, p.last_name, ur.role 
FROM public.profiles p 
LEFT JOIN public.user_roles ur ON p.id = ur.user_id 
ORDER BY p.created_at;

-- Assign teacher role to the first user (if not already admin)
INSERT INTO public.user_roles (user_id, role)
SELECT p.id, 'teacher'::app_role
FROM public.profiles p
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_roles ur 
  WHERE ur.user_id = p.id AND ur.role = 'teacher'
)
LIMIT 1;

-- Assign ambassador role to the second user (if not already admin or teacher)
INSERT INTO public.user_roles (user_id, role)
SELECT p.id, 'ambassador'::app_role
FROM public.profiles p
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_roles ur 
  WHERE ur.user_id = p.id AND ur.role = 'ambassador'
)
AND NOT EXISTS (
  SELECT 1 FROM public.user_roles ur 
  WHERE ur.user_id = p.id AND ur.role = 'admin'
)
LIMIT 1;

-- Assign paid_user role to the third user (if not already admin, teacher, or ambassador)
INSERT INTO public.user_roles (user_id, role)
SELECT p.id, 'paid_user'::app_role
FROM public.profiles p
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_roles ur 
  WHERE ur.user_id = p.id AND ur.role = 'paid_user'
)
AND NOT EXISTS (
  SELECT 1 FROM public.user_roles ur 
  WHERE ur.user_id = p.id AND ur.role = 'admin'
)
AND NOT EXISTS (
  SELECT 1 FROM public.user_roles ur 
  WHERE ur.user_id = p.id AND ur.role = 'teacher'
)
LIMIT 1;

-- Show the updated user roles
SELECT 
  p.id, 
  p.first_name, 
  p.last_name,
  array_agg(ur.role) as roles
FROM public.profiles p 
LEFT JOIN public.user_roles ur ON p.id = ur.user_id 
GROUP BY p.id, p.first_name, p.last_name
ORDER BY p.created_at; 