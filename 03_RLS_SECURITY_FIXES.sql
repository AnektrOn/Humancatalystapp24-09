-- ========================================
-- RLS SECURITY POLICY FIXES
-- ========================================
-- Part 1 of Comprehensive Audit: Row Level Security Improvements

-- SECURITY ISSUE 1: Too permissive policies on user_progress
-- Current issue: Some policies may allow data leaks

-- Drop existing potentially problematic policies
DROP POLICY IF EXISTS "Users can view their own progress" ON public.user_progress;
DROP POLICY IF EXISTS "Users can update their own progress" ON public.user_progress;
DROP POLICY IF EXISTS "Users can insert their own progress" ON public.user_progress;

-- Create secure, specific policies
CREATE POLICY "user_progress_select_own" ON public.user_progress
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "user_progress_insert_own" ON public.user_progress
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_progress_update_own" ON public.user_progress
FOR UPDATE USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- SECURITY ISSUE 2: Habit logs need stricter policies
DROP POLICY IF EXISTS "Users can view their own habit logs" ON public.habit_logs;
DROP POLICY IF EXISTS "Users can insert their own habit logs" ON public.habit_logs;
DROP POLICY IF EXISTS "Users can update their own habit logs" ON public.habit_logs;

CREATE POLICY "habit_logs_select_own" ON public.habit_logs
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "habit_logs_insert_own" ON public.habit_logs
FOR INSERT WITH CHECK (auth.uid() = user_id AND habit_id IN (
    SELECT id FROM public.habits WHERE user_id = auth.uid()
));

CREATE POLICY "habit_logs_update_own" ON public.habit_logs
FOR UPDATE USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- SECURITY ISSUE 3: Video watching sessions need user isolation
DROP POLICY IF EXISTS "Users can view their own video sessions" ON public.video_watching_sessions;
DROP POLICY IF EXISTS "Users can insert video sessions" ON public.video_watching_sessions;

CREATE POLICY "video_sessions_select_own" ON public.video_watching_sessions
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "video_sessions_insert_own" ON public.video_watching_sessions
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- No UPDATE allowed on video sessions for data integrity
CREATE POLICY "video_sessions_no_update" ON public.video_watching_sessions
FOR UPDATE USING (false);

-- SECURITY ISSUE 4: Posts visibility needs refinement
DROP POLICY IF EXISTS "Posts are viewable by everyone" ON public.posts;
DROP POLICY IF EXISTS "Users can insert their own posts" ON public.posts;
DROP POLICY IF EXISTS "Users can update their own posts" ON public.posts;

-- Only published posts visible to all, drafts only to owner
CREATE POLICY "posts_select_published" ON public.posts
FOR SELECT USING (
    is_published = true OR auth.uid() = user_id
);

CREATE POLICY "posts_insert_own" ON public.posts
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "posts_update_own" ON public.posts
FOR UPDATE USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "posts_delete_own" ON public.posts
FOR DELETE USING (auth.uid() = user_id);

-- SECURITY ISSUE 5: User achievements should be read-only via triggers
DROP POLICY IF EXISTS "Users can view their achievements" ON public.user_achievements;
DROP POLICY IF EXISTS "Users can insert achievements" ON public.user_achievements;

-- Only create policy if table exists
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_achievements') THEN
        -- Drop policy if exists, then create
        EXECUTE 'DROP POLICY IF EXISTS "user_achievements_select_own" ON public.user_achievements';
        EXECUTE 'CREATE POLICY "user_achievements_select_own" ON public.user_achievements FOR SELECT USING (auth.uid() = user_id)';
    END IF;
END $$;

-- Only allow system to insert achievements (via functions)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_achievements') THEN
        EXECUTE 'DROP POLICY IF EXISTS "user_achievements_system_insert" ON public.user_achievements';
        EXECUTE 'CREATE POLICY "user_achievements_system_insert" ON public.user_achievements FOR INSERT WITH CHECK (false)'; -- Will be overridden by SECURITY DEFINER functions
    END IF;
END $$;

-- SECURITY ISSUE 6: Global events should be read-only for users
DROP POLICY IF EXISTS "Anyone can view active global events" ON public.global_events;

CREATE POLICY "global_events_select_active" ON public.global_events
FOR SELECT USING (is_active = true AND (expires_at IS NULL OR expires_at > NOW()));

-- No direct INSERT/UPDATE/DELETE for users on global_events
CREATE POLICY "global_events_no_user_modifications" ON public.global_events
FOR ALL USING (false);

-- SECURITY ISSUE 7: User event contributions need validation
DROP POLICY IF EXISTS "Users can view own contributions" ON public.user_event_contributions;
DROP POLICY IF EXISTS "Users can insert own contributions" ON public.user_event_contributions;
DROP POLICY IF EXISTS "Users can update own contributions" ON public.user_event_contributions;

CREATE POLICY "event_contributions_select_own" ON public.user_event_contributions
FOR SELECT USING (auth.uid() = user_id);

-- Only allow contributions via functions (prevents cheating)
CREATE POLICY "event_contributions_function_only" ON public.user_event_contributions
FOR INSERT WITH CHECK (false); -- Only via SECURITY DEFINER functions

CREATE POLICY "event_contributions_function_update" ON public.user_event_contributions
FOR UPDATE USING (false); -- Only via SECURITY DEFINER functions

-- SECURITY ISSUE 8: Strengthen profile policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

-- Profiles visible to authenticated users only
CREATE POLICY "profiles_select_authenticated" ON public.profiles
FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "profiles_insert_own" ON public.profiles
FOR INSERT WITH CHECK (auth.uid() = id);

-- Users can only update specific fields of their own profile
CREATE POLICY "profiles_update_own_safe_fields" ON public.profiles
FOR UPDATE USING (auth.uid() = id)
WITH CHECK (
    auth.uid() = id 
    -- Prevent users from modifying critical system fields
    AND OLD.level = NEW.level  -- Level only via system functions
    AND OLD.title = NEW.title  -- Title only via system functions
);

-- SECURITY ISSUE 9: Add missing table protections
-- Ensure all tables have RLS enabled
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_watching_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_event_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- SECURITY ISSUE 10: Create audit logging for sensitive operations
CREATE TABLE IF NOT EXISTS public.security_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    action TEXT NOT NULL,
    table_name TEXT NOT NULL,
    old_values JSONB,
    new_values JSONB,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT
);

-- RLS for audit log (only admins can view)
ALTER TABLE public.security_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "audit_log_admin_only" ON public.security_audit_log
FOR ALL USING (
    auth.uid() IN (
        SELECT id FROM public.profiles 
        WHERE role = 'admin' OR role = 'teacher'
    )
);

-- Create audit trigger function
CREATE OR REPLACE FUNCTION public.audit_sensitive_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Log sensitive changes
    INSERT INTO public.security_audit_log (
        user_id, action, table_name, old_values, new_values
    ) VALUES (
        auth.uid(),
        TG_OP,
        TG_TABLE_NAME,
        CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(OLD) END,
        CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE to_jsonb(NEW) END
    );
    
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END;
$$;

-- Add audit triggers to sensitive tables
DROP TRIGGER IF EXISTS audit_user_progress ON public.user_progress;
CREATE TRIGGER audit_user_progress
    AFTER INSERT OR UPDATE OR DELETE ON public.user_progress
    FOR EACH ROW EXECUTE FUNCTION public.audit_sensitive_changes();

DROP TRIGGER IF EXISTS audit_profiles ON public.profiles;
CREATE TRIGGER audit_profiles
    AFTER UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.audit_sensitive_changes();

-- Grant necessary permissions
GRANT SELECT ON public.security_audit_log TO authenticated;
GRANT EXECUTE ON FUNCTION public.audit_sensitive_changes() TO authenticated;
