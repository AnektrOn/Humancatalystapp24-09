-- Migration script to transition from old habit_logs to new event sourcing system
-- Run this AFTER applying the main event sourcing migration

-- ========================================
-- 1. MIGRATE EXISTING DATA
-- ========================================

-- Migrate all completed habit logs to habit_events
DO $$
DECLARE
  migrated_count integer := 0;
  user_count integer := 0;
  table_exists boolean;
BEGIN
  -- Check if habit_logs table exists
  SELECT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'habit_logs'
  ) INTO table_exists;
  
  IF table_exists THEN
    -- Migrate the data
    INSERT INTO public.habit_events (user_id, habit_id, event_type, event_date, created_at)
    SELECT 
      hl.user_id,
      hl.habit_id,
      'completed' as event_type,
      hl.date as event_date,
      COALESCE(hl.logged_at, now()) as created_at
    FROM public.habit_logs hl
    WHERE hl.completed = true
    ON CONFLICT (user_id, habit_id, event_type, event_date) 
    WHERE event_type = 'completed'
    DO NOTHING;

    GET DIAGNOSTICS migrated_count = ROW_COUNT;
    
    -- Refresh cache for all affected users
    SELECT COUNT(DISTINCT user_id) INTO user_count
    FROM public.habit_logs
    WHERE completed = true;
    
    -- Refresh all user caches (this might take a moment for many users)
    PERFORM public.refresh_user_dashboard_cache(user_id)
    FROM (SELECT DISTINCT user_id FROM public.habit_logs WHERE completed = true) users;
    
    RAISE NOTICE 'Migration completed: % events migrated for % users', migrated_count, user_count;
  ELSE
    RAISE NOTICE 'habit_logs table not found - skipping migration (this is normal for new installations)';
  END IF;
END $$;

-- ========================================
-- 2. ADD MISSING PARTITIONS FOR CURRENT DATA
-- ========================================

-- Add partitions for months that might have data
DO $$
DECLARE
  min_date date;
  max_date date;
  current_month date;
  next_month date;
  partition_name text;
  table_exists boolean;
BEGIN
  -- Check if habit_logs table exists
  SELECT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'habit_logs'
  ) INTO table_exists;
  
  IF table_exists THEN
    -- Get date range of existing data
    SELECT 
      COALESCE(MIN(date), current_date),
      COALESCE(MAX(date), current_date)
    INTO min_date, max_date
    FROM public.habit_logs;
  ELSE
    -- No existing data, just create partitions for current and next month
    min_date := current_date;
    max_date := current_date;
  END IF;
  
  -- Create partitions for each month in the range
  current_month := date_trunc('month', min_date);
  
  WHILE current_month <= date_trunc('month', max_date) + interval '2 months' LOOP
    next_month := current_month + interval '1 month';
    partition_name := 'habit_events_' || to_char(current_month, 'YYYY_MM');
    
    -- Create partition if it doesn't exist
    BEGIN
      EXECUTE format('CREATE TABLE IF NOT EXISTS public.%I PARTITION OF public.habit_events 
                      FOR VALUES FROM (%L) TO (%L)',
                     partition_name, current_month, next_month);
      RAISE NOTICE 'Created partition: %', partition_name;
    EXCEPTION WHEN duplicate_table THEN
      -- Partition already exists, skip
    END;
    
    current_month := next_month;
  END LOOP;
END $$;

-- ========================================
-- 3. UPDATE EXISTING HABITS TABLE (if needed)
-- ========================================

-- Ensure all habits have the new columns with defaults
DO $$
BEGIN
  -- Add missing columns if they don't exist
  BEGIN
    ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS icon text DEFAULT '⭐';
    ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS color text DEFAULT '#3B82F6';
    ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS frequency text DEFAULT 'daily';
    ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS custom_days integer[] DEFAULT '{}';
    ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS target_count integer DEFAULT 1;
    ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS streak_count integer DEFAULT 0;
    ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS total_completed integer DEFAULT 0;
    ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS completion_log jsonb DEFAULT '{}';
  EXCEPTION WHEN duplicate_column THEN
    -- Columns already exist
  END;
  
  RAISE NOTICE 'Habits table updated with new columns';
END $$;

-- ========================================
-- 4. VERIFY MIGRATION
-- ========================================

DO $$
DECLARE
  old_count integer := 0;
  new_count integer;
  cache_count integer;
  table_exists boolean;
BEGIN
  -- Check if habit_logs table exists
  SELECT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'habit_logs'
  ) INTO table_exists;
  
  -- Count records in old and new systems
  IF table_exists THEN
    SELECT COUNT(*) INTO old_count FROM public.habit_logs WHERE completed = true;
  END IF;
  
  SELECT COUNT(*) INTO new_count FROM public.habit_events WHERE event_type = 'completed';
  SELECT COUNT(*) INTO cache_count FROM public.user_dashboard_cache;
  
  RAISE NOTICE '========================================';
  RAISE NOTICE 'MIGRATION VERIFICATION';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Old habit_logs (completed): %', old_count;
  RAISE NOTICE 'New habit_events (completed): %', new_count;
  RAISE NOTICE 'User caches created: %', cache_count;
  
  IF table_exists THEN
    IF new_count >= old_count THEN
      RAISE NOTICE '✅ Migration appears successful!';
    ELSE
      RAISE WARNING '⚠️  Migration may be incomplete. Check for errors above.';
    END IF;
  ELSE
    RAISE NOTICE '✅ New installation - event sourcing system ready!';
  END IF;
  
  RAISE NOTICE '========================================';
END $$;

-- ========================================
-- 5. OPTIONAL: BACKUP OLD DATA
-- ========================================

-- Create a backup table (uncomment if you want to keep old data)
-- CREATE TABLE IF NOT EXISTS public.habit_logs_backup AS 
-- SELECT * FROM public.habit_logs;

-- ========================================
-- 6. POST-MIGRATION CLEANUP (OPTIONAL)
-- ========================================

-- Uncomment these lines ONLY after you've verified the migration worked
-- and you're confident in the new system:

-- DROP TABLE IF EXISTS public.habit_logs CASCADE;
-- DROP FUNCTION IF EXISTS public.update_user_progress_aggregates() CASCADE;
-- DROP FUNCTION IF EXISTS public.erase_habit_log(uuid, date) CASCADE;

-- ========================================
-- COMPLETION MESSAGE
-- ========================================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '🎉 EVENT SOURCING MIGRATION COMPLETED!';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Test the new Habits calendar and dashboard';
  RAISE NOTICE '2. Verify that streaks and totals look correct';
  RAISE NOTICE '3. If everything works, you can uncomment the cleanup section';
  RAISE NOTICE '4. The old habit_logs table is preserved for safety';
  RAISE NOTICE '';
  RAISE NOTICE 'The new system is now active and will handle all new habit events!';
END $$;
