-- ========================================
-- COMPREHENSIVE USER DATA SYSTEM - PART 3
-- ========================================
-- Social Features, User Preferences & Automation

-- ========================================
-- 1. ENHANCED SOCIAL SYSTEM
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
-- 2. USER PREFERENCES & SETTINGS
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
-- 3. FUNCTIONS FOR AUTOMATIC UPDATES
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

-- Function to update like counts
CREATE OR REPLACE FUNCTION update_post_like_counts()
RETURNS TRIGGER AS $$
BEGIN
    -- Update like count on posts
    IF TG_OP = 'INSERT' THEN
        UPDATE posts 
        SET likes_count = likes_count + 1
        WHERE id = NEW.post_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE posts 
        SET likes_count = likes_count - 1
        WHERE id = OLD.post_id;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Function to update comment counts
CREATE OR REPLACE FUNCTION update_post_comment_counts()
RETURNS TRIGGER AS $$
BEGIN
    -- Update comment count on posts
    IF TG_OP = 'INSERT' THEN
        UPDATE posts 
        SET comments_count = comments_count + 1
        WHERE id = NEW.post_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE posts 
        SET comments_count = comments_count - 1
        WHERE id = OLD.post_id;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Function to update group member counts
CREATE OR REPLACE FUNCTION update_group_member_counts()
RETURNS TRIGGER AS $$
BEGIN
    -- Update member count on groups
    IF TG_OP = 'INSERT' THEN
        UPDATE groups 
        SET member_count = member_count + 1
        WHERE id = NEW.group_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE groups 
        SET member_count = member_count - 1
        WHERE id = OLD.group_id;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Function to check and award achievements
CREATE OR REPLACE FUNCTION check_and_award_achievements(user_uuid UUID)
RETURNS VOID AS $$
DECLARE
    achievement_record RECORD;
    user_progress_data JSONB;
    meets_criteria BOOLEAN;
    current_value INTEGER;
    target_value INTEGER;
BEGIN
    -- Get user progress data
    SELECT jsonb_build_object(
        'total_xp', COALESCE(total_xp, 0),
        'daily_streak', COALESCE(daily_streak, 0),
        'courses_completed', COALESCE(array_length(courses_completed, 1), 0),
        'lessons_completed', COALESCE(array_length(lessons_completed, 1), 0),
        'videos_watched', COALESCE(array_length(videos_watched, 1), 0),
        'total_habits_completed', COALESCE(total_habits_completed, 0),
        'total_quizzes_passed', COALESCE(total_quizzes_passed, 0),
        'friends_count', COALESCE(friends_count, 0)
    ) INTO user_progress_data
    FROM user_progress 
    WHERE user_id = user_uuid;

    -- Check each achievement
    FOR achievement_record IN 
        SELECT * FROM achievements 
        WHERE id NOT IN (
            SELECT achievement_id 
            FROM user_achievements 
            WHERE user_id = user_uuid AND unlocked = true
        )
    LOOP
        meets_criteria := TRUE;
        
        -- Check total XP
        IF achievement_record.unlock_criteria ? 'total_xp' THEN
            current_value := (user_progress_data->>'total_xp')::int;
            target_value := (achievement_record.unlock_criteria->>'total_xp')::int;
            IF current_value < target_value THEN
                meets_criteria := FALSE;
            END IF;
        END IF;
        
        -- Check daily streak
        IF achievement_record.unlock_criteria ? 'daily_streak' THEN
            current_value := (user_progress_data->>'daily_streak')::int;
            target_value := (achievement_record.unlock_criteria->>'daily_streak')::int;
            IF current_value < target_value THEN
                meets_criteria := FALSE;
            END IF;
        END IF;
        
        -- Check courses completed
        IF achievement_record.unlock_criteria ? 'courses_completed' THEN
            current_value := (user_progress_data->>'courses_completed')::int;
            target_value := (achievement_record.unlock_criteria->>'courses_completed')::int;
            IF current_value < target_value THEN
                meets_criteria := FALSE;
            END IF;
        END IF;
        
        -- Check lessons completed
        IF achievement_record.unlock_criteria ? 'lessons_completed' THEN
            current_value := (user_progress_data->>'lessons_completed')::int;
            target_value := (achievement_record.unlock_criteria->>'lessons_completed')::int;
            IF current_value < target_value THEN
                meets_criteria := FALSE;
            END IF;
        END IF;
        
        -- Check videos watched
        IF achievement_record.unlock_criteria ? 'videos_watched' THEN
            current_value := (user_progress_data->>'videos_watched')::int;
            target_value := (achievement_record.unlock_criteria->>'videos_watched')::int;
            IF current_value < target_value THEN
                meets_criteria := FALSE;
            END IF;
        END IF;
        
        -- Check friends count
        IF achievement_record.unlock_criteria ? 'friends_count' THEN
            current_value := (user_progress_data->>'friends_count')::int;
            target_value := (achievement_record.unlock_criteria->>'friends_count')::int;
            IF current_value < target_value THEN
                meets_criteria := FALSE;
            END IF;
        END IF;
        
        -- Award achievement if criteria met
        IF meets_criteria THEN
            INSERT INTO user_achievements (user_id, achievement_id, unlocked, earned_at)
            VALUES (user_uuid, achievement_record.id, true, NOW())
            ON CONFLICT (user_id, achievement_id) DO UPDATE SET
                unlocked = true,
                earned_at = NOW();
            
            -- Award XP
            UPDATE user_progress 
            SET total_xp = total_xp + achievement_record.xp_reward
            WHERE user_id = user_uuid;
            
            RAISE NOTICE 'Achievement unlocked: % for user %', achievement_record.title, user_uuid;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================
-- 4. TRIGGERS FOR AUTOMATIC UPDATES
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

-- Trigger for post like updates
CREATE TRIGGER trigger_update_post_like_counts
    AFTER INSERT OR DELETE ON post_likes
    FOR EACH ROW
    EXECUTE FUNCTION update_post_like_counts();

-- Trigger for comment updates
CREATE TRIGGER trigger_update_post_comment_counts
    AFTER INSERT OR DELETE ON comments
    FOR EACH ROW
    EXECUTE FUNCTION update_post_comment_counts();

-- Trigger for group member count updates
CREATE TRIGGER trigger_update_group_member_counts
    AFTER INSERT OR DELETE ON group_members
    FOR EACH ROW
    EXECUTE FUNCTION update_group_member_counts();

-- ========================================
-- 5. INDEXES FOR PERFORMANCE
-- ========================================

-- Social Indexes
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at);
CREATE INDEX idx_friends_user_id ON friends(user_id);
CREATE INDEX idx_friends_status ON friends(status);
CREATE INDEX idx_group_members_user_id ON group_members(user_id);
CREATE INDEX idx_group_members_group_id ON group_members(group_id);

-- ========================================
-- 6. ROW LEVEL SECURITY (RLS)
-- ========================================

-- Enable RLS on all tables
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Posts (public but users can only edit their own)
CREATE POLICY "Anyone can view public posts" ON posts FOR SELECT USING (is_public = true OR auth.uid() = user_id);
CREATE POLICY "Users can update own posts" ON posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own posts" ON posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own posts" ON posts FOR DELETE USING (auth.uid() = user_id);

-- Post Likes
CREATE POLICY "Anyone can view post likes" ON post_likes FOR SELECT USING (true);
CREATE POLICY "Users can insert own post likes" ON post_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own post likes" ON post_likes FOR DELETE USING (auth.uid() = user_id);

-- Comments
CREATE POLICY "Anyone can view comments" ON comments FOR SELECT USING (true);
CREATE POLICY "Users can update own comments" ON comments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own comments" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own comments" ON comments FOR DELETE USING (auth.uid() = user_id);

-- Friends
CREATE POLICY "Users can view own friends" ON friends FOR SELECT USING (auth.uid() = user_id OR auth.uid() = friend_id);
CREATE POLICY "Users can update own friends" ON friends FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own friends" ON friends FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Groups (public groups are viewable by all)
CREATE POLICY "Anyone can view public groups" ON groups FOR SELECT USING (is_private = false);
CREATE POLICY "Group members can view private groups" ON groups FOR SELECT USING (
    EXISTS (SELECT 1 FROM group_members WHERE group_members.group_id = groups.id AND group_members.user_id = auth.uid())
);
CREATE POLICY "Users can create groups" ON groups FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Group Members
CREATE POLICY "Anyone can view group members" ON group_members FOR SELECT USING (true);
CREATE POLICY "Group admins can manage members" ON group_members FOR UPDATE USING (
    EXISTS (SELECT 1 FROM group_members gm WHERE gm.group_id = group_members.group_id AND gm.user_id = auth.uid() AND gm.role IN ('admin', 'moderator'))
);
CREATE POLICY "Users can join groups" ON group_members FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User Preferences
CREATE POLICY "Users can view own preferences" ON user_preferences FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own preferences" ON user_preferences FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own preferences" ON user_preferences FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ========================================
-- 7. COMMENTS FOR DOCUMENTATION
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
    RAISE NOTICE '✅ PART 3 COMPLETED: Social Features, User Preferences & Automation';
    RAISE NOTICE '📊 Tables created: posts, post_likes, comments, friends, groups, group_members, user_preferences';
    RAISE NOTICE '🔒 Security: Row Level Security enabled';
    RAISE NOTICE '⚡ Performance: Indexes created';
    RAISE NOTICE '🔄 Automation: Triggers and functions for data consistency';
    RAISE NOTICE '🎯 Ready for testing with the current app!';
END $$;
