-- ========================================
-- COMPREHENSIVE USER DATA SYSTEM - PART 2
-- ========================================
-- Video Analytics, Achievements & Tasks System

-- ========================================
-- 1. ENHANCED VIDEO ANALYTICS SYSTEM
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
-- 2. ENHANCED ACHIEVEMENTS SYSTEM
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
-- 3. ENHANCED TASKS SYSTEM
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
-- 4. ENHANCED QUIZ SYSTEM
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
-- 5. ENHANCED LEARNING ANALYTICS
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
-- 6. INDEXES FOR PERFORMANCE
-- ========================================

-- Video Analytics Indexes
CREATE INDEX idx_video_sessions_user_id ON video_watching_sessions(user_id);
CREATE INDEX idx_video_sessions_created_at ON video_watching_sessions(created_at);
CREATE INDEX idx_video_sessions_verified ON video_watching_sessions(is_verified_complete);

-- Achievement Indexes
CREATE INDEX idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX idx_user_achievements_unlocked ON user_achievements(unlocked);

-- Task Indexes
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);

-- Quiz Indexes
CREATE INDEX idx_quiz_attempts_user_id ON quiz_attempts(user_id);
CREATE INDEX idx_quiz_attempts_quiz_id ON quiz_attempts(quiz_id);

-- Learning Analytics Indexes
CREATE INDEX idx_learning_analytics_user_id ON learning_analytics(user_id);
CREATE INDEX idx_learning_analytics_date ON learning_analytics(date);

-- ========================================
-- 7. ROW LEVEL SECURITY (RLS)
-- ========================================

-- Enable RLS on all tables
ALTER TABLE video_watching_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE subtasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_analytics ENABLE ROW LEVEL SECURITY;

-- Video Sessions
CREATE POLICY "Users can view own video sessions" ON video_watching_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own video sessions" ON video_watching_sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own video sessions" ON video_watching_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User Achievements
CREATE POLICY "Users can view own achievements" ON user_achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own achievements" ON user_achievements FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own achievements" ON user_achievements FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Tasks
CREATE POLICY "Users can view own tasks" ON tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own tasks" ON tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own tasks" ON tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own tasks" ON tasks FOR DELETE USING (auth.uid() = user_id);

-- Subtasks
CREATE POLICY "Users can view own subtasks" ON subtasks FOR SELECT USING (
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = subtasks.task_id AND tasks.user_id = auth.uid())
);
CREATE POLICY "Users can update own subtasks" ON subtasks FOR UPDATE USING (
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = subtasks.task_id AND tasks.user_id = auth.uid())
);
CREATE POLICY "Users can insert own subtasks" ON subtasks FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = subtasks.task_id AND tasks.user_id = auth.uid())
);

-- Task Attachments
CREATE POLICY "Users can view own task attachments" ON task_attachments FOR SELECT USING (
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = task_attachments.task_id AND tasks.user_id = auth.uid())
);
CREATE POLICY "Users can update own task attachments" ON task_attachments FOR UPDATE USING (
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = task_attachments.task_id AND tasks.user_id = auth.uid())
);
CREATE POLICY "Users can insert own task attachments" ON task_attachments FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM tasks WHERE tasks.id = task_attachments.task_id AND tasks.user_id = auth.uid())
);

-- Learning Analytics
CREATE POLICY "Users can view own learning analytics" ON learning_analytics FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own learning analytics" ON learning_analytics FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own learning analytics" ON learning_analytics FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Quiz Attempts
CREATE POLICY "Users can view own quiz attempts" ON quiz_attempts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own quiz attempts" ON quiz_attempts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own quiz attempts" ON quiz_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ========================================
-- 8. SAMPLE ACHIEVEMENTS DATA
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
-- COMPLETION MESSAGE
-- ========================================

DO $$
BEGIN
    RAISE NOTICE '✅ PART 2 COMPLETED: Video Analytics, Achievements & Tasks System';
    RAISE NOTICE '📊 Tables created: video_watching_sessions, achievements, user_achievements, tasks, subtasks, task_attachments, quiz_attempts, learning_analytics';
    RAISE NOTICE '🔒 Security: Row Level Security enabled';
    RAISE NOTICE '⚡ Performance: Indexes created';
    RAISE NOTICE '🏆 Sample achievements inserted';
END $$;
