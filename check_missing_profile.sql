-- Check if the specific user exists in profiles table
-- This will help diagnose the 500 error

-- Check if user exists in auth.users
SELECT 
    'auth.users' as table_name,
    id, 
    email, 
    created_at,
    email_confirmed_at
FROM auth.users 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check if user exists in profiles table
SELECT 
    'profiles' as table_name,
    id, 
    display_name, 
    email,
    role,
    tier,
    is_active
FROM public.profiles 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Check if user exists in user_progress table
SELECT 
    'user_progress' as table_name,
    id,
    user_id,
    total_xp,
    current_level
FROM public.user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Count total profiles
SELECT COUNT(*) as total_profiles FROM public.profiles;

-- List all profile IDs to see what users have profiles
SELECT id, display_name, email FROM public.profiles ORDER BY created_at;
