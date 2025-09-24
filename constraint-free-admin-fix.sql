-- Constraint-Free Admin Fix for humancatalystnote@gmail.com
-- This script avoids all unique constraint issues

-- 1. Check current status
SELECT 
    'Current Status' as info,
    p.id,
    p.email,
    p.subscription_tier,
    p.role
FROM profiles p
WHERE p.email = 'humancatalystnote@gmail.com';

-- 2. Update admin user's subscription tier to admin
UPDATE profiles 
SET 
    subscription_tier = 'admin',
    role = 'admin',
    subscription_status = 'active',
    is_active = true,
    updated_at = NOW()
WHERE email = 'humancatalystnote@gmail.com';

-- 3. Remove any existing admin roles for this user
DELETE FROM user_roles 
WHERE user_id IN (
    SELECT id FROM profiles WHERE email = 'humancatalystnote@gmail.com'
);

-- 4. Add admin role (without ON CONFLICT)
INSERT INTO user_roles (user_id, role, assigned_by)
SELECT 
    p.id,
    'admin',
    p.id
FROM profiles p
WHERE p.email = 'humancatalystnote@gmail.com';

-- 5. Remove any existing subscriptions for admin user
DELETE FROM user_subscriptions 
WHERE user_id IN (
    SELECT id FROM profiles WHERE email = 'humancatalystnote@gmail.com'
);

-- 6. Create new admin subscription (without ON CONFLICT)
INSERT INTO user_subscriptions (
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
FROM profiles p
WHERE p.email = 'humancatalystnote@gmail.com';

-- 7. Show final status
SELECT 
    'Final Status' as info,
    p.id,
    p.email,
    p.subscription_tier,
    p.role,
    ur.role as user_role,
    us.plan_id,
    us.status as subscription_status
FROM profiles p
LEFT JOIN user_roles ur ON p.id = ur.user_id
LEFT JOIN user_subscriptions us ON p.id = us.user_id
WHERE p.email = 'humancatalystnote@gmail.com';

-- 8. Verify admin access
SELECT 
    'Admin Access Verification' as info,
    CASE 
        WHEN p.subscription_tier = 'admin' THEN '✅ Subscription Tier: Admin'
        ELSE '❌ Subscription Tier: ' || p.subscription_tier
    END as subscription_check,
    CASE 
        WHEN ur.role = 'admin' THEN '✅ User Role: Admin'
        ELSE '❌ User Role: ' || ur.role
    END as role_check,
    CASE 
        WHEN us.plan_id = 'admin' THEN '✅ Subscription Plan: Admin'
        ELSE '❌ Subscription Plan: ' || us.plan_id
    END as plan_check
FROM profiles p
LEFT JOIN user_roles ur ON p.id = ur.user_id
LEFT JOIN user_subscriptions us ON p.id = us.user_id
WHERE p.email = 'humancatalystnote@gmail.com'; 