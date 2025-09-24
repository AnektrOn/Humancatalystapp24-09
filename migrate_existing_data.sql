-- ========================================
-- MIGRATE EXISTING DATA SCRIPT
-- ========================================
-- This script preserves existing data before running the new system
-- Run this BEFORE running the comprehensive user data system

-- ========================================
-- 1. BACKUP EXISTING DATA
-- ========================================

-- Create backup tables for existing data
CREATE TABLE IF NOT EXISTS backup_posts AS SELECT * FROM posts;
CREATE TABLE IF NOT EXISTS backup_habits AS SELECT * FROM habits;
CREATE TABLE IF NOT EXISTS backup_user_progress AS SELECT * FROM user_progress;
CREATE TABLE IF NOT EXISTS backup_achievements AS SELECT * FROM achievements;
CREATE TABLE IF NOT EXISTS backup_user_achievements AS SELECT * FROM user_achievements;

-- ========================================
-- 2. PRESERVE EXISTING POSTS
-- ========================================

-- If posts table exists, backup and preserve
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'posts') THEN
        -- Backup existing posts
        CREATE TABLE IF NOT EXISTS backup_posts_old AS SELECT * FROM posts;
        RAISE NOTICE '✅ Existing posts backed up to backup_posts_old';
    ELSE
        RAISE NOTICE 'ℹ️ No existing posts table found';
    END IF;
END $$;

-- ========================================
-- 3. PRESERVE EXISTING HABITS
-- ========================================

-- If habits table exists, backup and preserve
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits') THEN
        -- Backup existing habits
        CREATE TABLE IF NOT EXISTS backup_habits_old AS SELECT * FROM habits;
        RAISE NOTICE '✅ Existing habits backed up to backup_habits_old';
    ELSE
        RAISE NOTICE 'ℹ️ No existing habits table found';
    END IF;
END $$;

-- ========================================
-- 4. PRESERVE EXISTING USER PROGRESS
-- ========================================

-- If user_progress table exists, backup and preserve
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_progress') THEN
        -- Backup existing user progress
        CREATE TABLE IF NOT EXISTS backup_user_progress_old AS SELECT * FROM user_progress;
        RAISE NOTICE '✅ Existing user progress backed up to backup_user_progress_old';
    ELSE
        RAISE NOTICE 'ℹ️ No existing user_progress table found';
    END IF;
END $$;

-- ========================================
-- 5. PRESERVE EXISTING ACHIEVEMENTS
-- ========================================

-- If achievements table exists, backup and preserve
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'achievements') THEN
        -- Backup existing achievements
        CREATE TABLE IF NOT EXISTS backup_achievements_old AS SELECT * FROM achievements;
        RAISE NOTICE '✅ Existing achievements backed up to backup_achievements_old';
    ELSE
        RAISE NOTICE 'ℹ️ No existing achievements table found';
    END IF;
END $$;

-- ========================================
-- 6. PRESERVE EXISTING USER ACHIEVEMENTS
-- ========================================

-- If user_achievements table exists, backup and preserve
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_achievements') THEN
        -- Backup existing user achievements
        CREATE TABLE IF NOT EXISTS backup_user_achievements_old AS SELECT * FROM user_achievements;
        RAISE NOTICE '✅ Existing user achievements backed up to backup_user_achievements_old';
    ELSE
        RAISE NOTICE 'ℹ️ No existing user_achievements table found';
    END IF;
END $$;

-- ========================================
-- COMPLETION MESSAGE
-- ========================================

DO $$
BEGIN
    RAISE NOTICE '🎯 MIGRATION BACKUP COMPLETED!';
    RAISE NOTICE '📊 All existing data has been backed up to backup_*_old tables';
    RAISE NOTICE '🔄 Now you can safely run the comprehensive user data system';
    RAISE NOTICE '📋 Backup tables created:';
    RAISE NOTICE '   - backup_posts_old';
    RAISE NOTICE '   - backup_habits_old';
    RAISE NOTICE '   - backup_user_progress_old';
    RAISE NOTICE '   - backup_achievements_old';
    RAISE NOTICE '   - backup_user_achievements_old';
    RAISE NOTICE '';
    RAISE NOTICE '🚀 Next step: Run the comprehensive user data system';
    RAISE NOTICE '🔄 After that: Run restore_existing_data.sql to restore your data';
END $$;
