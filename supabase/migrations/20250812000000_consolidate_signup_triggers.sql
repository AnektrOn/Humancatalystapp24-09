-- =================================================================
-- Step 1: Create a single, robust function to handle new users
-- This replaces the separate handle_new_user and handle_admin_signup functions
-- =================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user_setup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insert into public.profiles, safely ignoring if the profile already exists
  INSERT INTO public.profiles (id, first_name, last_name, display_name, email)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name',
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', NEW.raw_user_meta_data ->> 'first_name', NEW.email),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;

  -- Insert into public.user_progress, safely ignoring if it already exists
  INSERT INTO public.user_progress (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  -- Insert the correct role based on email, safely ignoring if it already exists
  IF NEW.email = 'humancatalystnote@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  ELSE
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'user')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;


-- =================================================================
-- Step 2: Remove the old, conflicting triggers
-- =================================================================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS on_auth_user_created_admin_check ON auth.users;


-- =================================================================
-- Step 3: Create the new, single trigger
-- =================================================================
CREATE TRIGGER on_auth_user_created_setup
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_setup();

-- =================================================================
-- Step 4: Re-assert RLS policies to ensure the trigger can write
-- This is belt-and-suspenders, but ensures permissions are correct.
-- =================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "auth_admin_can_insert" ON public.profiles;
CREATE POLICY "auth_admin_can_insert"
  ON public.profiles
  FOR INSERT
  TO supabase_auth_admin
  WITH CHECK (true);

DROP POLICY IF EXISTS "auth_admin_can_insert" ON public.user_progress;
CREATE POLICY "auth_admin_can_insert"
  ON public.user_progress
  FOR INSERT
  TO supabase_auth_admin
  WITH CHECK (true);
  
DROP POLICY IF EXISTS "auth_admin_can_insert" ON public.user_roles;
CREATE POLICY "auth_admin_can_insert"
  ON public.user_roles
  FOR INSERT
  TO supabase_auth_admin
  WITH CHECK (true);
