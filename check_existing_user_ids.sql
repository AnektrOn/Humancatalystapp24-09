-- Check what user IDs actually exist in the profiles table
-- This will help us create sample data with valid user IDs

SELECT 
    id, 
    display_name, 
    email,
    created_at
FROM public.profiles 
ORDER BY created_at;

-- Count total profiles
SELECT COUNT(*) as total_profiles FROM public.profiles;
