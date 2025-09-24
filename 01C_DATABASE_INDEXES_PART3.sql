-- ========================================
-- DATABASE PERFORMANCE INDEXES - PART 3
-- ========================================
-- Run this separately after Part 2

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_progress_last_activity 
ON public.user_progress (last_activity_date);
