-- Function to automatically assign admin role to the specified email
CREATE OR REPLACE FUNCTION public.setup_admin_user()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    admin_user_id UUID;
BEGIN
    -- Find user by email
    SELECT id INTO admin_user_id
    FROM auth.users
    WHERE email = 'humancatalystnote@gmail.com'
    LIMIT 1;

    -- If user exists, make them admin
    IF admin_user_id IS NOT NULL THEN
        -- Remove any existing roles for this user
        DELETE FROM public.user_roles WHERE user_id = admin_user_id;
        
        -- Add admin role
        INSERT INTO public.user_roles (user_id, role, assigned_by)
        VALUES (admin_user_id, 'admin', admin_user_id)
        ON CONFLICT (user_id, role) DO NOTHING;
    END IF;
END;
$$;

-- Update trigger to automatically assign admin role when the specified email signs up
CREATE OR REPLACE FUNCTION public.handle_admin_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Check if the new user is the admin email
    IF NEW.email = 'humancatalystnote@gmail.com' THEN
        -- Insert admin role
        INSERT INTO public.user_roles (user_id, role, assigned_by)
        VALUES (NEW.id, 'admin', NEW.id)
        ON CONFLICT (user_id, role) DO NOTHING;
    ELSE
        -- Insert default user role for other users
        INSERT INTO public.user_roles (user_id, role)
        VALUES (NEW.id, 'user')
        ON CONFLICT (user_id, role) DO NOTHING;
    END IF;
    
    RETURN NEW;
END;
$$;

-- Create trigger for new user signups
DROP TRIGGER IF EXISTS on_auth_user_created_admin_check ON auth.users;
CREATE TRIGGER on_auth_user_created_admin_check
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_admin_signup();

-- Run the function to setup existing admin user if they exist
SELECT public.setup_admin_user();