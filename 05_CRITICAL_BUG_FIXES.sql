-- ========================================
-- CRITICAL BUG FIXES & EDGE CASE HANDLING
-- ========================================
-- Part 4 of Comprehensive Audit: Proactive Bug Prevention

-- BUG FIX 1: Prevent negative XP values
CREATE OR REPLACE FUNCTION public.validate_user_xp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    -- Ensure XP cannot be negative
    IF NEW.total_xp < 0 THEN
        NEW.total_xp := 0;
        RAISE WARNING 'XP cannot be negative for user %, setting to 0', NEW.user_id;
    END IF;
    
    -- Ensure XP is reasonable (prevent exploits)
    IF NEW.total_xp > 10000000 THEN -- 10 million XP cap
        NEW.total_xp := OLD.total_xp;
        RAISE WARNING 'XP increase too large for user %, preventing exploit', NEW.user_id;
    END IF;
    
    RETURN NEW;
END;
$$;

-- Apply XP validation trigger
DROP TRIGGER IF EXISTS validate_xp_trigger ON public.user_progress;
CREATE TRIGGER validate_xp_trigger
    BEFORE INSERT OR UPDATE OF total_xp ON public.user_progress
    FOR EACH ROW EXECUTE FUNCTION public.validate_user_xp();

-- BUG FIX 2: Prevent streak exploitation (multiple claims per day)
CREATE OR REPLACE FUNCTION public.update_daily_streak_safe(user_uuid UUID)
RETURNS TABLE(
    success BOOLEAN,
    new_streak INTEGER,
    error_message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_streak INTEGER := 0;
    last_activity DATE;
    today DATE := CURRENT_DATE;
    new_streak_count INTEGER;
BEGIN
    -- Input validation
    IF user_uuid IS NULL THEN
        RETURN QUERY SELECT false, 0, 'Invalid user ID';
        RETURN;
    END IF;

    BEGIN
        -- Get current streak and last activity
        SELECT daily_streak, last_activity_date::DATE 
        INTO current_streak, last_activity
        FROM public.user_progress
        WHERE user_id = user_uuid;
        
        -- Check if user exists
        IF current_streak IS NULL THEN
            RETURN QUERY SELECT false, 0, 'User not found';
            RETURN;
        END IF;
        
        -- Prevent multiple updates per day
        IF last_activity = today THEN
            RETURN QUERY SELECT false, current_streak, 'Streak already updated today';
            RETURN;
        END IF;
        
        -- Calculate new streak
        IF last_activity = today - INTERVAL '1 day' THEN
            -- Consecutive day: increment streak
            new_streak_count := current_streak + 1;
        ELSIF last_activity < today - INTERVAL '1 day' THEN
            -- Gap in activity: reset to 1
            new_streak_count := 1;
        ELSE
            -- This shouldn't happen, but handle gracefully
            new_streak_count := 1;
        END IF;
        
        -- Update with atomic operation
        UPDATE public.user_progress
        SET 
            daily_streak = new_streak_count,
            last_activity_date = NOW(),
            updated_at = NOW()
        WHERE user_id = user_uuid
        AND (last_activity_date::DATE != today OR last_activity_date IS NULL); -- Double-check race condition
        
        -- Verify update succeeded
        IF NOT FOUND THEN
            RETURN QUERY SELECT false, current_streak, 'Update failed - already updated today';
            RETURN;
        END IF;
        
        RETURN QUERY SELECT true, new_streak_count, 'Streak updated successfully';
        
    EXCEPTION
        WHEN OTHERS THEN
            RETURN QUERY SELECT false, 0, 'Database error: ' || SQLERRM;
    END;
END;
$$;

-- BUG FIX 3: Prevent duplicate achievement claims
CREATE OR REPLACE FUNCTION public.unlock_achievement_safe(
    user_uuid UUID,
    achievement_id TEXT
)
RETURNS TABLE(
    success BOOLEAN,
    already_unlocked BOOLEAN,
    xp_awarded INTEGER,
    error_message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    achievement_xp INTEGER := 0;
    existing_unlock_date TIMESTAMPTZ;
BEGIN
    -- Input validation
    IF user_uuid IS NULL OR achievement_id IS NULL THEN
        RETURN QUERY SELECT false, false, 0, 'Invalid parameters';
        RETURN;
    END IF;

    BEGIN
        -- Check if already unlocked (use correct column name)
        BEGIN
            SELECT earned_at INTO existing_unlock_date
            FROM public.user_achievements
            WHERE user_id = user_uuid AND achievement_id = unlock_achievement_safe.achievement_id;
        EXCEPTION
            WHEN undefined_table THEN
                existing_unlock_date := NULL; -- Table doesn't exist
        END;
        
        IF existing_unlock_date IS NOT NULL THEN
            RETURN QUERY SELECT false, true, 0, 'Achievement already unlocked';
            RETURN;
        END IF;
        
        -- Get achievement XP reward (handle missing table)
        BEGIN
            SELECT COALESCE(xp_reward, 0) INTO achievement_xp
            FROM public.achievements
            WHERE id = unlock_achievement_safe.achievement_id;
        EXCEPTION
            WHEN undefined_table THEN
                achievement_xp := 100; -- Default XP if achievements table doesn't exist
        END;
        
        IF achievement_xp IS NULL THEN
            RETURN QUERY SELECT false, false, 0, 'Achievement not found';
            RETURN;
        END IF;
        
        -- Atomic insert of achievement unlock (use correct column name)
        BEGIN
            INSERT INTO public.user_achievements (
                user_id, achievement_id, earned_at
            ) VALUES (
                user_uuid, unlock_achievement_safe.achievement_id, NOW()
            );
        EXCEPTION
            WHEN undefined_table THEN
                -- Table doesn't exist, skip achievement unlock
                RETURN QUERY SELECT false, false, 0, 'Achievements system not available';
                RETURN;
        END;
        
        -- Award XP if any
        IF achievement_xp > 0 THEN
            UPDATE public.user_progress
            SET 
                total_xp = total_xp + achievement_xp,
                updated_at = NOW()
            WHERE user_id = user_uuid;
        END IF;
        
        RETURN QUERY SELECT true, false, achievement_xp, 'Achievement unlocked';
        
    EXCEPTION
        WHEN unique_violation THEN
            -- Handle race condition where two processes try to unlock simultaneously
            RETURN QUERY SELECT false, true, 0, 'Achievement already unlocked (race condition)';
        WHEN OTHERS THEN
            RETURN QUERY SELECT false, false, 0, 'Database error: ' || SQLERRM;
    END;
END;
$$;

-- BUG FIX 4: Prevent rapid-clicking exploits on rewards
CREATE TABLE IF NOT EXISTS public.user_action_throttle (
    user_id UUID NOT NULL,
    action_type TEXT NOT NULL,
    last_action_time TIMESTAMPTZ DEFAULT NOW(),
    action_count INTEGER DEFAULT 1,
    PRIMARY KEY (user_id, action_type)
);

CREATE OR REPLACE FUNCTION public.check_action_throttle(
    user_uuid UUID,
    action_type TEXT,
    max_actions_per_minute INTEGER DEFAULT 10
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_count INTEGER := 0;
    last_action TIMESTAMPTZ;
    one_minute_ago TIMESTAMPTZ := NOW() - INTERVAL '1 minute';
BEGIN
    -- Get current throttle state
    SELECT action_count, last_action_time
    INTO current_count, last_action
    FROM public.user_action_throttle
    WHERE user_id = user_uuid AND action_type = check_action_throttle.action_type;
    
    -- If no record exists, create one
    IF current_count IS NULL THEN
        INSERT INTO public.user_action_throttle (user_id, action_type)
        VALUES (user_uuid, action_type)
        ON CONFLICT (user_id, action_type) DO NOTHING;
        RETURN true;
    END IF;
    
    -- Reset counter if more than a minute has passed
    IF last_action < one_minute_ago THEN
        UPDATE public.user_action_throttle
        SET action_count = 1, last_action_time = NOW()
        WHERE user_id = user_uuid AND action_type = check_action_throttle.action_type;
        RETURN true;
    END IF;
    
    -- Check if under limit
    IF current_count < max_actions_per_minute THEN
        UPDATE public.user_action_throttle
        SET action_count = action_count + 1, last_action_time = NOW()
        WHERE user_id = user_uuid AND action_type = check_action_throttle.action_type;
        RETURN true;
    ELSE
        RETURN false; -- Throttled
    END IF;
    
EXCEPTION
    WHEN OTHERS THEN
        -- If throttle check fails, allow action (fail open for user experience)
        RETURN true;
END;
$$;

-- BUG FIX 5: Atomic XP award function to prevent corruption
CREATE OR REPLACE FUNCTION public.award_xp_atomic(
    user_uuid UUID,
    xp_amount INTEGER,
    source_description TEXT DEFAULT 'Unknown'
)
RETURNS TABLE(
    success BOOLEAN,
    new_total_xp INTEGER,
    level_up_occurred BOOLEAN,
    new_level INTEGER,
    error_message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    old_xp INTEGER;
    new_xp INTEGER;
    old_level INTEGER;
    new_level_info RECORD;
    level_changed BOOLEAN := false;
BEGIN
    -- Input validation
    IF user_uuid IS NULL OR xp_amount IS NULL THEN
        RETURN QUERY SELECT false, 0, false, 0, 'Invalid parameters';
        RETURN;
    END IF;
    
    -- Prevent negative XP awards (but allow XP removal)
    IF xp_amount = 0 THEN
        RETURN QUERY SELECT false, 0, false, 0, 'Zero XP amount not allowed';
        RETURN;
    END IF;

    BEGIN
        -- Get current XP and level in atomic operation
        SELECT total_xp, COALESCE(level, 0)
        INTO old_xp, old_level
        FROM public.user_progress up
        LEFT JOIN public.profiles p ON p.id = up.user_id
        WHERE up.user_id = user_uuid
        FOR UPDATE; -- Lock row to prevent race conditions
        
        IF old_xp IS NULL THEN
            RETURN QUERY SELECT false, 0, false, 0, 'User not found';
            RETURN;
        END IF;
        
        -- Calculate new XP (ensure it doesn't go negative)
        new_xp := GREATEST(old_xp + xp_amount, 0);
        
        -- Update XP atomically
        UPDATE public.user_progress
        SET total_xp = new_xp, updated_at = NOW()
        WHERE user_id = user_uuid;
        
        -- Check for level up by calling our level update function
        PERFORM public.update_user_level(user_uuid, new_xp);
        
        -- Get new level to check if level up occurred
        SELECT level INTO new_level_info
        FROM public.profiles
        WHERE id = user_uuid;
        
        level_changed := new_level_info.level > old_level;
        
        -- Log XP award for audit trail (only if table exists)
        BEGIN
            INSERT INTO public.xp_award_log (
                user_id, xp_amount, source_description, 
                old_xp, new_xp, awarded_at
            ) VALUES (
                user_uuid, xp_amount, source_description,
                old_xp, new_xp, NOW()
            );
        EXCEPTION
            WHEN undefined_table THEN
                -- Table doesn't exist yet, skip logging
                NULL;
        END;
        
        RETURN QUERY SELECT 
            true, 
            new_xp, 
            level_changed, 
            COALESCE(new_level_info.level, 0),
            'XP awarded successfully';
            
    EXCEPTION
        WHEN OTHERS THEN
            RETURN QUERY SELECT false, 0, false, 0, 'Database error: ' || SQLERRM;
    END;
END;
$$;

-- Create XP award log table for audit trail
CREATE TABLE IF NOT EXISTS public.xp_award_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    xp_amount INTEGER NOT NULL,
    source_description TEXT,
    old_xp INTEGER,
    new_xp INTEGER,
    awarded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_xp_award_log_user_date 
ON public.xp_award_log (user_id, awarded_at);

-- RLS for XP award log
ALTER TABLE public.xp_award_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_can_view_own_xp_log" ON public.xp_award_log
FOR SELECT USING (auth.uid() = user_id);

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.update_daily_streak_safe(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.unlock_achievement_safe(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_action_throttle(UUID, TEXT, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.award_xp_atomic(UUID, INTEGER, TEXT) TO authenticated;
GRANT SELECT ON public.xp_award_log TO authenticated;
