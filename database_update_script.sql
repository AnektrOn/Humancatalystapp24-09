-- Run this script in your Supabase SQL Editor to update the app_role enum
-- This will add the new roles: teacher, ambassador, paid_user, free_user

-- Step 1: Drop all dependent objects first
DROP POLICY IF EXISTS "Admins can manage all user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can view their own role" ON public.user_roles;
DROP POLICY IF EXISTS "Users can view published posts" ON public.posts;
DROP POLICY IF EXISTS "Admins can manage all posts" ON public.posts;
DROP POLICY IF EXISTS "Admins can manage all courses" ON public.courses;

DROP FUNCTION IF EXISTS public.has_role(UUID, app_role);
DROP FUNCTION IF EXISTS public.get_user_role(UUID);

-- Step 2: Create a new enum with all the roles we need
CREATE TYPE public.app_role_new AS ENUM ('admin', 'teacher', 'ambassador', 'paid_user', 'free_user');

-- Step 3: Add a temporary column with the new enum type
ALTER TABLE public.user_roles ADD COLUMN role_new public.app_role_new;

-- Step 4: Convert existing data to new enum values
UPDATE public.user_roles SET role_new = 
  CASE role::text
    WHEN 'admin' THEN 'admin'::public.app_role_new
    WHEN 'moderator' THEN 'teacher'::public.app_role_new
    WHEN 'user' THEN 'free_user'::public.app_role_new
    ELSE 'free_user'::public.app_role_new
  END;

-- Step 5: Drop the old column and rename the new one
ALTER TABLE public.user_roles DROP COLUMN role;
ALTER TABLE public.user_roles RENAME COLUMN role_new TO role;

-- Step 6: Drop the old enum
DROP TYPE public.app_role;

-- Step 7: Rename the new enum to the original name
ALTER TYPE public.app_role_new RENAME TO app_role;

-- Step 8: Recreate the functions with the new enum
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

-- Step 9: Recreate the RLS policies
CREATE POLICY "Admins can manage all user roles" ON public.user_roles
FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view their own role" ON public.user_roles
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view published posts" ON public.posts
FOR SELECT 
USING (
  is_published = true 
  OR auth.uid() = user_id 
  OR public.has_role(auth.uid(), 'admin')
  OR public.has_role(auth.uid(), 'teacher')
);

CREATE POLICY "Admins can manage all posts" ON public.posts
FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage all courses" ON public.courses
FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Step 10: Update the comment
COMMENT ON COLUMN user_roles.role IS 'User role: admin, teacher, ambassador, paid_user, free_user';

-- Step 11: Ensure every user has at least free_user role
INSERT INTO public.user_roles (user_id, role)
SELECT DISTINCT p.id, 'free_user'::app_role
FROM public.profiles p
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_roles ur 
  WHERE ur.user_id = p.id AND ur.role = 'free_user'
); 