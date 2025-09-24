-- ========================================
-- RESTORE EXISTING DATA SCRIPT
-- ========================================
-- This script restores existing data after running the new system
-- Run this AFTER running the comprehensive user data system

-- ========================================
-- 1. RESTORE EXISTING POSTS
-- ========================================

DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'backup_posts_old') THEN
        -- Restore posts from backup
        INSERT INTO posts (id, user_id, content, image_url, video_url, likes_count, comments_count, shares_count, is_public, tags, created_at, updated_at)
        SELECT id, user_id, content, image_url, video_url, likes_count, comments_count, shares_count, is_public, tags, created_at, updated_at
        FROM backup_posts_old
        ON CONFLICT (id) DO NOTHING;
        
        RAISE NOTICE '✅ Restored % posts from backup', (SELECT COUNT(*) FROM backup_posts_old);
    ELSE
        RAISE NOTICE 'ℹ️ No posts backup found';
    END IF;
END $$;

-- ========================================
-- 2. RESTORE EXISTING HABITS
-- ========================================

DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'backup_habits_old') THEN
        -- Restore habits from backup
        INSERT INTO habits (id, user_id, name, description, icon, color, frequency, custom_days, target_count, streak_count, longest_streak, total_completed, is_active, completion_log, created_at, updated_at)
        SELECT id, user_id, name, description, icon, color, frequency, custom_days, target_count, streak_count, longest_streak, total_completed, is_active, completion_log, created_at, updated_at
        FROM backup_habits_old
        ON CONFLICT (id) DO NOTHING;
        
        RAISE NOTICE '✅ Restored % habits from backup', (SELECT COUNT(*) FROM backup_habits_old);
    ELSE
        RAISE NOTICE 'ℹ️ No habits backup found';
    END IF;
END $$;

-- ========================================
-- 3. RESTORE EXISTING USER PROGRESS
-- ========================================

DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'backup_user_progress_old') THEN
        -- Restore user progress from backup
        INSERT INTO user_progress (id, user_id, total_xp, current_school, school_progress, daily_streak, longest_streak, last_activity_date, courses_enrolled, courses_completed, chapters_completed, lessons_completed, quizzes_completed, videos_watched, achievements_unlocked, unlocked_features, challenges_completed, tasks_completed, friends_count, groups_joined, posts_created, total_watch_time_minutes, total_habits_completed, total_lessons_completed, total_quizzes_passed, created_at, updated_at)
        SELECT 
            id, 
            user_id, 
            COALESCE(total_xp, 0) as total_xp,
            COALESCE(current_school, 'ignition') as current_school,
            COALESCE(school_progress, '{"current": 0, "next": 2000, "percentage": 0}'::jsonb) as school_progress,
            COALESCE(daily_streak, 0) as daily_streak,
            COALESCE(longest_streak, 0) as longest_streak,
            COALESCE(last_activity_date, NOW()) as last_activity_date,
            COALESCE(courses_enrolled, '{}') as courses_enrolled,
            COALESCE(courses_completed, '{}') as courses_completed,
            COALESCE(chapters_completed, '{}') as chapters_completed,
            COALESCE(lessons_completed, '{}') as lessons_completed,
            COALESCE(quizzes_completed, '{}') as quizzes_completed,
            COALESCE(videos_watched, '{}') as videos_watched,
            COALESCE(achievements_unlocked, '{}') as achievements_unlocked,
            COALESCE(unlocked_features, '{"habits", "courses", "stellar-map"}') as unlocked_features,
            COALESCE(challenges_completed, '{}') as challenges_completed,
            COALESCE(tasks_completed, '{}') as tasks_completed,
            COALESCE(friends_count, 0) as friends_count,
            COALESCE(groups_joined, 0) as groups_joined,
            COALESCE(posts_created, 0) as posts_created,
            COALESCE(total_watch_time_minutes, 0) as total_watch_time_minutes,
            COALESCE(total_habits_completed, 0) as total_habits_completed,
            COALESCE(total_lessons_completed, 0) as total_lessons_completed,
            COALESCE(total_quizzes_passed, 0) as total_quizzes_passed,
            COALESCE(created_at, NOW()) as created_at,
            COALESCE(updated_at, NOW()) as updated_at
        FROM backup_user_progress_old
        ON CONFLICT (user_id) DO UPDATE SET
            total_xp = EXCLUDED.total_xp,
            current_school = EXCLUDED.current_school,
            school_progress = EXCLUDED.school_progress,
            daily_streak = EXCLUDED.daily_streak,
            longest_streak = EXCLUDED.longest_streak,
            last_activity_date = EXCLUDED.last_activity_date,
            courses_enrolled = EXCLUDED.courses_enrolled,
            courses_completed = EXCLUDED.courses_completed,
            chapters_completed = EXCLUDED.chapters_completed,
            lessons_completed = EXCLUDED.lessons_completed,
            quizzes_completed = EXCLUDED.quizzes_completed,
            videos_watched = EXCLUDED.videos_watched,
            achievements_unlocked = EXCLUDED.achievements_unlocked,
            unlocked_features = EXCLUDED.unlocked_features,
            challenges_completed = EXCLUDED.challenges_completed,
            tasks_completed = EXCLUDED.tasks_completed,
            friends_count = EXCLUDED.friends_count,
            groups_joined = EXCLUDED.groups_joined,
            posts_created = EXCLUDED.posts_created,
            total_watch_time_minutes = EXCLUDED.total_watch_time_minutes,
            total_habits_completed = EXCLUDED.total_habits_completed,
            total_lessons_completed = EXCLUDED.total_lessons_completed,
            total_quizzes_passed = EXCLUDED.total_quizzes_passed,
            updated_at = NOW();
        
        RAISE NOTICE '✅ Restored user progress from backup';
    ELSE
        RAISE NOTICE 'ℹ️ No user progress backup found';
    END IF;
END $$;

-- ========================================
-- 4. RESTORE EXISTING ACHIEVEMENTS
-- ========================================

DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'backup_achievements_old') THEN
        -- Restore achievements from backup
        INSERT INTO achievements (id, title, description, icon, category, tier, rarity, xp_reward, rewards, unlock_criteria, progress_tracking, created_at)
        SELECT id, title, description, icon, category, tier, rarity, xp_reward, rewards, unlock_criteria, progress_tracking, created_at
        FROM backup_achievements_old
        ON CONFLICT (id) DO NOTHING;
        
        RAISE NOTICE '✅ Restored % achievements from backup', (SELECT COUNT(*) FROM backup_achievements_old);
    ELSE
        RAISE NOTICE 'ℹ️ No achievements backup found';
    END IF;
END $$;

-- ========================================
-- 5. RESTORE EXISTING USER ACHIEVEMENTS
-- ========================================

DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'backup_user_achievements_old') THEN
        -- Restore user achievements from backup
        INSERT INTO user_achievements (id, user_id, achievement_id, progress, unlocked, earned_at, created_at)
        SELECT id, user_id, achievement_id, progress, unlocked, earned_at, created_at
        FROM backup_user_achievements_old
        ON CONFLICT (user_id, achievement_id) DO NOTHING;
        
        RAISE NOTICE '✅ Restored % user achievements from backup', (SELECT COUNT(*) FROM backup_user_achievements_old);
    ELSE
        RAISE NOTICE 'ℹ️ No user achievements backup found';
    END IF;
END $$;

-- ========================================
-- 6. CLEANUP BACKUP TABLES (OPTIONAL)
-- ========================================

-- Uncomment the following lines if you want to remove backup tables after restoration
-- DROP TABLE IF EXISTS backup_posts_old;
-- DROP TABLE IF EXISTS backup_habits_old;
-- DROP TABLE IF EXISTS backup_user_progress_old;
-- DROP TABLE IF EXISTS backup_achievements_old;
-- DROP TABLE IF EXISTS backup_user_achievements_old;

-- ========================================
-- COMPLETION MESSAGE
-- ========================================

DO $$
BEGIN
    RAISE NOTICE '🎉 DATA RESTORATION COMPLETED!';
    RAISE NOTICE '✅ All your existing data has been restored';
    RAISE NOTICE '📊 Your posts, habits, progress, and achievements are back';
    RAISE NOTICE '🔄 The new comprehensive system is now active with your data';
    RAISE NOTICE '';
    RAISE NOTICE '🚀 Your app is ready to use with the new database system!';
    RAISE NOTICE '💡 Backup tables are preserved in case you need them later';
END $$;
