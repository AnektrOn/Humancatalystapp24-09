-- ========================================
-- COMPREHENSIVE USER DATA SYSTEM - PART 1
-- ========================================
-- Core User Progress & Habits System
-- Replaces localStorage with proper database storage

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
-- 4. INDEXES FOR PERFORMANCE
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

-- Wellbeing Indexes
CREATE INDEX idx_wellbeing_logs_user_id ON wellbeing_logs(user_id);
CREATE INDEX idx_wellbeing_logs_date ON wellbeing_logs(date);

-- ========================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ========================================

-- Enable RLS on all tables
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE wellbeing_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user data
-- User Progress
CREATE POLICY "Users can view own progress" ON user_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own progress" ON user_progress FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own progress" ON user_progress FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Habits
CREATE POLICY "Users can view own habits" ON habits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own habits" ON habits FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own habits" ON habits FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own habits" ON habits FOR DELETE USING (auth.uid() = user_id);

-- Habit Logs
CREATE POLICY "Users can view own habit logs" ON habit_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own habit logs" ON habit_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own habit logs" ON habit_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Wellbeing Logs
CREATE POLICY "Users can view own wellbeing logs" ON wellbeing_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own wellbeing logs" ON wellbeing_logs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own wellbeing logs" ON wellbeing_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ========================================
-- COMPLETION MESSAGE
-- ========================================

DO $$
BEGIN
    RAISE NOTICE '✅ PART 1 COMPLETED: Core User Progress & Habits System';
    RAISE NOTICE '📊 Tables created: user_progress, habits, habit_logs, wellbeing_logs';
    RAISE NOTICE '🔒 Security: Row Level Security enabled';
    RAISE NOTICE '⚡ Performance: Indexes created';
END $$;
