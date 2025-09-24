-- Test script for the RPG Leveling System
-- Run this after applying the migrations to test the level system

-- 1. Check if level_thresholds table was created and populated
SELECT 
    level, 
    title, 
    xp_threshold 
FROM public.level_thresholds 
ORDER BY level;

-- 2. Check if profiles table has the new columns
SELECT 
    id, 
    first_name, 
    last_name, 
    level, 
    title 
FROM public.profiles 
LIMIT 5;

-- 3. Test manual level update function
-- Replace 'your-user-id-here' with an actual user ID
-- SELECT public.update_user_level('your-user-id-here', 15000);

-- 4. Test the RPC function that users can call
-- (This will only work when called by an authenticated user)
-- SELECT public.update_my_level();

-- 5. Check user_progress table structure
SELECT 
    user_id, 
    total_xp, 
    current_school 
FROM public.user_progress 
LIMIT 5;

-- 6. Manually trigger a level calculation for all users (admin only)
-- Uncomment the line below to recalculate all user levels
-- SELECT public.recalculate_all_user_levels();

-- 7. Sample XP update to test the trigger
-- This would normally be done by the application, but you can test manually:
-- UPDATE public.user_progress 
-- SET total_xp = 25000 
-- WHERE user_id = 'your-user-id-here';

-- 8. Verify the trigger worked by checking the updated level
-- SELECT p.first_name, p.last_name, p.level, p.title, up.total_xp
-- FROM public.profiles p
-- JOIN public.user_progress up ON p.id = up.user_id
-- WHERE p.id = 'your-user-id-here';
