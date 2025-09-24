-- ========================================
-- DATABASE PERFORMANCE INDEXES - PART 1
-- ========================================
-- Run these indexes ONE BY ONE in Supabase SQL Editor
-- Each CREATE INDEX CONCURRENTLY must be run separately

-- User Progress Table Indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_progress_user_id 
ON public.user_progress (user_id);
