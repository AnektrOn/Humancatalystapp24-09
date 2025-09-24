-- 🔍 Subscription System Verification Script
-- Run this in your Supabase SQL Editor to verify the setup

-- Check if all required tables exist
SELECT 'Tables Check' as test_type, 
       CASE 
         WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_subscriptions') THEN '✅'
         ELSE '❌'
       END as user_subscriptions,
       CASE 
         WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles') THEN '✅'
         ELSE '❌'
       END as profiles,
       CASE 
         WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_post_views') THEN '✅'
         ELSE '❌'
       END as user_post_views;

-- Check user_subscriptions table structure
SELECT 'user_subscriptions columns' as test_type,
       column_name,
       data_type,
       is_nullable
FROM information_schema.columns 
WHERE table_name = 'user_subscriptions'
ORDER BY ordinal_position;

-- Check profiles table has subscription fields
SELECT 'profiles subscription fields' as test_type,
       column_name,
       data_type,
       is_nullable
FROM information_schema.columns 
WHERE table_name = 'profiles' 
  AND column_name IN ('subscription_tier', 'subscription_status', 'email')
ORDER BY column_name;

-- Check RLS policies
SELECT 'RLS Policies' as test_type,
       schemaname,
       tablename,
       policyname,
       permissive,
       roles,
       cmd
FROM pg_policies 
WHERE tablename IN ('user_subscriptions', 'profiles', 'user_post_views')
ORDER BY tablename, policyname;

-- Check if there are any test subscription records
SELECT 'Test Data Check' as test_type,
       COUNT(*) as total_subscriptions,
       COUNT(CASE WHEN status = 'active' THEN 1 END) as active_subscriptions,
       COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_subscriptions
FROM user_subscriptions;

-- Check subscription tier distribution
SELECT 'Tier Distribution' as test_type,
       subscription_tier,
       COUNT(*) as user_count
FROM profiles 
WHERE subscription_tier IS NOT NULL
GROUP BY subscription_tier
ORDER BY subscription_tier;

-- Check for admin users
SELECT 'Admin Users' as test_type,
       p.email,
       p.subscription_tier,
       ur.role as user_role
FROM profiles p
LEFT JOIN user_roles ur ON p.id = ur.user_id
WHERE p.subscription_tier = 'admin' 
   OR ur.role = 'admin'
   OR p.email = 'humancatalystnote@gmail.com';

-- Test access control functions (if they exist)
DO $$
DECLARE
    test_user_id UUID;
BEGIN
    -- Get a test user ID
    SELECT id INTO test_user_id FROM auth.users LIMIT 1;
    
    IF test_user_id IS NOT NULL THEN
        RAISE NOTICE 'Test User ID: %', test_user_id;
        
        -- Test content access check (if the function exists)
        IF EXISTS (SELECT 1 FROM information_schema.routines WHERE routine_name = 'check_content_access') THEN
            PERFORM check_content_access(test_user_id, 'toolbox');
            RAISE NOTICE '✅ check_content_access function works';
        ELSE
            RAISE NOTICE '⚠️ check_content_access function not found';
        END IF;
    ELSE
        RAISE NOTICE '⚠️ No test users found';
    END IF;
END $$;

-- Check Edge Functions (this will show an error if functions don't exist, which is expected)
SELECT 'Edge Functions Check' as test_type,
       'Run this in your terminal:' as instruction,
       'supabase functions list' as command;

-- Summary Report
SELECT 'SUMMARY REPORT' as section,
       '==================' as divider;

SELECT 'Database Setup' as category,
       CASE 
         WHEN (SELECT COUNT(*) FROM information_schema.tables WHERE table_name IN ('user_subscriptions', 'profiles', 'user_post_views')) = 3
         THEN '✅ All required tables exist'
         ELSE '❌ Missing required tables'
       END as status;

SELECT 'Subscription Data' as category,
       CASE 
         WHEN (SELECT COUNT(*) FROM user_subscriptions) > 0
         THEN CONCAT('✅ ', (SELECT COUNT(*) FROM user_subscriptions), ' subscription records found')
         ELSE '⚠️ No subscription data yet (this is normal for new setup)'
       END as status;

SELECT 'User Tiers' as category,
       CASE 
         WHEN (SELECT COUNT(DISTINCT subscription_tier) FROM profiles WHERE subscription_tier IS NOT NULL) > 0
         THEN CONCAT('✅ ', (SELECT COUNT(DISTINCT subscription_tier) FROM profiles WHERE subscription_tier IS NOT NULL), ' different tiers configured')
         ELSE '⚠️ No user tiers set yet'
       END as status;

-- Next Steps
SELECT 'NEXT STEPS' as section,
       '============' as divider;

SELECT '1. Test Environment' as step,
       'Go to /app/stripe-test to run comprehensive tests' as action;

SELECT '2. Test Subscription' as step,
       'Go to /app/subscription-test-complete to test payment flow' as action;

SELECT '3. Configure Stripe' as step,
       'Update price IDs in src/types/subscription.ts' as action;

SELECT '4. Deploy Functions' as step,
       'Run: supabase functions deploy' as action;

SELECT '5. Set Webhook' as step,
       'Configure webhook in Stripe dashboard' as action;
