-- Event Sourcing Architecture for Scalable Habits/Toolbox System
-- This replaces the current habit_logs approach with a scalable event stream + materialized views

-- ========================================
-- 1. EVENT STREAM (The Journal)
-- ========================================

-- Core events table - partitioned by month for performance
CREATE TABLE IF NOT EXISTS public.habit_events (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  habit_id uuid NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  event_type text NOT NULL, -- 'completed', 'skipped', 'created', 'deleted'
  event_date date NOT NULL,
  metadata jsonb DEFAULT '{}', -- for future extensibility (notes, time of day, etc.)
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id, event_date)
) PARTITION BY RANGE (event_date);

-- Create current and next month partitions
CREATE TABLE IF NOT EXISTS public.habit_events_2025_08 PARTITION OF public.habit_events 
FOR VALUES FROM ('2025-08-01') TO ('2025-09-01');

CREATE TABLE IF NOT EXISTS public.habit_events_2025_09 PARTITION OF public.habit_events 
FOR VALUES FROM ('2025-09-01') TO ('2025-10-01');

CREATE TABLE IF NOT EXISTS public.habit_events_2025_10 PARTITION OF public.habit_events 
FOR VALUES FROM ('2025-10-01') TO ('2025-11-01');

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_habit_events_user_date ON public.habit_events (user_id, event_date DESC);
CREATE INDEX IF NOT EXISTS idx_habit_events_habit_date ON public.habit_events (habit_id, event_date DESC);
CREATE INDEX IF NOT EXISTS idx_habit_events_type ON public.habit_events (event_type, event_date DESC);

-- Unique constraint to prevent duplicate completions for same habit on same day
-- This must include event_date since it's part of the partition key
CREATE UNIQUE INDEX IF NOT EXISTS idx_habit_events_unique_completion 
ON public.habit_events (user_id, habit_id, event_type, event_date) 
WHERE event_type = 'completed';

-- ========================================
-- 2. FAST SUMMARY CACHE (The Report Cards)
-- ========================================

-- Ultra-fast user dashboard cache - single JSONB per user
CREATE TABLE IF NOT EXISTS public.user_dashboard_cache (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  data jsonb NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Index for fast JSONB queries if needed
CREATE INDEX IF NOT EXISTS idx_user_cache_data ON public.user_dashboard_cache USING gin(data);

-- ========================================
-- 3. STREAK CALCULATION FUNCTION
-- ========================================

-- Function to calculate current streak for a habit
CREATE OR REPLACE FUNCTION public.calculate_current_streak(p_user_id uuid, p_habit_id uuid)
RETURNS integer
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  streak_count integer := 0;
  check_date date := current_date;
  has_completion boolean;
BEGIN
  -- Count consecutive days backwards from today
  LOOP
    SELECT EXISTS(
      SELECT 1 FROM public.habit_events 
      WHERE user_id = p_user_id 
        AND habit_id = p_habit_id 
        AND event_date = check_date 
        AND event_type = 'completed'
    ) INTO has_completion;
    
    IF has_completion THEN
      streak_count := streak_count + 1;
      check_date := check_date - interval '1 day';
    ELSE
      EXIT;
    END IF;
    
    -- Safety: don't go back more than 365 days
    IF check_date < current_date - interval '365 days' THEN
      EXIT;
    END IF;
  END LOOP;
  
  RETURN streak_count;
END;
$$;

-- ========================================
-- 4. CACHE UPDATE FUNCTIONS
-- ========================================

-- Function to refresh a single user's dashboard cache
CREATE OR REPLACE FUNCTION public.refresh_user_dashboard_cache(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  habits_data jsonb;
  totals_data jsonb;
  week_start date := date_trunc('week', current_date)::date;
  month_start date := date_trunc('month', current_date)::date;
BEGIN
  -- Calculate habits summary
  SELECT jsonb_object_agg(
    habit_id::text,
    jsonb_build_object(
      'name', h.name,
      'icon', h.icon,
      'color', h.color,
      'current_streak', calculate_current_streak(p_user_id, habit_id),
      'week_count', week_completions,
      'month_count', month_completions,
      'last_completed', last_completed,
      'total_completed', total_completions
    )
  ) INTO habits_data
  FROM (
    SELECT 
      he.habit_id,
      COUNT(*) FILTER (WHERE he.event_date >= week_start AND he.event_type = 'completed') as week_completions,
      COUNT(*) FILTER (WHERE he.event_date >= month_start AND he.event_type = 'completed') as month_completions,
      MAX(he.event_date) FILTER (WHERE he.event_type = 'completed') as last_completed,
      COUNT(*) FILTER (WHERE he.event_type = 'completed') as total_completions
    FROM public.habit_events he
    WHERE he.user_id = p_user_id 
      AND he.event_date >= current_date - interval '1 year'
    GROUP BY he.habit_id
  ) stats
  JOIN public.habits h ON h.id = stats.habit_id
  WHERE h.user_id = p_user_id AND h.is_active = true;

  -- Calculate totals
  SELECT jsonb_build_object(
    'week_habits_completed', COALESCE(week_total, 0),
    'month_habits_completed', COALESCE(month_total, 0),
    'total_habits_completed', COALESCE(total_habits, 0),
    'active_habits_count', COALESCE(active_count, 0)
  ) INTO totals_data
  FROM (
    SELECT 
      COUNT(*) FILTER (WHERE event_date >= week_start AND event_type = 'completed') as week_total,
      COUNT(*) FILTER (WHERE event_date >= month_start AND event_type = 'completed') as month_total,
      COUNT(*) FILTER (WHERE event_type = 'completed') as total_habits
    FROM public.habit_events
    WHERE user_id = p_user_id 
      AND event_date >= current_date - interval '1 year'
  ) events_stats,
  (
    SELECT COUNT(*) as active_count
    FROM public.habits
    WHERE user_id = p_user_id AND is_active = true
  ) habits_stats;

  -- Upsert the cache
  INSERT INTO public.user_dashboard_cache (user_id, data, updated_at)
  VALUES (
    p_user_id,
    jsonb_build_object(
      'habits', COALESCE(habits_data, '{}'),
      'totals', COALESCE(totals_data, '{}'),
      'last_updated', extract(epoch from now())
    ),
    now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    data = EXCLUDED.data,
    updated_at = EXCLUDED.updated_at;
END;
$$;

-- ========================================
-- 5. TRIGGER FUNCTIONS
-- ========================================

-- Trigger function to refresh cache when events change
CREATE OR REPLACE FUNCTION public.trigger_refresh_user_cache()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  affected_user_id uuid;
BEGIN
  -- Get the affected user_id from NEW or OLD
  affected_user_id := COALESCE(NEW.user_id, OLD.user_id);
  
  -- Refresh their cache
  PERFORM public.refresh_user_dashboard_cache(affected_user_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Trigger function for habit changes (creation/deletion)
CREATE OR REPLACE FUNCTION public.trigger_refresh_cache_on_habit_change()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  affected_user_id uuid;
BEGIN
  affected_user_id := COALESCE(NEW.user_id, OLD.user_id);
  PERFORM public.refresh_user_dashboard_cache(affected_user_id);
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- ========================================
-- 6. TRIGGERS
-- ========================================

-- Trigger to refresh cache when habit events change
DROP TRIGGER IF EXISTS trigger_habit_events_cache_refresh ON public.habit_events;
CREATE TRIGGER trigger_habit_events_cache_refresh
  AFTER INSERT OR UPDATE OR DELETE ON public.habit_events
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_refresh_user_cache();

-- Trigger to refresh cache when habits change
DROP TRIGGER IF EXISTS trigger_habits_cache_refresh ON public.habits;
CREATE TRIGGER trigger_habits_cache_refresh
  AFTER INSERT OR UPDATE OR DELETE ON public.habits
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_refresh_cache_on_habit_change();

-- ========================================
-- 7. RLS POLICIES
-- ========================================

-- Enable RLS
ALTER TABLE public.habit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_dashboard_cache ENABLE ROW LEVEL SECURITY;

-- Policies for habit_events
DROP POLICY IF EXISTS "Users can view own habit events" ON public.habit_events;
CREATE POLICY "Users can view own habit events" ON public.habit_events
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own habit events" ON public.habit_events;
CREATE POLICY "Users can insert own habit events" ON public.habit_events
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own habit events" ON public.habit_events;
CREATE POLICY "Users can update own habit events" ON public.habit_events
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own habit events" ON public.habit_events;
CREATE POLICY "Users can delete own habit events" ON public.habit_events
  FOR DELETE USING (auth.uid() = user_id);

-- Policies for user_dashboard_cache
DROP POLICY IF EXISTS "Users can view own cache" ON public.user_dashboard_cache;
CREATE POLICY "Users can view own cache" ON public.user_dashboard_cache
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own cache" ON public.user_dashboard_cache;
CREATE POLICY "Users can update own cache" ON public.user_dashboard_cache
  FOR ALL USING (auth.uid() = user_id);

-- ========================================
-- 8. HELPER RPC FUNCTIONS
-- ========================================

-- RPC to record a habit completion/skip
CREATE OR REPLACE FUNCTION public.record_habit_event(
  p_habit_id uuid,
  p_event_type text,
  p_event_date date DEFAULT current_date,
  p_metadata jsonb DEFAULT '{}'
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_user_id uuid;
BEGIN
  SELECT auth.uid() INTO current_user_id;
  IF current_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- Verify habit ownership
  IF NOT EXISTS(
    SELECT 1 FROM public.habits 
    WHERE id = p_habit_id AND user_id = current_user_id AND is_active = true
  ) THEN
    RETURN false;
  END IF;

  -- Insert event, handling duplicates for completions
  IF p_event_type = 'completed' THEN
    -- For completions, use INSERT ... ON CONFLICT to handle duplicates
    INSERT INTO public.habit_events (user_id, habit_id, event_type, event_date, metadata)
    VALUES (current_user_id, p_habit_id, p_event_type, p_event_date, p_metadata)
    ON CONFLICT (user_id, habit_id, event_type, event_date) 
    WHERE event_type = 'completed'
    DO UPDATE SET metadata = EXCLUDED.metadata, created_at = now();
  ELSE
    -- For other event types, just insert (allow duplicates for audit trail)
    INSERT INTO public.habit_events (user_id, habit_id, event_type, event_date, metadata)
    VALUES (current_user_id, p_habit_id, p_event_type, p_event_date, p_metadata);
  END IF;

  RETURN true;
END;
$$;

-- RPC to remove a habit event (for "erase" functionality)
CREATE OR REPLACE FUNCTION public.remove_habit_event(
  p_habit_id uuid,
  p_event_date date DEFAULT current_date
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_user_id uuid;
BEGIN
  SELECT auth.uid() INTO current_user_id;
  IF current_user_id IS NULL THEN
    RETURN false;
  END IF;

  DELETE FROM public.habit_events
  WHERE user_id = current_user_id 
    AND habit_id = p_habit_id 
    AND event_date = p_event_date 
    AND event_type = 'completed';

  RETURN true;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.record_habit_event(uuid, text, date, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.remove_habit_event(uuid, date) TO authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_user_dashboard_cache(uuid) TO authenticated;

-- ========================================
-- 9. MIGRATION FROM OLD SYSTEM
-- ========================================

-- Function to migrate existing habit_logs to habit_events
CREATE OR REPLACE FUNCTION public.migrate_habit_logs_to_events()
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  migrated_count integer := 0;
BEGIN
  -- Migrate completed habit logs to events
  INSERT INTO public.habit_events (user_id, habit_id, event_type, event_date, created_at)
  SELECT 
    user_id,
    habit_id,
    'completed' as event_type,
    date as event_date,
    COALESCE(logged_at, created_at, now()) as created_at
  FROM public.habit_logs
  WHERE completed = true
  ON CONFLICT DO NOTHING;

  GET DIAGNOSTICS migrated_count = ROW_COUNT;
  
  -- Refresh all affected users' caches
  PERFORM public.refresh_user_dashboard_cache(user_id)
  FROM (SELECT DISTINCT user_id FROM public.habit_logs) users;
  
  RETURN migrated_count;
END;
$$;

-- ========================================
-- 10. COMPLETION MESSAGE
-- ========================================

DO $$
BEGIN
  RAISE NOTICE '✅ Event Sourcing Habits System Created Successfully!';
  RAISE NOTICE '📊 Tables: habit_events (partitioned), user_dashboard_cache';
  RAISE NOTICE '🔄 Auto-updating cache via triggers';
  RAISE NOTICE '🚀 Ready for scalable habits, toolbox, and analytics';
  RAISE NOTICE '📝 Run migrate_habit_logs_to_events() to migrate existing data';
END $$;
