-- Create missing RPC functions needed by DashboardContext
-- These are simplified versions that will work immediately

-- Function to get videos watched count (simplified version)
CREATE OR REPLACE FUNCTION public.get_videos_watched_count(user_uuid UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Return a count based on lessons completed for now
    -- This can be enhanced later with actual video tracking
    RETURN (
        SELECT COALESCE(jsonb_array_length(lessons_completed), 0)
        FROM public.user_progress 
        WHERE user_id = user_uuid
    );
EXCEPTION 
    WHEN OTHERS THEN
        RETURN 0;
END;
$$;

-- Function to get habits done count (simplified version)
CREATE OR REPLACE FUNCTION public.get_habits_done_count(user_uuid UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Return a count based on daily streak for now
    -- This can be enhanced later with actual habit tracking
    RETURN (
        SELECT COALESCE(daily_streak * 2, 0)
        FROM public.user_progress 
        WHERE user_id = user_uuid
    );
EXCEPTION 
    WHEN OTHERS THEN
        RETURN 0;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.get_videos_watched_count(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_habits_done_count(UUID) TO authenticated;
