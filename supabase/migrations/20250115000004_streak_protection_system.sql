-- EPIC 2, Feature 2.1: Streak Shields & Freezes
-- This migration implements the streak protection system

-- Add streak freeze capability to user_progress
ALTER TABLE public.user_progress
ADD COLUMN IF NOT EXISTS streak_frozen_until TIMESTAMPTZ;

-- Create a table to track streak protection events for analytics
CREATE TABLE IF NOT EXISTS public.streak_protection_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL CHECK (event_type IN ('SHIELD_USED', 'FREEZE_ACTIVATED', 'FREEZE_EXPIRED')),
    streak_value_protected INT NOT NULL,
    protection_source TEXT NOT NULL, -- 'STELLAR_FLARE', 'PURCHASE', 'ACHIEVEMENT'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ
);

-- Enable RLS on new table
ALTER TABLE public.streak_protection_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies for streak protection events
CREATE POLICY "Users can view own protection events" ON public.streak_protection_events
FOR SELECT USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_streak_protection_user_id ON public.streak_protection_events(user_id);
CREATE INDEX IF NOT EXISTS idx_streak_protection_type ON public.streak_protection_events(user_id, event_type);

-- Function to activate a streak freeze (consumes streak shields)
CREATE OR REPLACE FUNCTION public.activate_streak_freeze(
    user_uuid UUID,
    freeze_duration_hours INT DEFAULT 24
)
RETURNS TABLE(success BOOLEAN, message TEXT, freeze_until TIMESTAMPTZ)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_shields INT;
    current_streak INT;
    freeze_end TIMESTAMPTZ;
BEGIN
    -- Get current shields and streak
    SELECT streak_shields, daily_streak INTO current_shields, current_streak
    FROM public.user_progress
    WHERE user_id = user_uuid;
    
    -- Check if user has shields
    IF current_shields IS NULL OR current_shields < 1 THEN
        RETURN QUERY SELECT FALSE, 'No streak shields available'::TEXT, NULL::TIMESTAMPTZ;
        RETURN;
    END IF;
    
    -- Check if user has a streak worth protecting
    IF current_streak IS NULL OR current_streak < 1 THEN
        RETURN QUERY SELECT FALSE, 'No active streak to protect'::TEXT, NULL::TIMESTAMPTZ;
        RETURN;
    END IF;
    
    -- Calculate freeze end time
    freeze_end := NOW() + (freeze_duration_hours || ' hours')::INTERVAL;
    
    -- Consume one shield and activate freeze
    UPDATE public.user_progress
    SET 
        streak_shields = streak_shields - 1,
        streak_frozen_until = freeze_end,
        updated_at = NOW()
    WHERE user_id = user_uuid;
    
    -- Log the protection event
    INSERT INTO public.streak_protection_events (
        user_id, 
        event_type, 
        streak_value_protected, 
        protection_source,
        expires_at
    ) VALUES (
        user_uuid, 
        'FREEZE_ACTIVATED', 
        current_streak, 
        'MANUAL_ACTIVATION',
        freeze_end
    );
    
    RETURN QUERY SELECT TRUE, 'Streak freeze activated successfully'::TEXT, freeze_end;
END;
$$;

-- Function to check and use streak shield automatically during streak check
CREATE OR REPLACE FUNCTION public.check_and_protect_streak(user_uuid UUID)
RETURNS TABLE(streak_protected BOOLEAN, protection_method TEXT, message TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_shields INT;
    current_streak INT;
    freeze_until TIMESTAMPTZ;
    is_frozen BOOLEAN := FALSE;
BEGIN
    -- Get current user progress
    SELECT streak_shields, daily_streak, streak_frozen_until 
    INTO current_shields, current_streak, freeze_until
    FROM public.user_progress
    WHERE user_id = user_uuid;
    
    -- Check if streak is currently frozen
    IF freeze_until IS NOT NULL AND freeze_until > NOW() THEN
        is_frozen := TRUE;
        RETURN QUERY SELECT TRUE, 'FREEZE_ACTIVE'::TEXT, 'Streak is protected by active freeze'::TEXT;
        RETURN;
    END IF;
    
    -- If freeze expired, clear it
    IF freeze_until IS NOT NULL AND freeze_until <= NOW() THEN
        UPDATE public.user_progress
        SET streak_frozen_until = NULL
        WHERE user_id = user_uuid;
        
        -- Log freeze expiration
        INSERT INTO public.streak_protection_events (
            user_id, event_type, streak_value_protected, protection_source
        ) VALUES (
            user_uuid, 'FREEZE_EXPIRED', current_streak, 'AUTO_EXPIRY'
        );
    END IF;
    
    -- Check if we should auto-use a shield
    IF current_shields > 0 AND current_streak > 3 THEN -- Only protect streaks of 4+ days
        -- Use one shield
        UPDATE public.user_progress
        SET streak_shields = streak_shields - 1,
            updated_at = NOW()
        WHERE user_id = user_uuid;
        
        -- Log shield usage
        INSERT INTO public.streak_protection_events (
            user_id, event_type, streak_value_protected, protection_source
        ) VALUES (
            user_uuid, 'SHIELD_USED', current_streak, 'AUTO_PROTECTION'
        );
        
        RETURN QUERY SELECT TRUE, 'SHIELD_USED'::TEXT, 'Streak shield automatically protected your streak'::TEXT;
        RETURN;
    END IF;
    
    -- No protection available or needed
    RETURN QUERY SELECT FALSE, 'NO_PROTECTION'::TEXT, 'No streak protection available'::TEXT;
END;
$$;

-- Function to get user's streak protection status
CREATE OR REPLACE FUNCTION public.get_streak_protection_status(user_uuid UUID)
RETURNS TABLE(
    shields_available INT,
    is_frozen BOOLEAN,
    freeze_expires_at TIMESTAMPTZ,
    current_streak INT,
    protection_events_count INT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        up.streak_shields,
        (up.streak_frozen_until IS NOT NULL AND up.streak_frozen_until > NOW()) as is_frozen,
        up.streak_frozen_until,
        up.daily_streak,
        (SELECT COUNT(*)::INT FROM public.streak_protection_events spe WHERE spe.user_id = user_uuid)
    FROM public.user_progress up
    WHERE up.user_id = user_uuid;
END;
$$;

-- Enhanced daily streak reset function with protection logic
CREATE OR REPLACE FUNCTION public.reset_user_streaks_with_protection()
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    users_processed INT := 0;
    user_record RECORD;
    protection_result RECORD;
BEGIN
    -- Process each user who hasn't been active today
    FOR user_record IN 
        SELECT user_id, daily_streak, last_activity_date, streak_frozen_until
        FROM public.user_progress
        WHERE last_activity_date < CURRENT_DATE
        AND daily_streak > 0
    LOOP
        -- Check if streak should be protected
        SELECT * INTO protection_result
        FROM public.check_and_protect_streak(user_record.user_id);
        
        -- If not protected, reset the streak
        IF NOT protection_result.streak_protected THEN
            UPDATE public.user_progress
            SET daily_streak = 0,
                updated_at = NOW()
            WHERE user_id = user_record.user_id;
        END IF;
        
        users_processed := users_processed + 1;
    END LOOP;
    
    RETURN users_processed;
END;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.activate_streak_freeze(UUID, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_and_protect_streak(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_streak_protection_status(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reset_user_streaks_with_protection() TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE public.streak_protection_events IS 'Tracks when and how user streaks are protected via shields or freezes';
COMMENT ON FUNCTION public.activate_streak_freeze(UUID, INT) IS 'Manually activates a streak freeze using available streak shields';
COMMENT ON FUNCTION public.check_and_protect_streak(UUID) IS 'Automatically checks and applies streak protection when needed';
COMMENT ON FUNCTION public.get_streak_protection_status(UUID) IS 'Returns comprehensive streak protection status for a user';
COMMENT ON FUNCTION public.reset_user_streaks_with_protection() IS 'Daily cron job function that resets streaks while respecting protection';
