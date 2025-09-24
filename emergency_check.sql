-- EMERGENCY CHECK - What data do we have?
SELECT 'backup_posts_old' as table_name, COUNT(*) as row_count FROM backup_posts_old
UNION ALL
SELECT 'backup_posts' as table_name, COUNT(*) as row_count FROM backup_posts
UNION ALL
SELECT 'posts' as table_name, COUNT(*) as row_count FROM posts
UNION ALL
SELECT 'habits' as table_name, COUNT(*) as row_count FROM habits
UNION ALL
SELECT 'user_progress' as table_name, COUNT(*) as row_count FROM user_progress;

-- Check all tables that might have backup data
SELECT table_name, COUNT(*) as row_count 
FROM information_schema.tables 
WHERE table_name LIKE '%backup%' OR table_name LIKE '%post%' OR table_name LIKE '%habit%'
GROUP BY table_name;
