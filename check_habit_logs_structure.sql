-- CHECK HABIT_LOGS TABLE STRUCTURE
-- This will show us the actual column names

-- Check the structure of habit_logs table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'habit_logs' 
ORDER BY ordinal_position;

-- Check if habit_logs has any data
SELECT 'HABIT_LOGS_DATA_CHECK' as check_type, COUNT(*) as total_records
FROM habit_logs;

-- Check if habits table exists and has data
SELECT 'HABITS_TABLE_CHECK' as check_type, COUNT(*) as total_habits
FROM habits;

-- Check sample data from habit_logs (if any)
SELECT * FROM habit_logs LIMIT 3;

-- Check sample data from habits (if any)
SELECT * FROM habits LIMIT 3;
