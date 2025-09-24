-- ========================================
-- DATABASE PERFORMANCE INDEXES - PART 2
-- ========================================
-- Run this separately after Part 1

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_progress_total_xp 
ON public.user_progress (total_xp);
