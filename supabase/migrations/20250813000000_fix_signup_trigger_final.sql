-- =================================================================
-- Step 1: A new, simpler, more robust new user handler
-- =================================================================
CREATE OR REPLACE FUNCTION public.create_user_profile_and_dependencies()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Create a profile for the new user
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT (id) DO NOTHING;

  -- Grant the user the 'user' role by default
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user')
  ON CONFLICT (user_id, role) DO NOTHING;
  
  -- Set up their initial progress
  INSERT INTO public.user_progress (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- =================================================================
-- Step 2: Drop all old triggers to avoid conflicts
-- =================================================================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS on_auth_user_created_admin_check ON auth.users;
DROP TRIGGER IF EXISTS on_auth_user_created_setup ON auth.users;

-- =================================================================
-- Step 3: Create the one, new, correct trigger
-- =================================================================
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.create_user_profile_and_dependencies();
