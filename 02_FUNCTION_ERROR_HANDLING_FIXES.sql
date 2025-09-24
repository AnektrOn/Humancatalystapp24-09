-- ========================================
-- POSTGRESQL FUNCTION ERROR HANDLING FIXES
-- ========================================
-- Part 1 of Comprehensive Audit: Function Reliability & Performance

-- FIX 1: Improved get_videos_watched_count with proper error handling
CREATE OR REPLACE FUNCTION public.get_videos_watched_count(user_uuid UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    video_count INTEGER := 0;
BEGIN
    -- Input validation
    IF user_uuid IS NULL THEN
        RETURN 0;
    END IF;

    BEGIN
        -- Count from video_watching_sessions table (more accurate)
        SELECT COUNT(DISTINCT session_id) INTO video_count
        FROM public.video_watching_sessions vws
        WHERE vws.user_id = user_uuid
        AND vws.watch_percentage >= 80; -- Only count videos watched to completion
        
        -- Fallback to user_progress if video_watching_sessions is empty
        IF video_count = 0 THEN
            SELECT COALESCE(array_length(lessons_completed, 1), 0) INTO video_count
            FROM public.user_progress up
            WHERE up.user_id = user_uuid;
        END IF;
        
    EXCEPTION 
        WHEN OTHERS THEN
            -- Log error and return 0
            RAISE WARNING 'Error in get_videos_watched_count for user %: %', user_uuid, SQLERRM;
            video_count := 0;
    END;
    
    RETURN COALESCE(video_count, 0);
END;
$$;

-- FIX 2: Improved get_habits_done_count with actual habit tracking
CREATE OR REPLACE FUNCTION public.get_habits_done_count(user_uuid UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    habit_count INTEGER := 0;
BEGIN
    -- Input validation
    IF user_uuid IS NULL THEN
        RETURN 0;
    END IF;

    BEGIN
        -- Count from actual habit_logs table
        SELECT COUNT(*) INTO habit_count
        FROM public.habit_logs hl
        WHERE hl.user_id = user_uuid
        AND hl.completed = true
        AND hl.date >= CURRENT_DATE - INTERVAL '30 days'; -- Last 30 days
        
        -- Fallback to estimated count if no habit logs
        IF habit_count = 0 THEN
            SELECT COALESCE(daily_streak * 2, 0) INTO habit_count
            FROM public.user_progress up
            WHERE up.user_id = user_uuid;
        END IF;
        
    EXCEPTION 
        WHEN OTHERS THEN
            RAISE WARNING 'Error in get_habits_done_count for user %: %', user_uuid, SQLERRM;
            habit_count := 0;
    END;
    
    RETURN GREATEST(habit_count, 0);
END;
$$;

-- FIX 3: Enhanced update_user_level with comprehensive error handling
CREATE OR REPLACE FUNCTION public.update_user_level(user_id UUID, new_total_xp INTEGER)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_level INTEGER;
    current_title TEXT;
    new_level INTEGER;
    new_title TEXT;
BEGIN
    -- Input validation
    IF user_id IS NULL OR new_total_xp IS NULL THEN
        RAISE WARNING 'Invalid input: user_id=%, new_total_xp=%', user_id, new_total_xp;
        RETURN;
    END IF;
    
    -- Ensure XP is not negative
    IF new_total_xp < 0 THEN
        new_total_xp := 0;
    END IF;

    BEGIN
        -- Get the user's current level and title from profiles
        SELECT level, title INTO current_level, current_title
        FROM public.profiles
        WHERE id = user_id;
        
        -- If user doesn't exist in profiles, create a basic profile
        IF current_level IS NULL THEN
            INSERT INTO public.profiles (id, level, title, created_at, updated_at)
            VALUES (user_id, 0, 'Uninitiated', NOW(), NOW())
            ON CONFLICT (id) DO UPDATE SET
                level = EXCLUDED.level,
                title = EXCLUDED.title,
                updated_at = NOW();
            current_level := 0;
            current_title := 'Uninitiated';
        END IF;
        
        -- Calculate new level based on XP thresholds with fallback logic
        SELECT level, title INTO new_level, new_title
        FROM public.level_thresholds
        WHERE xp_threshold <= new_total_xp
        ORDER BY level DESC
        LIMIT 1;
        
        -- If no level found, calculate using basic formula
        IF new_level IS NULL THEN
            new_level := LEAST(FLOOR(new_total_xp / 1000.0), 50); -- Cap at level 50
            
            -- Assign title based on level
            CASE 
                WHEN new_level = 0 THEN new_title := 'Uninitiated';
                WHEN new_level BETWEEN 1 AND 5 THEN new_title := 'Novice';
                WHEN new_level BETWEEN 6 AND 15 THEN new_title := 'Apprentice';
                WHEN new_level BETWEEN 16 AND 30 THEN new_title := 'Adept';
                WHEN new_level BETWEEN 31 AND 45 THEN new_title := 'Expert';
                ELSE new_title := 'Master';
            END CASE;
        END IF;
        
        -- Only update if the new level is higher than current level
        IF new_level > current_level THEN
            UPDATE public.profiles
            SET 
                level = new_level,
                title = new_title,
                updated_at = NOW()
            WHERE id = user_id;
            
            -- Log successful level up
            RAISE NOTICE 'User % leveled up from % (%) to % (%)', 
                user_id, current_level, current_title, new_level, new_title;
        END IF;
        
    EXCEPTION 
        WHEN OTHERS THEN
            RAISE WARNING 'Error updating user level for %: %', user_id, SQLERRM;
            -- Don't re-raise to prevent cascading failures
    END;
END;
$$;

-- FIX 4: Enhanced streak protection with better edge case handling
CREATE OR REPLACE FUNCTION public.check_and_protect_streak(user_uuid UUID)
RETURNS TABLE(
    streak_protected BOOLEAN,
    protection_reason TEXT,
    shields_used INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_shields INTEGER := 0;
    current_streak INTEGER := 0;
    freeze_until TIMESTAMPTZ;
    protection_used BOOLEAN := false;
    reason TEXT := 'No protection needed';
    shields_consumed INTEGER := 0;
BEGIN
    -- Input validation
    IF user_uuid IS NULL THEN
        RETURN QUERY SELECT false, 'Invalid user ID', 0;
        RETURN;
    END IF;

    BEGIN
        -- Get user's current protection status
        SELECT 
            COALESCE(streak_shields, 0),
            COALESCE(daily_streak, 0),
            streak_frozen_until
        INTO current_shields, current_streak, freeze_until
        FROM public.user_progress
        WHERE user_id = user_uuid;
        
        -- If user not found, no protection possible
        IF current_streak IS NULL THEN
            RETURN QUERY SELECT false, 'User not found', 0;
            RETURN;
        END IF;
        
        -- Check if already frozen
        IF freeze_until IS NOT NULL AND freeze_until > NOW() THEN
            RETURN QUERY SELECT true, 'Streak already frozen', 0;
            RETURN;
        END IF;
        
        -- Only protect if streak is worth protecting (>= 3 days) and shields available
        IF current_streak >= 3 AND current_shields > 0 THEN
            -- Use one shield to protect streak
            UPDATE public.user_progress
            SET 
                streak_shields = streak_shields - 1,
                streak_frozen_until = NOW() + INTERVAL '24 hours',
                updated_at = NOW()
            WHERE user_id = user_uuid;
            
            -- Log protection event
            INSERT INTO public.streak_protection_events (
                user_id, shields_used, streak_protected, protection_date
            ) VALUES (
                user_uuid, 1, current_streak, NOW()
            );
            
            protection_used := true;
            reason := 'Shield used to protect streak';
            shields_consumed := 1;
        ELSE
            reason := CASE 
                WHEN current_streak < 3 THEN 'Streak too short to protect'
                WHEN current_shields = 0 THEN 'No shields available'
                ELSE 'Unknown reason'
            END;
        END IF;
        
    EXCEPTION 
        WHEN OTHERS THEN
            RAISE WARNING 'Error in check_and_protect_streak for user %: %', user_uuid, SQLERRM;
            protection_used := false;
            reason := 'Protection failed due to error';
            shields_consumed := 0;
    END;
    
    RETURN QUERY SELECT protection_used, reason, shields_consumed;
END;
$$;

-- FIX 5: Safer daily streak reset with transaction safety
CREATE OR REPLACE FUNCTION public.reset_user_streaks_with_protection()
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    users_processed INT := 0;
    user_record RECORD;
    protection_result RECORD;
    total_errors INT := 0;
BEGIN
    -- Process users who haven't been active today
    FOR user_record IN 
        SELECT user_id, daily_streak, last_activity_date, streak_frozen_until
        FROM public.user_progress
        WHERE last_activity_date < CURRENT_DATE
        AND daily_streak > 0
        AND (streak_frozen_until IS NULL OR streak_frozen_until <= NOW())
    LOOP
        BEGIN
            -- Check if streak should be protected
            SELECT * INTO protection_result
            FROM public.check_and_protect_streak(user_record.user_id);
            
            -- If not protected, reset the streak
            IF NOT protection_result.streak_protected THEN
                UPDATE public.user_progress
                SET 
                    daily_streak = 0,
                    last_activity_date = CURRENT_DATE, -- Prevent multiple resets
                    updated_at = NOW()
                WHERE user_id = user_record.user_id;
                
                RAISE NOTICE 'Reset streak for user %', user_record.user_id;
            ELSE
                RAISE NOTICE 'Protected streak for user %: %', 
                    user_record.user_id, protection_result.protection_reason;
            END IF;
            
            users_processed := users_processed + 1;
            
        EXCEPTION 
            WHEN OTHERS THEN
                total_errors := total_errors + 1;
                RAISE WARNING 'Error processing user %: %', user_record.user_id, SQLERRM;
                -- Continue processing other users
        END;
    END LOOP;
    
    -- Log summary
    RAISE NOTICE 'Streak reset completed: % users processed, % errors', 
        users_processed, total_errors;
    
    RETURN users_processed;
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.get_videos_watched_count(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_habits_done_count(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_user_level(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_and_protect_streak(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reset_user_streaks_with_protection() TO authenticated;
