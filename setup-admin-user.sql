-- Setup Admin User for humancatalystnote@gmail.com
-- This script ensures the admin user has all necessary permissions and subscription access

-- 1. Ensure admin user exists and has proper role
DO $$
DECLARE
    admin_user_id UUID;
BEGIN
    -- Find the admin user
    SELECT id INTO admin_user_id
    FROM auth.users
    WHERE email = 'humancatalystnote@gmail.com'
    LIMIT 1;

    -- If admin user exists, ensure they have admin role
    IF admin_user_id IS NOT NULL THEN
        -- Remove any existing roles for this user
        DELETE FROM public.user_roles WHERE user_id = admin_user_id;
        
        -- Add admin role
        INSERT INTO public.user_roles (user_id, role, assigned_by)
        VALUES (admin_user_id, 'admin', admin_user_id)
        ON CONFLICT (user_id, role) DO NOTHING;
        
        RAISE NOTICE 'Admin role assigned to user: %', admin_user_id;
    ELSE
        RAISE NOTICE 'Admin user not found. Please ensure humancatalystnote@gmail.com has signed up.';
    END IF;
END $$;

-- 2. Update admin user's subscription tier to admin
UPDATE public.profiles 
SET 
    subscription_tier = 'admin',
    role = 'admin',
    is_active = true,
    updated_at = NOW()
WHERE email = 'humancatalystnote@gmail.com';

-- 3. Ensure admin user has admin subscription plan
INSERT INTO public.user_subscriptions (
    user_id,
    plan_id,
    status,
    current_period_start,
    current_period_end,
    created_at,
    updated_at
)
SELECT 
    p.id,
    'admin',
    'active',
    NOW(),
    NOW() + INTERVAL '100 years', -- Admin subscription never expires
    NOW(),
    NOW()
FROM public.profiles p
WHERE p.email = 'humancatalystnote@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET
    plan_id = 'admin',
    status = 'active',
    current_period_end = NOW() + INTERVAL '100 years',
    updated_at = NOW();

-- 4. Show admin user status
SELECT 
    p.id,
    p.email,
    p.first_name,
    p.last_name,
    p.role,
    p.subscription_tier,
    p.is_active,
    ur.role as user_role,
    us.plan_id,
    us.status as subscription_status
FROM public.profiles p
LEFT JOIN public.user_roles ur ON p.id = ur.user_id
LEFT JOIN public.user_subscriptions us ON p.id = us.user_id
WHERE p.email = 'humancatalystnote@gmail.com';

-- 5. Verify admin permissions
SELECT 
    'Admin User Setup Complete' as status,
    COUNT(*) as total_roles,
    STRING_AGG(role, ', ') as assigned_roles
FROM public.user_roles ur
JOIN public.profiles p ON ur.user_id = p.id
WHERE p.email = 'humancatalystnote@gmail.com';

-- 6. Show admin access levels
SELECT 
    'Admin Access Levels' as info,
    'All features accessible' as description,
    'Unlimited posts' as posts_access,
    'All difficulty levels' as difficulty_access,
    'Full system control' as system_access; 