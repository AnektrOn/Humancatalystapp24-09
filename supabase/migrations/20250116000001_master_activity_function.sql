-- Master Activity Recording Function
-- This migration creates the centralized function for recording ALL user activities
-- Ensures transactional consistency across XP awarding, level updates, skill updates, and global events

-- Master function to record user activity and handle all related updates
CREATE OR REPLACE FUNCTION public.record_user_activity(
    p_user_id UUID,
    p_activity_type TEXT,
    p_xp_amount INTEGER DEFAULT 0,
    p_activity_data JSONB DEFAULT '{}'::JSONB,
    p_skill_school TEXT DEFAULT NULL
)
RETURNS TABLE(
    success BOOLEAN,
    xp_awarded INTEGER,
    level_gained BOOLEAN,
    new_level INTEGER,
    new_title TEXT,
    fragments_awarded JSONB,
    global_events_contributed INTEGER,
    error_message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_progress RECORD;
    old_total_xp INTEGER := 0;
    new_total_xp INTEGER := 0;
    old_level INTEGER := 0;
    new_level_info RECORD;
    level_changed BOOLEAN := FALSE;
    fragments_result JSONB := '[]'::JSONB;
    events_contributed INTEGER := 0;
    fragment_record RECORD;
BEGIN
    -- Input validation
    IF p_user_id IS NULL THEN
        RETURN QUERY SELECT FALSE, 0, FALSE, 0, NULL::TEXT, '[]'::JSONB, 0, 'User ID cannot be null';
        RETURN;
    END IF;
    
    IF p_activity_type IS NULL OR p_activity_type = '' THEN
        RETURN QUERY SELECT FALSE, 0, FALSE, 0, NULL::TEXT, '[]'::JSONB, 0, 'Activity type cannot be empty';
        RETURN;
    END IF;
    
    -- Start transaction block for consistency
    BEGIN
        -- Get current user progress (create if doesn't exist)
        SELECT * INTO current_progress 
        FROM public.user_progress 
        WHERE user_id = p_user_id;
        
        IF NOT FOUND THEN
            -- Create initial progress record
            INSERT INTO public.user_progress (
                user_id, 
                total_xp, 
                daily_streak, 
                lessons_completed, 
                chapters_completed, 
                courses_completed, 
                quizzes_completed,
                last_activity_date
            )
            VALUES (
                p_user_id, 
                0, 
                0, 
                '[]'::JSONB, 
                '[]'::JSONB, 
                '[]'::JSONB, 
                '[]'::JSONB,
                NOW()
            )
            RETURNING * INTO current_progress;
        END IF;
        
        old_total_xp := COALESCE(current_progress.total_xp, 0);
        new_total_xp := old_total_xp + GREATEST(p_xp_amount, 0);
        
        -- Get current level for comparison
        SELECT level INTO old_level 
        FROM public.profiles 
        WHERE id = p_user_id;
        old_level := COALESCE(old_level, 0);
        
        -- Update user progress with new XP and activity timestamp
        UPDATE public.user_progress 
        SET 
            total_xp = new_total_xp,
            last_activity_date = NOW(),
            updated_at = NOW(),
            -- Update activity-specific arrays based on type
            lessons_completed = CASE 
                WHEN p_activity_type = 'lesson' AND p_activity_data ? 'lesson_id' 
                THEN lessons_completed || jsonb_build_array(p_activity_data->>'lesson_id')
                ELSE lessons_completed 
            END,
            chapters_completed = CASE 
                WHEN p_activity_type = 'chapter' AND p_activity_data ? 'chapter_id' 
                THEN chapters_completed || jsonb_build_array(p_activity_data->>'chapter_id')
                ELSE chapters_completed 
            END,
            courses_completed = CASE 
                WHEN p_activity_type = 'course' AND p_activity_data ? 'course_id' 
                THEN courses_completed || jsonb_build_array(p_activity_data->>'course_id')
                ELSE courses_completed 
            END,
            quizzes_completed = CASE 
                WHEN p_activity_type = 'quiz' AND p_activity_data ? 'quiz_id' 
                THEN quizzes_completed || jsonb_build_array(p_activity_data->>'quiz_id')
                ELSE quizzes_completed 
            END,
            -- Update streak for specific activities
            daily_streak = CASE 
                WHEN p_activity_type IN ('lesson', 'habit', 'quiz') 
                    AND DATE(last_activity_date) < CURRENT_DATE 
                THEN daily_streak + 1
                WHEN p_activity_type IN ('lesson', 'habit', 'quiz') 
                    AND DATE(last_activity_date) = CURRENT_DATE 
                THEN daily_streak
                ELSE daily_streak 
            END
        WHERE user_id = p_user_id;
        
        -- Update level if XP was awarded (this will trigger the level update function)
        IF p_xp_amount > 0 THEN
            PERFORM public.update_user_level(p_user_id, new_total_xp);
            
            -- Check if level changed
            SELECT level, title INTO new_level_info 
            FROM public.profiles 
            WHERE id = p_user_id;
            
            IF new_level_info.level > old_level THEN
                level_changed := TRUE;
            END IF;
        END IF;
        
        -- Award data fragments if function exists
        IF p_skill_school IS NOT NULL THEN
            -- Check if fragments function exists
            BEGIN
                FOR fragment_record IN 
                    SELECT * FROM public.award_data_fragments(p_user_id, p_activity_type, p_skill_school)
                LOOP
                    fragments_result := fragments_result || jsonb_build_object(
                        'type', fragment_record.fragment_type,
                        'quantity', fragment_record.quantity
                    );
                END LOOP;
            EXCEPTION 
                WHEN undefined_function THEN
                    -- Function doesn't exist, skip fragments
                    NULL;
            END;
        END IF;
        
        -- Contribute to global events if function exists
        BEGIN
            SELECT public.award_xp_with_global_contribution(p_user_id, p_xp_amount, p_activity_type) INTO events_contributed;
        EXCEPTION 
            WHEN undefined_function THEN
                -- Function doesn't exist, skip global events
                events_contributed := 0;
        END;
        
        -- Update user skills if applicable and function exists
        IF p_skill_school IS NOT NULL AND p_xp_amount > 0 THEN
            BEGIN
                -- This would call a skill update function if it exists
                -- PERFORM public.update_user_skill_xp(p_user_id, p_skill_school, p_xp_amount);
                NULL; -- Placeholder for now
            EXCEPTION 
                WHEN undefined_function THEN
                    -- Function doesn't exist, skip skill updates
                    NULL;
            END;
        END IF;
        
        -- Return success with details
        RETURN QUERY SELECT 
            TRUE, 
            p_xp_amount, 
            level_changed, 
            COALESCE(new_level_info.level, old_level), 
            new_level_info.title,
            fragments_result,
            events_contributed,
            NULL::TEXT;
            
    EXCEPTION 
        WHEN OTHERS THEN
            -- Return error details
            RETURN QUERY SELECT 
                FALSE, 
                0, 
                FALSE, 
                old_level, 
                NULL::TEXT,
                '[]'::JSONB,
                0,
                SQLERRM;
    END;
END;
$$;

-- Create a simpler RPC function for frontend calls
CREATE OR REPLACE FUNCTION public.record_activity(
    activity_type TEXT,
    xp_amount INTEGER DEFAULT 0,
    activity_data JSONB DEFAULT '{}'::JSONB,
    skill_school TEXT DEFAULT NULL
)
RETURNS TABLE(
    success BOOLEAN,
    xp_awarded INTEGER,
    level_gained BOOLEAN,
    new_level INTEGER,
    new_title TEXT,
    message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result_record RECORD;
BEGIN
    -- Ensure user is authenticated
    IF auth.uid() IS NULL THEN
        RETURN QUERY SELECT FALSE, 0, FALSE, 0, NULL::TEXT, 'User not authenticated';
        RETURN;
    END IF;
    
    -- Call the master function
    SELECT * INTO result_record 
    FROM public.record_user_activity(
        auth.uid(), 
        activity_type, 
        xp_amount, 
        activity_data, 
        skill_school
    );
    
    -- Return simplified result
    RETURN QUERY SELECT 
        result_record.success,
        result_record.xp_awarded,
        result_record.level_gained,
        result_record.new_level,
        result_record.new_title,
        CASE 
            WHEN result_record.success THEN 
                CASE 
                    WHEN result_record.level_gained THEN 
                        format('Gained %s XP and leveled up to %s (%s)!', result_record.xp_awarded, result_record.new_level, result_record.new_title)
                    WHEN result_record.xp_awarded > 0 THEN 
                        format('Gained %s XP!', result_record.xp_awarded)
                    ELSE 
                        'Activity recorded successfully!'
                END
            ELSE 
                result_record.error_message
        END;
END;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.record_user_activity(UUID, TEXT, INTEGER, JSONB, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_activity(TEXT, INTEGER, JSONB, TEXT) TO authenticated;

-- Add helpful comments
COMMENT ON FUNCTION public.record_user_activity(UUID, TEXT, INTEGER, JSONB, TEXT) 
IS 'Master function for recording all user activities with transactional consistency across XP, levels, skills, fragments, and global events';

COMMENT ON FUNCTION public.record_activity(TEXT, INTEGER, JSONB, TEXT) 
IS 'Simplified RPC function for frontend to record user activities with current authenticated user';

-- Examples of how to use:
-- SELECT * FROM public.record_activity('lesson', 50, '{"lesson_id": "123", "course_id": "456"}', 'programming');
-- SELECT * FROM public.record_activity('habit', 10, '{"habit_name": "exercise"}');
-- SELECT * FROM public.record_activity('quiz', 25, '{"quiz_id": "789", "score": 85}');
