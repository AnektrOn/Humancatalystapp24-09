-- Create RPC to provision the current authenticated user without relying on triggers
-- Call with: select provision_current_user('Display Name');

CREATE OR REPLACE FUNCTION public.provision_current_user(display_name TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  user_email text := (select email from auth.users where id = uid);
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'No authenticated user';
  END IF;

  -- Profiles: tolerate absence of email column
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='profiles' AND column_name='email'
  ) THEN
    INSERT INTO public.profiles (id, display_name, email)
    VALUES (uid, COALESCE(display_name, split_part(user_email, '@', 1)), user_email)
    ON CONFLICT (id) DO NOTHING;
  ELSE
    INSERT INTO public.profiles (id, display_name)
    VALUES (uid, COALESCE(display_name, split_part(user_email, '@', 1)))
    ON CONFLICT (id) DO NOTHING;
  END IF;

  INSERT INTO public.user_progress (user_id)
  VALUES (uid)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (uid, 'user')
  ON CONFLICT (user_id, role) DO NOTHING;
END;
$$;

-- Grant execute to authenticated users
REVOKE ALL ON FUNCTION public.provision_current_user(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.provision_current_user(TEXT) TO authenticated;
