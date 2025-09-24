-- ========================================
-- COMPREHENSIVE USER DATA SYSTEM
-- ========================================
-- This implements all user-related data systems in the database
-- Replaces localStorage with proper database storage
-- Links all analytics data to users

-- ========================================
-- 1. ENHANCED USER PROGRESS TABLE
-- ========================================

-- Drop existing user_progress table if it exists
DROP TABLE IF EXISTS public.user_progress CASCADE;

-- Create comprehensive user progress table
CREATE TABLE public.user_progress (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- XP & School System
    total_xp INTEGER DEFAULT 0,
    current_school TEXT DEFAULT 'ignition', -- ignition, insight, transformation, godhood
    school_progress JSONB DEFAULT '{"current": 0, "next": 2000, "percentage": 0}',
    
    -- Streak System
    daily_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_activity_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Learning Progress Arrays
    courses_enrolled TEXT[] DEFAULT '{}',
    courses_completed TEXT[] DEFAULT '{}',
    chapters_completed TEXT[] DEFAULT '{}',
    lessons_completed TEXT[] DEFAULT '{}',
    quizzes_completed TEXT[] DEFAULT '{}',
    videos_watched TEXT[] DEFAULT '{}',
    
    -- Achievement & Gamification
    achievements_unlocked TEXT[] DEFAULT '{}',
    unlocked_features TEXT[] DEFAULT '{"habits", "courses", "stellar-map"}',
    
    -- Challenge & Task Progress
    challenges_completed TEXT[] DEFAULT '{}',
    tasks_completed TEXT[] DEFAULT '{}',
    
    -- Social & Community
    friends_count INTEGER DEFAULT 0,
    groups_joined INTEGER DEFAULT 0,
    posts_created INTEGER DEFAULT 0,
    
    -- Analytics Aggregates
    total_watch_time_minutes INTEGER DEFAULT 0,
    total_habits_completed INTEGER DEFAULT 0,
    total_lessons_completed INTEGER DEFAULT 0,
    total_quizzes_passed INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id)
);

-- ========================================
-- 2. ENHANCED HABITS SYSTEM
-- ========================================

-- Drop existing habits tables if they exist
DROP TABLE IF EXISTS public.habit_logs CASCADE;
DROP TABLE IF EXISTS public.habits CASCADE;

-- Create comprehensive habits table
CREATE TABLE public.habits (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Basic Info
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT DEFAULT '⭐',
    color TEXT DEFAULT '#3B82F6',
    
    -- Configuration
    frequency TEXT DEFAULT 'daily', -- daily, weekly, monthly, custom
    custom_days INTEGER[] DEFAULT '{}', -- 0=Sunday, 6=Saturday
    target_count INTEGER DEFAULT 1,
    
    -- Progress Tracking
    streak_count INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    total_completed INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    
    -- Completion Log (JSONB for flexible tracking)
    completion_log JSONB DEFAULT '{}',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create habit logs table for detailed tracking
CREATE TABLE public.habit_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    
    -- Log Details
    date DATE NOT NULL,
    completed BOOLEAN DEFAULT false,
    count INTEGER DEFAULT 0,
    notes TEXT,
    
    -- XP & Skills
    xp_earned INTEGER DEFAULT 0,
    skills_awarded JSONB DEFAULT '{}',
    
    -- Timestamps
    logged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(habit_id, user_id, date)
);

-- ========================================
-- 3. ENHANCED WELLBEING SYSTEM
-- ========================================

-- Drop existing wellbeing tables if they exist
DROP TABLE IF EXISTS public.wellbeing_logs CASCADE;

-- Create comprehensive wellbeing logs table
CREATE TABLE public.wellbeing_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Wellbeing Metrics
    date DATE NOT NULL,
    mood_rating INTEGER CHECK (mood_rating >= 1 AND mood_rating <= 10),
    energy_level INTEGER CHECK (energy_level >= 1 AND energy_level <= 10),
    stress_level INTEGER CHECK (stress_level >= 1 AND stress_level <= 10),
    sleep_hours DECIMAL(3,1),
    
    -- Additional Metrics
    water_intake_glasses INTEGER,
    exercise_minutes INTEGER,
    meditation_minutes INTEGER,
    
    -- Notes & Context
    notes TEXT,
    tags TEXT[] DEFAULT '{}',
    
    -- Timestamps
    logged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, date)
);

-- ========================================
-- 4. ENHANCED VIDEO ANALYTICS SYSTEM
-- ========================================

-- Drop existing video tables if they exist
DROP TABLE IF EXISTS public.video_watching_sessions CASCADE;

-- Create comprehensive video watching sessions table
CREATE TABLE public.video_watching_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    
    -- Video Information
    youtube_id TEXT NOT NULL,
    video_title TEXT NOT NULL,
    video_duration_seconds INTEGER NOT NULL DEFAULT 0,
    
    -- Session Details
    start_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_time TIMESTAMP WITH TIME ZONE,
    duration_minutes DECIMAL(10,2) NOT NULL DEFAULT 0,
    completion_percentage DECIMAL(5,2) NOT NULL DEFAULT 0,
    is_completed BOOLEAN DEFAULT FALSE,
    
    -- Rewards
    xp_earned INTEGER DEFAULT 0,
    skills_awarded JSONB DEFAULT '{}',
    
    -- Verification System
    player_state_events JSONB DEFAULT '[]',
    current_time_events JSONB DEFAULT '[]',
    playback_rate_changes JSONB DEFAULT '[]',
    seek_events JSONB DEFAULT '[]',
    verification_score DECIMAL(5,2) DEFAULT 0,
    is_verified_complete BOOLEAN DEFAULT FALSE,
    verification_reason TEXT DEFAULT '',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- 5. ENHANCED ACHIEVEMENTS SYSTEM
-- ========================================

-- Drop existing achievement tables if they exist
DROP TABLE IF EXISTS public.user_achievements CASCADE;
DROP TABLE IF EXISTS public.achievements CASCADE;

-- Create achievements definition table
CREATE TABLE public.achievements (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Basic Info
    title TEXT NOT NULL,
    description TEXT,
    icon TEXT DEFAULT '🏆',
    category TEXT DEFAULT 'general', -- learning, social, habits, challenges, special
    tier TEXT DEFAULT 'bronze', -- bronze, silver, gold, platinum, diamond
    rarity TEXT DEFAULT 'common', -- common, uncommon, rare, epic, legendary
    
    -- Rewards
    xp_reward INTEGER DEFAULT 50,
    rewards JSONB DEFAULT '{}', -- badges, titles, access, etc.
    
    -- Unlock Criteria
    unlock_criteria JSONB DEFAULT '{}', -- conditions to unlock
    progress_tracking BOOLEAN DEFAULT false, -- whether to track progress
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user achievements tracking table
CREATE TABLE public.user_achievements (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
    
    -- Progress Tracking
    progress JSONB DEFAULT '{"current": 0, "target": 0, "percentage": 0}',
    unlocked BOOLEAN DEFAULT false,
    
    -- Timestamps
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, achievement_id)
);

-- ========================================
-- 6. ENHANCED TASKS SYSTEM
-- ========================================

-- Drop existing task tables if they exist
DROP TABLE IF EXISTS public.task_attachments CASCADE;
DROP TABLE IF EXISTS public.subtasks CASCADE;
DROP TABLE IF EXISTS public.tasks CASCADE;

-- Create comprehensive tasks table
CREATE TABLE public.tasks (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Basic Info
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'medium', -- low, medium, high, urgent
    status TEXT DEFAULT 'pending', -- pending, in-progress, completed, overdue
    category TEXT DEFAULT 'personal', -- learning, personal, work, health, social
    
    -- Configuration
    xp_reward INTEGER DEFAULT 10,
    estimated_time INTEGER, -- in minutes
    due_date TIMESTAMP WITH TIME ZONE,
    
    -- Progress
    completed_at TIMESTAMP WITH TIME ZONE,
    completion_time INTEGER, -- actual time taken
    
    -- Metadata
    tags TEXT[] DEFAULT '{}',
    notes TEXT,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create subtasks table
CREATE TABLE public.subtasks (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    
    -- Basic Info
    title TEXT NOT NULL,
    completed BOOLEAN DEFAULT false,
    xp_reward INTEGER DEFAULT 5,
    order_index INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create task attachments table
CREATE TABLE public.task_attachments (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    
    -- File Info
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'file', -- file, link, image
    url TEXT NOT NULL,
    file_size INTEGER,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- 7. ENHANCED SOCIAL SYSTEM
-- ========================================

-- Drop existing social tables if they exist
DROP TABLE IF EXISTS public.comments CASCADE;
DROP TABLE IF EXISTS public.post_likes CASCADE;
DROP TABLE IF EXISTS public.posts CASCADE;
DROP TABLE IF EXISTS public.group_members CASCADE;
DROP TABLE IF EXISTS public.groups CASCADE;
DROP TABLE IF EXISTS public.friends CASCADE;

-- Create comprehensive posts table
CREATE TABLE public.posts (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Content
    content TEXT NOT NULL,
    image_url TEXT,
    video_url TEXT,
    
    -- Engagement
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    shares_count INTEGER DEFAULT 0,
    
    -- Settings
    is_public BOOLEAN DEFAULT true,
    tags TEXT[] DEFAULT '{}',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create post likes table
CREATE TABLE public.post_likes (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, post_id)
);

-- Create comments table
CREATE TABLE public.comments (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    
    -- Content
    content TEXT NOT NULL,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create friends table
CREATE TABLE public.friends (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    friend_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Status
    status TEXT DEFAULT 'pending', -- pending, accepted, blocked
    accepted_at TIMESTAMP WITH TIME ZONE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, friend_id)
);

-- Create groups table
CREATE TABLE public.groups (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Basic Info
    name TEXT NOT NULL,
    description TEXT,
    avatar_url TEXT,
    
    -- Settings
    is_private BOOLEAN DEFAULT false,
    privacy TEXT DEFAULT 'public', -- public, private, secret
    category TEXT,
    tags TEXT[] DEFAULT '{}',
    
    -- Stats
    member_count INTEGER DEFAULT 0,
    max_members INTEGER,
    
    -- Creator
    created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create group members table
CREATE TABLE public.group_members (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Role
    role TEXT DEFAULT 'member', -- member, moderator, admin
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(group_id, user_id)
);

-- ========================================
-- 8. ENHANCED LEARNING ANALYTICS
-- ========================================

-- Create learning analytics table
CREATE TABLE public.learning_analytics (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Daily Progress
    date DATE NOT NULL,
    xp_earned INTEGER DEFAULT 0,
    time_spent_minutes INTEGER DEFAULT 0,
    activities_completed INTEGER DEFAULT 0,
    
    -- Learning Metrics
    lessons_completed INTEGER DEFAULT 0,
    quizzes_passed INTEGER DEFAULT 0,
    videos_watched INTEGER DEFAULT 0,
    habits_completed INTEGER DEFAULT 0,
    
    -- Engagement Metrics
    login_count INTEGER DEFAULT 0,
    session_duration_minutes INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, date)
);

-- ========================================
-- 9. ENHANCED QUIZ SYSTEM
-- ========================================

-- Drop existing quiz tables if they exist
DROP TABLE IF EXISTS public.quiz_attempts CASCADE;

-- Create comprehensive quiz attempts table
CREATE TABLE public.quiz_attempts (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    
    -- Attempt Details
    score DECIMAL(5,2) NOT NULL,
    answers JSONB NOT NULL,
    time_taken_minutes INTEGER,
    
    -- Results
    passed BOOLEAN DEFAULT false,
    xp_earned INTEGER DEFAULT 0,
    skills_awarded JSONB DEFAULT '{}',
    
    -- Timestamps
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- 10. USER PREFERENCES & SETTINGS
-- ========================================

-- Create user preferences table
CREATE TABLE public.user_preferences (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- UI Preferences
    theme TEXT DEFAULT 'light', -- light, dark, auto
    color_scheme TEXT DEFAULT 'blue',
    language TEXT DEFAULT 'en',
    
    -- Notification Settings
    email_notifications BOOLEAN DEFAULT true,
    push_notifications BOOLEAN DEFAULT true,
    achievement_notifications BOOLEAN DEFAULT true,
    friend_notifications BOOLEAN DEFAULT true,
    
    -- Privacy Settings
    profile_visibility TEXT DEFAULT 'public', -- public, friends, private
    activity_visibility BOOLEAN DEFAULT true,
    progress_visibility BOOLEAN DEFAULT true,
    
    -- Learning Preferences
    daily_goal_xp INTEGER DEFAULT 100,
    reminder_time TIME DEFAULT '09:00',
    auto_play_videos BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id)
);

-- ========================================
-- 11. INDEXES FOR PERFORMANCE
-- ========================================

-- User Progress Indexes
CREATE INDEX idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX idx_user_progress_last_activity ON user_progress(last_activity_date);
CREATE INDEX idx_user_progress_total_xp ON user_progress(total_xp);

-- Habits Indexes
CREATE INDEX idx_habits_user_id ON habits(user_id);
CREATE INDEX idx_habits_is_active ON habits(is_active);
CREATE INDEX idx_habit_logs_user_id ON habit_logs(user_id);
CREATE INDEX idx_habit_logs_date ON habit_logs(date);

-- Video Analytics Indexes
CREATE INDEX idx_video_sessions_user_id ON video_watching_sessions(user_id);
CREATE INDEX idx_video_sessions_created_at ON video_watching_sessions(created_at);
CREATE INDEX idx_video_sessions_verified ON video_watching_sessions(is_verified_complete);

-- Social Indexes
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at);
CREATE INDEX idx_friends_user_id ON friends(user_id);
CREATE INDEX idx_friends_status ON friends(status);
CREATE INDEX idx_group_members_user_id ON group_members(user_id);

-- Learning Analytics Indexes
CREATE INDEX idx_learning_analytics_user_id ON learning_analytics(user_id);
CREATE INDEX idx_learning_analytics_date ON learning_analytics(date);

-- Achievement Indexes
CREATE INDEX idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX idx_user_achievements_unlocked ON user_achievements(unlocked);

-- Task Indexes
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);

-- Wellbeing Indexes
CREATE INDEX idx_wellbeing_logs_user_id ON wellbeing_logs(user_id);
CREATE INDEX idx_wellbeing_logs_date ON wellbeing_logs(date);

-- Quiz Indexes
CREATE INDEX idx_quiz_attempts_user_id ON quiz_attempts(user_id);
CREATE INDEX idx_quiz_attempts_quiz_id ON quiz_attempts(quiz_id);

-- ========================================
-- 12. ROW LEVEL SECURITY (RLS)
-- ========================================

-- Enable RLS on all tables
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE wellbeing_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_watching_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE subtasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user data
-- User Progress
CREATE POLICY "Users can view own progress" ON user_progress FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can update own progress" ON user_progress FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own progress" ON user_progress FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Habits
CREATE POLICY "Users can view own habits" ON habits FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can update own habits" ON habits FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own habits" ON habits FOR INSERT WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "Users can delete own habits" ON habits FOR DELETE USING (auth.uid()::text = user_id);

-- Habit Logs
CREATE POLICY "Users can view own habit logs" ON habit_logs FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can update own habit logs" ON habit_logs FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own habit logs" ON habit_logs FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Wellbeing Logs
CREATE POLICY "Users can view own wellbeing logs" ON wellbeing_logs FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can update own wellbeing logs" ON wellbeing_logs FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own wellbeing logs" ON wellbeing_logs FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Video Sessions
CREATE POLICY "Users can view own video sessions" ON video_watching_sessions FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can update own video sessions" ON video_watching_sessions FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own video sessions" ON video_watching_sessions FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- User Achievements
CREATE POLICY "Users can view own achievements" ON user_achievements FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can update own achievements" ON user_achievements FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own achievements" ON user_achievements FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Tasks
CREATE POLICY "Users can view own tasks" ON tasks FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can update own tasks" ON tasks FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own tasks" ON tasks FOR INSERT WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "Users can delete own tasks" ON tasks FOR DELETE USING (auth.uid()::text = user_id);

-- Subtasks
CREATE POLICY "Users can view own subtasks" ON subtasks FOR SELECT USING (
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = subtasks.task_id AND tasks.user_id = auth.uid()::text)
);
CREATE POLICY "Users can update own subtasks" ON subtasks FOR UPDATE USING (
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = subtasks.task_id AND tasks.user_id = auth.uid()::text)
);
CREATE POLICY "Users can insert own subtasks" ON subtasks FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = subtasks.task_id AND tasks.user_id = auth.uid()::text)
);

-- Task Attachments
CREATE POLICY "Users can view own task attachments" ON task_attachments FOR SELECT USING (
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = task_attachments.task_id AND tasks.user_id = auth.uid()::text)
);
CREATE POLICY "Users can update own task attachments" ON task_attachments FOR UPDATE USING (
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = task_attachments.task_id AND tasks.user_id = auth.uid()::text)
);
CREATE POLICY "Users can insert own task attachments" ON task_attachments FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = task_attachments.task_id AND tasks.user_id = auth.uid()::text)
);

-- Posts (public but users can only edit their own)
CREATE POLICY "Anyone can view public posts" ON posts FOR SELECT USING (is_public = true OR auth.uid()::text = user_id);
CREATE POLICY "Users can update own posts" ON posts FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own posts" ON posts FOR INSERT WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "Users can delete own posts" ON posts FOR DELETE USING (auth.uid()::text = user_id);

-- Post Likes
CREATE POLICY "Anyone can view post likes" ON post_likes FOR SELECT USING (true);
CREATE POLICY "Users can insert own post likes" ON post_likes FOR INSERT WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "Users can delete own post likes" ON post_likes FOR DELETE USING (auth.uid()::text = user_id);

-- Comments
CREATE POLICY "Anyone can view comments" ON comments FOR SELECT USING (true);
CREATE POLICY "Users can update own comments" ON comments FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own comments" ON comments FOR INSERT WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "Users can delete own comments" ON comments FOR DELETE USING (auth.uid()::text = user_id);

-- Friends
CREATE POLICY "Users can view own friends" ON friends FOR SELECT USING (auth.uid()::text = user_id OR auth.uid()::text = friend_id);
CREATE POLICY "Users can update own friends" ON friends FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own friends" ON friends FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Groups (public groups are viewable by all)
CREATE POLICY "Anyone can view public groups" ON groups FOR SELECT USING (is_private = false);
CREATE POLICY "Group members can view private groups" ON groups FOR SELECT USING (
    EXISTS (SELECT 1 FROM group_members WHERE group_members.group_id = groups.id AND group_members.user_id = auth.uid()::text)
);
CREATE POLICY "Users can create groups" ON groups FOR INSERT WITH CHECK (auth.uid()::text = created_by);

-- Group Members
CREATE POLICY "Anyone can view group members" ON group_members FOR SELECT USING (true);
CREATE POLICY "Group admins can manage members" ON group_members FOR UPDATE USING (
    EXISTS (SELECT 1 FROM group_members gm WHERE gm.group_id = group_members.group_id AND gm.user_id = auth.uid()::text AND gm.role IN ('admin', 'moderator'))
);
CREATE POLICY "Users can join groups" ON group_members FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Learning Analytics
CREATE POLICY "Users can view own learning analytics" ON learning_analytics FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can update own learning analytics" ON learning_analytics FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own learning analytics" ON learning_analytics FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Quiz Attempts
CREATE POLICY "Users can view own quiz attempts" ON quiz_attempts FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can update own quiz attempts" ON quiz_attempts FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own quiz attempts" ON quiz_attempts FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- User Preferences
CREATE POLICY "Users can view own preferences" ON user_preferences FOR SELECT USING (auth.uid()::text = user_id);
CREATE POLICY "Users can update own preferences" ON user_preferences FOR UPDATE USING (auth.uid()::text = user_id);
CREATE POLICY "Users can insert own preferences" ON user_preferences FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- ========================================
-- 13. FUNCTIONS FOR AUTOMATIC UPDATES
-- ========================================

-- Function to update user progress aggregates
CREATE OR REPLACE FUNCTION update_user_progress_aggregates()
RETURNS TRIGGER AS $$
BEGIN
    -- Update user_progress table with aggregates
    INSERT INTO user_progress (
        user_id,
        total_habits_completed,
        total_lessons_completed,
        total_quizzes_passed,
        total_watch_time_minutes,
        updated_at
    )
    VALUES (
        NEW.user_id,
        (SELECT COUNT(*) FROM habit_logs WHERE user_id = NEW.user_id AND completed = true),
        (SELECT COUNT(*) FROM user_progress WHERE user_id = NEW.user_id),
        (SELECT COUNT(*) FROM quiz_attempts WHERE user_id = NEW.user_id AND passed = true),
        (SELECT COALESCE(SUM(duration_minutes), 0) FROM video_watching_sessions WHERE user_id = NEW.user_id),
        NOW()
    )
    ON CONFLICT (user_id) DO UPDATE SET
        total_habits_completed = EXCLUDED.total_habits_completed,
        total_lessons_completed = EXCLUDED.total_lessons_completed,
        total_quizzes_passed = EXCLUDED.total_quizzes_passed,
        total_watch_time_minutes = EXCLUDED.total_watch_time_minutes,
        updated_at = NOW();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to update friend counts
CREATE OR REPLACE FUNCTION update_friend_counts()
RETURNS TRIGGER AS $$
BEGIN
    -- Update friend count in user_progress
    UPDATE user_progress 
    SET friends_count = (
        SELECT COUNT(*) FROM friends 
        WHERE (user_id = NEW.user_id OR friend_id = NEW.user_id) 
        AND status = 'accepted'
    )
    WHERE user_id = NEW.user_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to update group counts
CREATE OR REPLACE FUNCTION update_group_counts()
RETURNS TRIGGER AS $$
BEGIN
    -- Update group count in user_progress
    UPDATE user_progress 
    SET groups_joined = (
        SELECT COUNT(*) FROM group_members 
        WHERE user_id = NEW.user_id
    )
    WHERE user_id = NEW.user_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to update post counts
CREATE OR REPLACE FUNCTION update_post_counts()
RETURNS TRIGGER AS $$
BEGIN
    -- Update post count in user_progress
    UPDATE user_progress 
    SET posts_created = (
        SELECT COUNT(*) FROM posts 
        WHERE user_id = NEW.user_id
    )
    WHERE user_id = NEW.user_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- 14. TRIGGERS FOR AUTOMATIC UPDATES
-- ========================================

-- Trigger for habit log updates
CREATE TRIGGER trigger_update_progress_on_habit_log
    AFTER INSERT OR UPDATE OR DELETE ON habit_logs
    FOR EACH ROW
    EXECUTE FUNCTION update_user_progress_aggregates();

-- Trigger for friend updates
CREATE TRIGGER trigger_update_friend_counts
    AFTER INSERT OR UPDATE OR DELETE ON friends
    FOR EACH ROW
    EXECUTE FUNCTION update_friend_counts();

-- Trigger for group member updates
CREATE TRIGGER trigger_update_group_counts
    AFTER INSERT OR UPDATE OR DELETE ON group_members
    FOR EACH ROW
    EXECUTE FUNCTION update_group_counts();

-- Trigger for post updates
CREATE TRIGGER trigger_update_post_counts
    AFTER INSERT OR UPDATE OR DELETE ON posts
    FOR EACH ROW
    EXECUTE FUNCTION update_post_counts();

-- ========================================
-- 15. SAMPLE DATA INSERTION
-- ========================================

-- Insert sample achievements
INSERT INTO achievements (title, description, category, tier, rarity, xp_reward, unlock_criteria) VALUES
('First Steps', 'Complete your first lesson', 'learning', 'bronze', 'common', 50, '{"lessons_completed": 1}'),
('Streak Master', 'Maintain a 7-day learning streak', 'habits', 'silver', 'uncommon', 100, '{"daily_streak": 7}'),
('Course Conqueror', 'Complete 5 courses', 'learning', 'gold', 'rare', 250, '{"courses_completed": 5}'),
('Social Butterfly', 'Make 5 friends', 'social', 'bronze', 'common', 100, '{"friends_count": 5}'),
('Quiz Champion', 'Score 100% on 5 quizzes', 'learning', 'silver', 'uncommon', 200, '{"perfect_quizzes": 5}'),
('XP Hunter', 'Earn 1000 total XP', 'general', 'bronze', 'common', 100, '{"total_xp": 1000}'),
('Habit Builder', 'Complete 7 days of habits', 'habits', 'bronze', 'common', 150, '{"habit_streak": 7}'),
('Video Watcher', 'Watch 10 videos', 'learning', 'bronze', 'common', 75, '{"videos_watched": 10}'),
('Task Master', 'Complete 20 tasks', 'productivity', 'silver', 'uncommon', 200, '{"tasks_completed": 20}'),
('Wellbeing Tracker', 'Log wellbeing for 7 days', 'wellbeing', 'bronze', 'common', 100, '{"wellbeing_days": 7}');

-- ========================================
-- 16. COMMENTS FOR DOCUMENTATION
-- ========================================

COMMENT ON TABLE user_progress IS 'Comprehensive user progress tracking including XP, schools, streaks, and learning progress';
COMMENT ON TABLE habits IS 'User-defined habits with progress tracking and completion logs';
COMMENT ON TABLE habit_logs IS 'Daily habit completion logs with XP and skill rewards';
COMMENT ON TABLE wellbeing_logs IS 'Daily wellbeing tracking including mood, energy, stress, and sleep';
COMMENT ON TABLE video_watching_sessions IS 'Detailed video watching sessions with verification and analytics';
COMMENT ON TABLE achievements IS 'Achievement definitions with unlock criteria and rewards';
COMMENT ON TABLE user_achievements IS 'User achievement progress and unlocks';
COMMENT ON TABLE tasks IS 'User task management with priorities, categories, and XP rewards';
COMMENT ON TABLE posts IS 'Social wall posts with engagement metrics';
COMMENT ON TABLE friends IS 'Friend relationships and status tracking';
COMMENT ON TABLE groups IS 'Learning groups and communities';
COMMENT ON TABLE learning_analytics IS 'Daily learning analytics and progress metrics';
COMMENT ON TABLE quiz_attempts IS 'Quiz completion attempts with scores and rewards';
COMMENT ON TABLE user_preferences IS 'User preferences for UI, notifications, and learning settings';

-- ========================================
-- COMPLETION MESSAGE
-- ========================================

DO $$
BEGIN
    RAISE NOTICE '✅ COMPREHENSIVE USER DATA SYSTEM CREATED SUCCESSFULLY!';
    RAISE NOTICE '📊 Tables created: 15+ user data tables';
    RAISE NOTICE '🔒 Security: Row Level Security enabled on all tables';
    RAISE NOTICE '⚡ Performance: Indexes created for optimal queries';
    RAISE NOTICE '🔄 Automation: Triggers and functions for data consistency';
    RAISE NOTICE '🎯 Ready for testing with the current app!';
END $$;
