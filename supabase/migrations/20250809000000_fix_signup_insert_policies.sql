-- Fix sign-up failures caused by RLS blocking trigger inserts
-- Allow the internal Supabase auth role to insert rows created on user signup

-- Profiles: allow Supabase auth admin to insert profile rows created by trigger
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'profiles' 
      AND policyname = 'auth_admin_can_insert_profiles'
  ) THEN
    CREATE POLICY "auth_admin_can_insert_profiles"
      ON public.profiles
      FOR INSERT
      TO supabase_auth_admin
      WITH CHECK (true);
  END IF;
END $$;

-- User Progress: allow Supabase auth admin to insert user_progress rows created by trigger
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'user_progress' 
      AND policyname = 'auth_admin_can_insert_user_progress'
  ) THEN
    CREATE POLICY "auth_admin_can_insert_user_progress"
      ON public.user_progress
      FOR INSERT
      TO supabase_auth_admin
      WITH CHECK (true);
  END IF;
END $$;

-- User Roles: allow Supabase auth admin to insert default roles on signup
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'user_roles' 
      AND policyname = 'auth_admin_can_insert_user_roles'
  ) THEN
    CREATE POLICY "auth_admin_can_insert_user_roles"
      ON public.user_roles
      FOR INSERT
      TO supabase_auth_admin
      WITH CHECK (true);
  END IF;
END $$;

-- Optional hardening: ensure the signup helper uses conflict-safe inserts
-- (keep function body if already present; this is idempotent if identical)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (
    id, first_name, last_name, display_name, email, role, tier, points, is_active
  )
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name',
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', NEW.raw_user_meta_data ->> 'first_name'),
    NEW.email,
    'user',
    'free',
    0,
    true
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_progress (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;


