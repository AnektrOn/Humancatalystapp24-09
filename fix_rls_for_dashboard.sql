-- FIX RLS POLICIES FOR DASHBOARD ACCESS
-- This will allow the dashboard to access the existing comprehensive system

-- ========================================
-- 1. FIX PROFILES TABLE RLS
-- ========================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- Create proper policies
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid()::text = id::text);

CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT WITH CHECK (auth.uid()::text = id::text);

-- ========================================
-- 2. FIX USER_SKILLS TABLE RLS
-- ========================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own skills" ON user_skills;
DROP POLICY IF EXISTS "Users can update own skills" ON user_skills;
DROP POLICY IF EXISTS "Users can insert own skills" ON user_skills;

-- Create proper policies
CREATE POLICY "Users can view own skills" ON user_skills
    FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own skills" ON user_skills
    FOR UPDATE USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert own skills" ON user_skills
    FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

-- ========================================
-- 3. FIX HABIT_LOGS TABLE RLS
-- ========================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own habit logs" ON habit_logs;
DROP POLICY IF EXISTS "Users can update own habit logs" ON habit_logs;
DROP POLICY IF EXISTS "Users can insert own habit logs" ON habit_logs;

-- Create proper policies
CREATE POLICY "Users can view own habit logs" ON habit_logs
    FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own habit logs" ON habit_logs
    FOR UPDATE USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert own habit logs" ON habit_logs
    FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

-- ========================================
-- 4. FIX VIDEO_WATCHING_SESSIONS TABLE RLS
-- ========================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own video sessions" ON video_watching_sessions;
DROP POLICY IF EXISTS "Users can update own video sessions" ON video_watching_sessions;
DROP POLICY IF EXISTS "Users can insert own video sessions" ON video_watching_sessions;

-- Create proper policies
CREATE POLICY "Users can view own video sessions" ON video_watching_sessions
    FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own video sessions" ON video_watching_sessions
    FOR UPDATE USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert own video sessions" ON video_watching_sessions
    FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

-- ========================================
-- 5. FIX POSTS TABLE RLS (for public content)
-- ========================================

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can view published posts" ON posts;
DROP POLICY IF EXISTS "Users can view own posts" ON posts;

-- Create proper policies
CREATE POLICY "Anyone can view published posts" ON posts
    FOR SELECT USING (is_published = true);

CREATE POLICY "Users can view own posts" ON posts
    FOR SELECT USING (auth.uid()::text = user_id::text);

-- ========================================
-- 6. TEST THE FIXES
-- ========================================

-- Test profiles access
SELECT 'PROFILES_TEST' as test, COUNT(*) as count FROM profiles WHERE id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
UNION ALL
-- Test user_skills access
SELECT 'USER_SKILLS_TEST' as test, COUNT(*) as count FROM user_skills WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
UNION ALL
-- Test habit_logs access
SELECT 'HABIT_LOGS_TEST' as test, COUNT(*) as count FROM habit_logs WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
UNION ALL
-- Test video_watching_sessions access
SELECT 'VIDEO_SESSIONS_TEST' as test, COUNT(*) as count FROM video_watching_sessions WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
UNION ALL
-- Test posts access
SELECT 'POSTS_TEST' as test, COUNT(*) as count FROM posts WHERE is_published = true;

-- ========================================
-- 7. VERIFY POLICIES
-- ========================================

-- Check the new policies
SELECT tablename, policyname, cmd, qual
FROM pg_policies 
WHERE schemaname = 'public' 
    AND tablename IN ('profiles', 'user_skills', 'habit_logs', 'video_watching_sessions', 'posts')
ORDER BY tablename, policyname;
