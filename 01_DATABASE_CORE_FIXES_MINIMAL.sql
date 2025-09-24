-- ========================================
-- MINIMAL DATABASE FIXES (CORE TABLES ONLY)
-- ========================================
-- This version only creates indexes for tables that definitely exist

-- Core indexes for tables that exist in your schema
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id 
ON public.user_progress (user_id);

CREATE INDEX IF NOT EXISTS idx_user_progress_total_xp 
ON public.user_progress (total_xp);

CREATE INDEX IF NOT EXISTS idx_user_progress_last_activity 
ON public.user_progress (last_activity_date);

CREATE INDEX IF NOT EXISTS idx_habit_logs_user_date 
ON public.habit_logs (user_id, date);

CREATE INDEX IF NOT EXISTS idx_habit_logs_completed 
ON public.habit_logs (user_id, completed) WHERE completed = true;

CREATE INDEX IF NOT EXISTS idx_profiles_level 
ON public.profiles (level);

CREATE INDEX IF NOT EXISTS idx_posts_user_published 
ON public.posts (user_id, is_published);

CREATE INDEX IF NOT EXISTS idx_posts_created_at 
ON public.posts (created_at);

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_habit_logs_user_habit_date 
ON public.habit_logs (user_id, habit_id, date);

-- Only create achievement index if table exists
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_achievements') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_user_achievements_user_earned ON public.user_achievements (user_id, earned_at)';
    END IF;
END $$;

-- Analyze core tables
ANALYZE public.user_progress;
ANALYZE public.habit_logs; 
ANALYZE public.profiles;
ANALYZE public.posts;
