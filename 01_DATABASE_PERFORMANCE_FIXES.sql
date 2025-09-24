-- ========================================
-- DATABASE PERFORMANCE & INTEGRITY FIXES
-- ========================================
-- Part 1 of Comprehensive Audit: Backend Performance Optimization

-- CRITICAL MISSING INDEXES
-- These queries are used frequently but lack proper indexing

-- User Progress Table Indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_progress_user_id 
ON public.user_progress (user_id);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_progress_total_xp 
ON public.user_progress (total_xp);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_progress_last_activity 
ON public.user_progress (last_activity_date);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_progress_daily_streak 
ON public.user_progress (daily_streak);

-- Habit Logs Performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_habit_logs_user_date 
ON public.habit_logs (user_id, date);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_habit_logs_completed 
ON public.habit_logs (user_id, completed) WHERE completed = true;

-- Video Watching Sessions
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_video_sessions_user_id 
ON public.video_watching_sessions (user_id);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_video_sessions_date 
ON public.video_watching_sessions (user_id, created_at);

-- Profiles Performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_profiles_level 
ON public.profiles (level);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_profiles_updated_at 
ON public.profiles (updated_at);

-- Posts Performance  
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_user_published 
ON public.posts (user_id, is_published);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_created_at 
ON public.posts (created_at);

-- Global Events Performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_global_events_active_expires 
ON public.global_events (is_active, expires_at);

-- User Event Contributions Performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_contributions_user_event 
ON public.user_event_contributions (user_id, event_id);

-- Achievements Performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_achievements_user_unlocked 
ON public.user_achievements (user_id, unlocked_at);

-- COMPOSITE INDEXES for common query patterns
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_habit_logs_user_habit_date 
ON public.habit_logs (user_id, habit_id, date);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_progress_xp_streak 
ON public.user_progress (user_id, total_xp, daily_streak);

-- ANALYZE tables to update statistics
ANALYZE public.user_progress;
ANALYZE public.habit_logs;
ANALYZE public.video_watching_sessions;
ANALYZE public.profiles;
ANALYZE public.posts;
ANALYZE public.global_events;
ANALYZE public.user_event_contributions;
ANALYZE public.user_achievements;
