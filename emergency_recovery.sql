-- EMERGENCY RECOVERY SCRIPT
-- Let's see what we can salvage

-- 1. Check what tables exist and their row counts
SELECT 
    schemaname,
    tablename,
    n_tup_ins as rows_inserted,
    n_tup_upd as rows_updated,
    n_tup_del as rows_deleted
FROM pg_stat_user_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- 2. Check for any backup tables
SELECT table_name, COUNT(*) as row_count 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND (table_name LIKE '%backup%' OR table_name LIKE '%old%' OR table_name LIKE '%migration%')
GROUP BY table_name;

-- 3. Check if posts table has any data
SELECT COUNT(*) as posts_count FROM posts;

-- 4. Check if habits table has any data  
SELECT COUNT(*) as habits_count FROM habits;

-- 5. Check if user_progress table has any data
SELECT COUNT(*) as user_progress_count FROM user_progress;

-- 6. Check for any data in the new tables
SELECT 'posts' as table_name, COUNT(*) as count FROM posts
UNION ALL
SELECT 'habits' as table_name, COUNT(*) as count FROM habits  
UNION ALL
SELECT 'user_progress' as table_name, COUNT(*) as count FROM user_progress
UNION ALL
SELECT 'achievements' as table_name, COUNT(*) as count FROM achievements
UNION ALL
SELECT 'user_achievements' as table_name, COUNT(*) as count FROM user_achievements;
