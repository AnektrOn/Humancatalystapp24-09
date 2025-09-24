-- ========================================
-- TEST PROFILE SYNC MIGRATION
-- ========================================
-- This script tests the profile data synchronization migration

-- 1. Check current state before migration
SELECT 'BEFORE MIGRATION' as status;
SELECT 
    COUNT(*) as total_profiles,
    COUNT(CASE WHEN total_xp IS NULL THEN 1 END) as null_xp_profiles
FROM profiles;

SELECT 
    COUNT(*) as total_user_progress,
    COUNT(CASE WHEN total_xp IS NULL THEN 1 END) as null_xp_progress
FROM user_progress;

-- 2. Run the migration (copy the content from the migration file)
-- This would be run manually in Supabase SQL Editor

-- 3. Check state after migration
SELECT 'AFTER MIGRATION' as status;
SELECT 
    COUNT(*) as total_profiles,
    COUNT(CASE WHEN total_xp IS NULL THEN 1 END) as null_xp_profiles
FROM profiles;

SELECT 
    COUNT(*) as total_user_progress,
    COUNT(CASE WHEN total_xp IS NULL THEN 1 END) as null_xp_progress
FROM user_progress;

-- 4. Test the sync functions
SELECT 'TESTING SYNC FUNCTIONS' as status;

-- Test get_user_xp function
SELECT get_user_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126') as test_user_xp;

-- Test validate_profile_data function
SELECT validate_profile_data('30d7e7b8-2f26-4079-ba98-9d2e9e974126') as validation_result;

-- Test award_user_xp function
SELECT award_user_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 100, 'Test award') as award_result;

-- 5. Check sync status view
SELECT 'SYNC STATUS VIEW' as status;
SELECT * FROM profile_sync_status LIMIT 5;

-- 6. Test bulk sync function
SELECT 'BULK SYNC TEST' as status;
SELECT sync_all_profile_data() as bulk_sync_result;
