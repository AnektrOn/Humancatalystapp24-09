-- Create PostgreSQL function and trigger for automatic level updates
-- This function will be called whenever a user's XP changes

-- 1. Create function to update user level based on XP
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
    -- Get the user's current level and title from profiles
    SELECT level, title INTO current_level, current_title
    FROM public.profiles
    WHERE id = user_id;
    
    -- If user doesn't exist in profiles, create a basic profile
    IF current_level IS NULL THEN
        INSERT INTO public.profiles (id, level, title)
        VALUES (user_id, 0, 'Uninitiated')
        ON CONFLICT (id) DO UPDATE SET
            level = EXCLUDED.level,
            title = EXCLUDED.title;
        current_level := 0;
        current_title := 'Uninitiated';
    END IF;
    
    -- Calculate new level based on XP thresholds
    -- Find the highest level the user has achieved
    SELECT level, title INTO new_level, new_title
    FROM public.level_thresholds
    WHERE xp_threshold <= new_total_xp
    ORDER BY level DESC
    LIMIT 1;
    
    -- If no level found (shouldn't happen), default to level 0
    IF new_level IS NULL THEN
        new_level := 0;
        new_title := 'Uninitiated';
    END IF;
    
    -- Only update if the new level is higher than current level
    IF new_level > current_level THEN
        UPDATE public.profiles
        SET 
            level = new_level,
            title = new_title,
            updated_at = NOW()
        WHERE id = user_id;
        
        -- Log the level up (optional - for debugging/analytics)
        RAISE NOTICE 'User % leveled up from % (%) to % (%)', 
            user_id, current_level, current_title, new_level, new_title;
    END IF;
END;
$$;

-- 2. Create trigger function that calls update_user_level when XP changes
CREATE OR REPLACE FUNCTION public.trigger_update_user_level()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Call the level update function with the user's new XP
    PERFORM public.update_user_level(NEW.user_id, NEW.total_xp);
    RETURN NEW;
END;
$$;

-- 3. Create trigger on user_progress table for total_xp updates
DROP TRIGGER IF EXISTS trigger_user_level_update ON public.user_progress;
CREATE TRIGGER trigger_user_level_update
    AFTER INSERT OR UPDATE OF total_xp ON public.user_progress
    FOR EACH ROW
    EXECUTE FUNCTION public.trigger_update_user_level();

-- 4. Create a manual function to recalculate levels for all existing users
CREATE OR REPLACE FUNCTION public.recalculate_all_user_levels()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_record RECORD;
    updated_count INTEGER := 0;
BEGIN
    -- Loop through all users with XP data and update their levels
    FOR user_record IN 
        SELECT user_id, total_xp 
        FROM public.user_progress 
        WHERE total_xp IS NOT NULL
    LOOP
        PERFORM public.update_user_level(user_record.user_id, user_record.total_xp);
        updated_count := updated_count + 1;
    END LOOP;
    
    RETURN updated_count;
END;
$$;

-- 5. Add RPC function to allow frontend to trigger level updates manually
CREATE OR REPLACE FUNCTION public.update_my_level()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_xp INTEGER;
BEGIN
    -- Get the current user's XP
    SELECT total_xp INTO user_xp
    FROM public.user_progress
    WHERE user_id = auth.uid();
    
    -- Update their level if XP exists
    IF user_xp IS NOT NULL THEN
        PERFORM public.update_user_level(auth.uid(), user_xp);
    END IF;
END;
$$;

-- 6. Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.update_user_level(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.recalculate_all_user_levels() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_my_level() TO authenticated;

-- 7. Add comments for documentation
COMMENT ON FUNCTION public.update_user_level(UUID, INTEGER) IS 'Updates a user level and title based on their total XP';
COMMENT ON FUNCTION public.trigger_update_user_level() IS 'Trigger function that automatically updates user level when XP changes';
COMMENT ON FUNCTION public.recalculate_all_user_levels() IS 'Recalculates levels for all existing users (admin function)';
COMMENT ON FUNCTION public.update_my_level() IS 'Allows authenticated users to manually trigger their level update';

-- 8. Run initial calculation for existing users (optional - run this manually if needed)
-- SELECT public.recalculate_all_user_levels();
