-- Debug profiles table step by step

-- Step 1: Check if profiles table exists
SELECT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_name = 'profiles'
) as profiles_table_exists;

-- Step 2: Check profiles table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
ORDER BY ordinal_position;

-- Step 3: Check if any profiles exist
SELECT COUNT(*) as total_profiles
FROM profiles;

-- Step 4: Check specific user profile
SELECT id, display_name, email, avatar_url
FROM profiles 
WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- Step 5: Check user_progress table
SELECT COUNT(*) as total_user_progress_records
FROM user_progress;

-- Step 6: Check specific user progress
SELECT user_id, total_xp, current_school, lessons_completed, chapters_completed
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
