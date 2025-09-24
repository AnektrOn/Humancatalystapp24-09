-- ========================================
-- CHECK BACKUP TABLES SCRIPT
-- ========================================
-- This script checks what backup tables exist and what data can be recovered

-- ========================================
-- 1. CHECK FOR BACKUP TABLES
-- ========================================

DO $$
DECLARE
    tbl_name text;
    row_count integer;
BEGIN
    RAISE NOTICE '🔍 CHECKING FOR BACKUP TABLES...';
    RAISE NOTICE '=====================================';
    
    -- Check for posts backup
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'backup_posts_old') THEN
        SELECT COUNT(*) INTO row_count FROM backup_posts_old;
        RAISE NOTICE '✅ backup_posts_old exists with % rows', row_count;
    ELSE
        RAISE NOTICE '❌ backup_posts_old does not exist';
    END IF;
    
    -- Check for habits backup
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'backup_habits_old') THEN
        SELECT COUNT(*) INTO row_count FROM backup_habits_old;
        RAISE NOTICE '✅ backup_habits_old exists with % rows', row_count;
    ELSE
        RAISE NOTICE '❌ backup_habits_old does not exist';
    END IF;
    
    -- Check for user progress backup
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'backup_user_progress_old') THEN
        SELECT COUNT(*) INTO row_count FROM backup_user_progress_old;
        RAISE NOTICE '✅ backup_user_progress_old exists with % rows', row_count;
    ELSE
        RAISE NOTICE '❌ backup_user_progress_old does not exist';
    END IF;
    
    -- Check for achievements backup
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'backup_achievements_old') THEN
        SELECT COUNT(*) INTO row_count FROM backup_achievements_old;
        RAISE NOTICE '✅ backup_achievements_old exists with % rows', row_count;
    ELSE
        RAISE NOTICE '❌ backup_achievements_old does not exist';
    END IF;
    
    -- Check for user achievements backup
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'backup_user_achievements_old') THEN
        SELECT COUNT(*) INTO row_count FROM backup_user_achievements_old;
        RAISE NOTICE '✅ backup_user_achievements_old exists with % rows', row_count;
    ELSE
        RAISE NOTICE '❌ backup_user_achievements_old does not exist';
    END IF;
    
    RAISE NOTICE '=====================================';
END $$;

-- ========================================
-- 2. CHECK FOR ANY EXISTING DATA
-- ========================================

DO $$
DECLARE
    row_count integer;
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '🔍 CHECKING CURRENT TABLES...';
    RAISE NOTICE '=====================================';
    
    -- Check posts table
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'posts') THEN
        SELECT COUNT(*) INTO row_count FROM posts;
        RAISE NOTICE '📊 posts table has % rows', row_count;
    ELSE
        RAISE NOTICE '❌ posts table does not exist';
    END IF;
    
    -- Check habits table
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits') THEN
        SELECT COUNT(*) INTO row_count FROM habits;
        RAISE NOTICE '📊 habits table has % rows', row_count;
    ELSE
        RAISE NOTICE '❌ habits table does not exist';
    END IF;
    
    -- Check user_progress table
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_progress') THEN
        SELECT COUNT(*) INTO row_count FROM user_progress;
        RAISE NOTICE '📊 user_progress table has % rows', row_count;
    ELSE
        RAISE NOTICE '❌ user_progress table does not exist';
    END IF;
    
    -- Check achievements table
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'achievements') THEN
        SELECT COUNT(*) INTO row_count FROM achievements;
        RAISE NOTICE '📊 achievements table has % rows', row_count;
    ELSE
        RAISE NOTICE '❌ achievements table does not exist';
    END IF;
    
    RAISE NOTICE '=====================================';
END $$;

-- ========================================
-- 3. CHECK FOR MIGRATION TABLES
-- ========================================

DO $$
DECLARE
    tbl_name text;
    row_count integer;
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '🔍 CHECKING FOR MIGRATION TABLES...';
    RAISE NOTICE '=====================================';
    
    -- Check for any migration tables
    FOR tbl_name IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_name LIKE '%backup%' OR table_name LIKE '%migration%'
    LOOP
        EXECUTE format('SELECT COUNT(*) FROM %I', tbl_name) INTO row_count;
        RAISE NOTICE '📋 Found table: % with % rows', tbl_name, row_count;
    END LOOP;
    
    RAISE NOTICE '=====================================';
END $$;

-- ========================================
-- 4. RECOMMENDATIONS
-- ========================================

DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '💡 RECOMMENDATIONS:';
    RAISE NOTICE '=====================================';
    RAISE NOTICE '1. If backup tables exist, run: \i restore_existing_data.sql';
    RAISE NOTICE '2. If no backups, check Supabase Dashboard → Settings → Database → Backups';
    RAISE NOTICE '3. If no backups available, we can recreate your data manually';
    RAISE NOTICE '4. For future migrations, always run migrate_existing_data.sql first';
    RAISE NOTICE '=====================================';
END $$;
