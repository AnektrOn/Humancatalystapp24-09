-- Check if user_progress table exists and has correct structure
-- This will help us understand why the XP service is failing

-- Check if table exists
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'user_progress'
) as table_exists;

-- If table exists, show its structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'user_progress'
ORDER BY ordinal_position;

-- Check if there's any data in the table
SELECT COUNT(*) as total_rows FROM user_progress;

-- Check if your user has a record
SELECT 
  user_id,
  total_xp,
  current_school,
  created_at,
  updated_at
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- If no record exists, create one
INSERT INTO user_progress (user_id, total_xp, current_school, created_at, updated_at)
VALUES ('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 0, 'ignition', NOW(), NOW())
ON CONFLICT (user_id) DO NOTHING;

-- Verify the record was created
SELECT 
  user_id,
  total_xp,
  current_school,
  created_at,
  updated_at
FROM user_progress 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
