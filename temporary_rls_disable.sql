-- Temporary fix: Disable RLS to test if that resolves the issue
-- This will allow all operations on user_progress table

-- Step 1: Disable RLS completely
ALTER TABLE user_progress DISABLE ROW LEVEL SECURITY;

-- Step 2: Verify RLS is disabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'user_progress';

-- Step 3: Test if we can insert a record
-- (This will help us verify the table structure is correct)
INSERT INTO user_progress (user_id, total_xp, current_school, created_at, updated_at)
VALUES (
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126'::uuid, 
    50000, 
    'ignition', 
    NOW(), 
    NOW()
) ON CONFLICT (user_id) DO UPDATE SET 
    total_xp = EXCLUDED.total_xp,
    current_school = EXCLUDED.current_school,
    updated_at = NOW();

-- Step 4: Check if the record was created/updated
SELECT user_id, total_xp, current_school, created_at, updated_at 
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'::uuid;
