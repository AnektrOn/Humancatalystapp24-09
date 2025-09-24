-- EPIC 3, Feature 3.1: The "Rival" System
-- This migration implements the personal competition rival system

-- Add rival tracking to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS current_rival_id UUID REFERENCES public.profiles(id);

-- Add weekly XP tracking to user_progress table
ALTER TABLE public.user_progress
ADD COLUMN IF NOT EXISTS weekly_xp INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_weekly_reset TIMESTAMPTZ DEFAULT NOW();

-- Create table to track rival history and matchups
CREATE TABLE IF NOT EXISTS public.rival_matchups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    rival_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    week_start TIMESTAMPTZ NOT NULL,
    week_end TIMESTAMPTZ NOT NULL,
    user_weekly_xp INT DEFAULT 0,
    rival_weekly_xp INT DEFAULT 0,
    winner_id UUID REFERENCES public.profiles(id),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, week_start)
);

-- Enable RLS on new table
ALTER TABLE public.rival_matchups ENABLE ROW LEVEL SECURITY;

-- RLS Policies for rival_matchups
CREATE POLICY "Users can view own matchups" ON public.rival_matchups
FOR SELECT USING (auth.uid() = user_id OR auth.uid() = rival_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_rival ON public.profiles(current_rival_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_weekly ON public.user_progress(user_id, weekly_xp);
CREATE INDEX IF NOT EXISTS idx_rival_matchups_active ON public.rival_matchups(user_id, is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_rival_matchups_week ON public.rival_matchups(week_start, week_end);

-- Function to find suitable rival for a user
CREATE OR REPLACE FUNCTION public.find_suitable_rival(target_user_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    target_level INT;
    target_total_xp INT;
    potential_rival_id UUID;
BEGIN
    -- Get target user's level and XP
    SELECT p.level, up.total_xp 
    INTO target_level, target_total_xp
    FROM public.profiles p
    JOIN public.user_progress up ON p.id = up.user_id
    WHERE p.id = target_user_id;
    
    -- Find a rival who is slightly ahead (same level or 1 level higher, with more XP)
    SELECT p.id INTO potential_rival_id
    FROM public.profiles p
    JOIN public.user_progress up ON p.id = up.user_id
    WHERE p.id != target_user_id
    AND p.id != (SELECT current_rival_id FROM public.profiles WHERE id = target_user_id) -- Don't reassign same rival
    AND (
        -- Same level but more XP
        (p.level = target_level AND up.total_xp > target_total_xp)
        OR 
        -- Next level with reasonable XP difference (within 50% of target's XP)
        (p.level = target_level + 1 AND up.total_xp <= target_total_xp * 1.5)
    )
    AND p.current_rival_id IS NULL -- Prefer users without rivals
    ORDER BY 
        CASE WHEN p.current_rival_id IS NULL THEN 0 ELSE 1 END, -- Prioritize users without rivals
        ABS(up.total_xp - target_total_xp) -- Closest XP match
    LIMIT 1;
    
    -- If no ideal rival found, find any user in similar level range
    IF potential_rival_id IS NULL THEN
        SELECT p.id INTO potential_rival_id
        FROM public.profiles p
        JOIN public.user_progress up ON p.id = up.user_id
        WHERE p.id != target_user_id
        AND p.level BETWEEN target_level - 1 AND target_level + 2
        AND p.id != (SELECT current_rival_id FROM public.profiles WHERE id = target_user_id)
        ORDER BY RANDOM()
        LIMIT 1;
    END IF;
    
    RETURN potential_rival_id;
END;
$$;

-- Function to assign rivals for all users
CREATE OR REPLACE FUNCTION public.assign_weekly_rivals()
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_record RECORD;
    assigned_rival_id UUID;
    users_processed INT := 0;
    week_start TIMESTAMPTZ;
    week_end TIMESTAMPTZ;
BEGIN
    -- Calculate week boundaries (Monday to Sunday)
    week_start := date_trunc('week', NOW());
    week_end := week_start + INTERVAL '7 days';
    
    -- Process users who don't have active rivals or need new matchups
    FOR user_record IN 
        SELECT p.id, p.current_rival_id, up.weekly_xp
        FROM public.profiles p
        JOIN public.user_progress up ON p.id = up.user_id
        WHERE p.current_rival_id IS NULL 
        OR NOT EXISTS (
            SELECT 1 FROM public.rival_matchups rm 
            WHERE rm.user_id = p.id 
            AND rm.is_active = true 
            AND rm.week_start = week_start
        )
    LOOP
        -- Find a suitable rival
        SELECT public.find_suitable_rival(user_record.id) INTO assigned_rival_id;
        
        IF assigned_rival_id IS NOT NULL THEN
            -- Update user's rival
            UPDATE public.profiles
            SET current_rival_id = assigned_rival_id
            WHERE id = user_record.id;
            
            -- Create matchup record
            INSERT INTO public.rival_matchups (
                user_id, rival_id, week_start, week_end, user_weekly_xp, rival_weekly_xp
            ) VALUES (
                user_record.id, 
                assigned_rival_id, 
                week_start, 
                week_end,
                user_record.weekly_xp,
                (SELECT weekly_xp FROM public.user_progress WHERE user_id = assigned_rival_id)
            );
            
            users_processed := users_processed + 1;
        END IF;
    END LOOP;
    
    RETURN users_processed;
END;
$$;

-- Function to reset weekly XP for all users
CREATE OR REPLACE FUNCTION public.reset_weekly_xp()
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    users_reset INT := 0;
    week_start TIMESTAMPTZ;
    matchup_record RECORD;
BEGIN
    week_start := date_trunc('week', NOW());
    
    -- Close out previous week's matchups with winners
    FOR matchup_record IN 
        SELECT rm.id, rm.user_id, rm.rival_id, rm.user_weekly_xp, rm.rival_weekly_xp
        FROM public.rival_matchups rm
        WHERE rm.is_active = true
        AND rm.week_end <= NOW()
    LOOP
        -- Determine winner
        UPDATE public.rival_matchups
        SET 
            is_active = false,
            winner_id = CASE 
                WHEN matchup_record.user_weekly_xp > matchup_record.rival_weekly_xp THEN matchup_record.user_id
                WHEN matchup_record.rival_weekly_xp > matchup_record.user_weekly_xp THEN matchup_record.rival_id
                ELSE NULL -- Tie
            END
        WHERE id = matchup_record.id;
    END LOOP;
    
    -- Reset weekly XP for all users
    UPDATE public.user_progress
    SET 
        weekly_xp = 0,
        last_weekly_reset = week_start
    WHERE last_weekly_reset < week_start;
    
    GET DIAGNOSTICS users_reset = ROW_COUNT;
    
    RETURN users_reset;
END;
$$;

-- Function to get user's rival information
CREATE OR REPLACE FUNCTION public.get_user_rival_info(user_uuid UUID)
RETURNS TABLE(
    rival_id UUID,
    rival_display_name TEXT,
    rival_level INT,
    rival_title TEXT,
    user_weekly_xp INT,
    rival_weekly_xp INT,
    xp_difference INT,
    user_is_leading BOOLEAN,
    days_remaining INT,
    week_start TIMESTAMPTZ,
    week_end TIMESTAMPTZ,
    total_matchups INT,
    user_wins INT,
    rival_wins INT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_week_start TIMESTAMPTZ;
    current_week_end TIMESTAMPTZ;
BEGIN
    current_week_start := date_trunc('week', NOW());
    current_week_end := current_week_start + INTERVAL '7 days';
    
    RETURN QUERY
    SELECT 
        p.current_rival_id as rival_id,
        rp.display_name as rival_display_name,
        rp.level as rival_level,
        rp.title as rival_title,
        up.weekly_xp as user_weekly_xp,
        rup.weekly_xp as rival_weekly_xp,
        (up.weekly_xp - rup.weekly_xp) as xp_difference,
        (up.weekly_xp > rup.weekly_xp) as user_is_leading,
        EXTRACT(DAYS FROM (current_week_end - NOW()))::INT as days_remaining,
        current_week_start as week_start,
        current_week_end as week_end,
        COALESCE(total_count.total_matchups, 0) as total_matchups,
        COALESCE(user_win_count.user_wins, 0) as user_wins,
        COALESCE(rival_win_count.rival_wins, 0) as rival_wins
    FROM public.profiles p
    LEFT JOIN public.profiles rp ON p.current_rival_id = rp.id
    LEFT JOIN public.user_progress up ON p.id = up.user_id
    LEFT JOIN public.user_progress rup ON p.current_rival_id = rup.user_id
    LEFT JOIN (
        SELECT user_id, COUNT(*) as total_matchups
        FROM public.rival_matchups
        WHERE user_id = user_uuid OR rival_id = user_uuid
        GROUP BY user_id
    ) total_count ON total_count.user_id = user_uuid
    LEFT JOIN (
        SELECT user_id, COUNT(*) as user_wins
        FROM public.rival_matchups
        WHERE (user_id = user_uuid OR rival_id = user_uuid) AND winner_id = user_uuid
        GROUP BY user_id
    ) user_win_count ON user_win_count.user_id = user_uuid
    LEFT JOIN (
        SELECT rival_id, COUNT(*) as rival_wins
        FROM public.rival_matchups
        WHERE (user_id = user_uuid OR rival_id = user_uuid) AND winner_id != user_uuid AND winner_id IS NOT NULL
        GROUP BY rival_id
    ) rival_win_count ON rival_win_count.rival_id = p.current_rival_id
    WHERE p.id = user_uuid;
END;
$$;

-- Function to update weekly XP when user gains XP
CREATE OR REPLACE FUNCTION public.add_weekly_xp(user_uuid UUID, xp_amount INT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Update weekly XP
    UPDATE public.user_progress
    SET weekly_xp = weekly_xp + xp_amount,
        updated_at = NOW()
    WHERE user_id = user_uuid;
    
    -- Update current matchup with latest weekly XP
    UPDATE public.rival_matchups
    SET user_weekly_xp = (
        SELECT weekly_xp FROM public.user_progress WHERE user_id = user_uuid
    )
    WHERE user_id = user_uuid AND is_active = true;
    
    -- Also update rival's side of the matchup
    UPDATE public.rival_matchups
    SET rival_weekly_xp = (
        SELECT weekly_xp FROM public.user_progress WHERE user_id = user_uuid
    )
    WHERE rival_id = user_uuid AND is_active = true;
    
    RETURN true;
END;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.find_suitable_rival(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.assign_weekly_rivals() TO authenticated;
GRANT EXECUTE ON FUNCTION public.reset_weekly_xp() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_rival_info(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.add_weekly_xp(UUID, INT) TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE public.rival_matchups IS 'Tracks weekly competition matchups between users and their assigned rivals';
COMMENT ON FUNCTION public.find_suitable_rival(UUID) IS 'Finds an appropriate rival for a user based on level and XP similarity';
COMMENT ON FUNCTION public.assign_weekly_rivals() IS 'Weekly cron job to assign new rivals to all users';
COMMENT ON FUNCTION public.reset_weekly_xp() IS 'Resets weekly XP counters and closes previous week matchups';
COMMENT ON FUNCTION public.get_user_rival_info(UUID) IS 'Returns comprehensive rival competition information for a user';
COMMENT ON FUNCTION public.add_weekly_xp(UUID, INT) IS 'Updates weekly XP and associated matchup records when user gains XP';
