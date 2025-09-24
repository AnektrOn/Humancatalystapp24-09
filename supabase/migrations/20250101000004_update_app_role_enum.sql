-- Update app_role enum to include all new roles
-- This migration adds the new role types to the existing app_role enum

-- First, create a new enum with all the roles we need
CREATE TYPE public.app_role_new AS ENUM ('admin', 'teacher', 'ambassador', 'paid_user', 'free_user');

-- Update the user_roles table to use the new enum
ALTER TABLE public.user_roles 
  ALTER COLUMN role TYPE public.app_role_new 
  USING role::text::public.app_role_new;

-- Drop the old enum
DROP TYPE public.app_role;

-- Rename the new enum to the original name
ALTER TYPE public.app_role_new RENAME TO app_role;

-- Update the function that checks roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Update the function that gets user role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  ORDER BY 
    CASE role
      WHEN 'admin' THEN 1
      WHEN 'teacher' THEN 2
      WHEN 'ambassador' THEN 3
      WHEN 'paid_user' THEN 4
      WHEN 'free_user' THEN 5
    END
  LIMIT 1
$$;

-- Update the comment
COMMENT ON COLUMN user_roles.role IS 'User role: admin, teacher, ambassador, paid_user, free_user'; 