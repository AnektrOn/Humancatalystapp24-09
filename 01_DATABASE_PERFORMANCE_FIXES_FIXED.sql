-- ========================================
-- DATABASE PERFORMANCE FIXES (NON-CONCURRENT VERSION)
-- ========================================
-- This version can be run as a single transaction

-- REGULAR INDEXES (not concurrent - can run in transaction)
-- Use these if you can afford brief table locks

-- User Progress Table Indexes
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id 
ON public.user_progress (user_id);

CREATE INDEX IF NOT EXISTS idx_user_progress_total_xp 
ON public.user_progress (total_xp);

CREATE INDEX IF NOT EXISTS idx_user_progress_last_activity 
ON public.user_progress (last_activity_date);

CREATE INDEX IF NOT EXISTS idx_user_progress_daily_streak 
ON public.user_progress (daily_streak);

-- Habit Logs Performance
CREATE INDEX IF NOT EXISTS idx_habit_logs_user_date 
ON public.habit_logs (user_id, date);

CREATE INDEX IF NOT EXISTS idx_habit_logs_completed 
ON public.habit_logs (user_id, completed) WHERE completed = true;

-- Video Watching Sessions
CREATE INDEX IF NOT EXISTS idx_video_sessions_user_id 
ON public.video_watching_sessions (user_id);

CREATE INDEX IF NOT EXISTS idx_video_sessions_date 
ON public.video_watching_sessions (user_id, created_at);

-- Profiles Performance
CREATE INDEX IF NOT EXISTS idx_profiles_level 
ON public.profiles (level);

CREATE INDEX IF NOT EXISTS idx_profiles_updated_at 
ON public.profiles (updated_at);

-- Posts Performance  
CREATE INDEX IF NOT EXISTS idx_posts_user_published 
ON public.posts (user_id, is_published);

CREATE INDEX IF NOT EXISTS idx_posts_created_at 
ON public.posts (created_at);

-- Global Events Performance (if tables exist)
CREATE INDEX IF NOT EXISTS idx_global_events_active_expires 
ON public.global_events (is_active, expires_at);

-- User Event Contributions Performance (if table exists)
CREATE INDEX IF NOT EXISTS idx_user_contributions_user_event 
ON public.user_event_contributions (user_id, event_id);

-- Achievements Performance (if table exists)
CREATE INDEX IF NOT EXISTS idx_user_achievements_user_earned 
ON public.user_achievements (user_id, earned_at);

-- COMPOSITE INDEXES for common query patterns
CREATE INDEX IF NOT EXISTS idx_habit_logs_user_habit_date 
ON public.habit_logs (user_id, habit_id, date);

CREATE INDEX IF NOT EXISTS idx_user_progress_xp_streak 
ON public.user_progress (user_id, total_xp, daily_streak);

-- ANALYZE tables to update statistics
ANALYZE public.user_progress;
ANALYZE public.habit_logs;

-- Only analyze if tables exist
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'video_watching_sessions') THEN
        EXECUTE 'ANALYZE public.video_watching_sessions';
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'global_events') THEN
        EXECUTE 'ANALYZE public.global_events';
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_event_contributions') THEN
        EXECUTE 'ANALYZE public.user_event_contributions';
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_achievements') THEN
        EXECUTE 'ANALYZE public.user_achievements';
    END IF;
END $$;

ANALYZE public.profiles;
ANALYZE public.posts;
