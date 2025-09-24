-- ========================================
-- COMPREHENSIVE DATABASE FIX
-- ========================================
-- This script fixes ALL database schema issues systematically
-- Run this in Supabase SQL Editor to fix all errors

-- ========================================
-- 1. ENSURE PROFILES TABLE HAS ALL REQUIRED COLUMNS
-- ========================================

-- Add missing columns to profiles table if they don't exist
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS total_xp INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS level INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS display_name TEXT,
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user',
ADD COLUMN IF NOT EXISTS tier TEXT DEFAULT 'free',
ADD COLUMN IF NOT EXISTS points INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS last_seen TIMESTAMP WITH TIME ZONE DEFAULT now();

-- ========================================
-- 2. PLACEHOLDER FOR DASHBOARD STATS FUNCTION
-- ========================================
-- Function will be created after cleanup in section 6

-- ========================================
-- 3. CREATE MISSING TABLES IF THEY DON'T EXIST
-- ========================================

-- Create user_progress table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_progress (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    total_xp INTEGER DEFAULT 0,
    daily_streak INTEGER DEFAULT 0,
    weekly_study_time_minutes INTEGER DEFAULT 0,
    lessons_started UUID[] DEFAULT '{}',
    lessons_completed UUID[] DEFAULT '{}',
    achievements_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create friends table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.friends (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    friend_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'blocked')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(user_id, friend_id)
);

-- Create followers table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.followers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    follower_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(follower_id, following_id)
);

-- Create user_suggestions table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_suggestions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    suggested_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    reason TEXT,
    score DECIMAL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(user_id, suggested_user_id)
);

-- ========================================
-- 4. CLEAN UP EXISTING FUNCTIONS
-- ========================================

-- Drop existing functions that might have conflicts
DROP FUNCTION IF EXISTS get_xp_to_next_level(integer);
DROP FUNCTION IF EXISTS get_xp_to_next_level(user_total_xp integer);
DROP FUNCTION IF EXISTS get_dashboard_stats(uuid);
DROP FUNCTION IF EXISTS get_dashboard_stats(user_uuid uuid);

-- ========================================
-- 5. CREATE HELPER FUNCTIONS
-- ========================================

-- Create get_xp_to_next_level function
CREATE OR REPLACE FUNCTION get_xp_to_next_level(current_xp INTEGER)
RETURNS INTEGER AS $$
BEGIN
    -- Simple XP calculation: 100 XP per level
    RETURN 100 - (current_xp % 100);
END;
$$ LANGUAGE plpgsql;

-- Create get_dashboard_stats function
CREATE OR REPLACE FUNCTION get_dashboard_stats(user_uuid UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
    user_profile RECORD;
    user_progress RECORD;
    xp_to_next INTEGER;
    user_display_name TEXT;
BEGIN
    -- Get user profile data
    SELECT 
        p.total_xp,
        p.level,
        p.display_name,
        p.first_name,
        p.last_name
    INTO user_profile
    FROM profiles p
    WHERE p.id = user_uuid;
    
    -- Get user progress data (handle case where table might not exist)
    BEGIN
        SELECT 
            up.total_xp,
            up.daily_streak,
            up.weekly_study_time_minutes,
            up.lessons_started,
            up.lessons_completed,
            up.achievements_count
        INTO user_progress
        FROM user_progress up
        WHERE up.user_id = user_uuid;
    EXCEPTION
        WHEN undefined_table THEN
            -- If user_progress table doesn't exist, create default values
            user_progress.total_xp := 0;
            user_progress.daily_streak := 0;
            user_progress.weekly_study_time_minutes := 0;
            user_progress.lessons_started := ARRAY[]::UUID[];
            user_progress.lessons_completed := ARRAY[]::UUID[];
            user_progress.achievements_count := 0;
    END;
    
    -- Calculate XP to next level
    SELECT get_xp_to_next_level(COALESCE(user_profile.total_xp, 0)) INTO xp_to_next;
    
    -- Get display name with fallback
    user_display_name := COALESCE(
        user_profile.display_name, 
        user_profile.first_name, 
        'Guest'
    );
    
    -- Build result JSON
    result := json_build_object(
        'lessons_started', COALESCE(array_length(user_progress.lessons_started, 1), 0),
        'lessons_completed', COALESCE(array_length(user_progress.lessons_completed, 1), 0),
        'study_time_this_week', COALESCE(user_progress.weekly_study_time_minutes, 0),
        'xp_to_next', xp_to_next,
        'total_xp', COALESCE(user_profile.total_xp, 0),
        'day_streak', COALESCE(user_progress.daily_streak, 0),
        'achievements', COALESCE(user_progress.achievements_count, 0),
        'user_name', user_display_name,
        'level', COALESCE(user_profile.level, 1)
    );
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================
-- 6. UPDATE EXISTING USER DATA
-- ========================================

-- Update existing profiles to have default values
UPDATE public.profiles 
SET 
    total_xp = COALESCE(total_xp, 0),
    level = COALESCE(level, 1),
    display_name = COALESCE(display_name, first_name, 'User'),
    role = COALESCE(role, 'user'),
    tier = COALESCE(tier, 'free'),
    points = COALESCE(points, 0),
    is_active = COALESCE(is_active, true),
    last_seen = COALESCE(last_seen, now())
WHERE total_xp IS NULL 
   OR level IS NULL 
   OR display_name IS NULL 
   OR role IS NULL 
   OR tier IS NULL 
   OR points IS NULL 
   OR is_active IS NULL 
   OR last_seen IS NULL;

-- ========================================
-- 7. TEST THE FIXES
-- ========================================

-- Test the dashboard stats function
DO $$
DECLARE
    sample_user_id uuid;
    test_result JSON;
BEGIN
    SELECT id INTO sample_user_id FROM auth.users LIMIT 1;
    
    IF sample_user_id IS NOT NULL THEN
        RAISE NOTICE 'Testing dashboard stats for user: %', sample_user_id;
        test_result := get_dashboard_stats(sample_user_id);
        RAISE NOTICE 'Result: %', test_result;
    ELSE
        RAISE NOTICE 'No users found for testing';
    END IF;
END $$;

-- ========================================
-- 8. VERIFICATION
-- ========================================

-- Check profiles table structure
SELECT 'PROFILES TABLE STRUCTURE' as check_type;
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Check if RPC function exists
SELECT 'RPC FUNCTION CHECK' as check_type;
SELECT routine_name, routine_type
FROM information_schema.routines 
WHERE routine_name = 'get_dashboard_stats' 
AND routine_schema = 'public';

SELECT 'DATABASE FIXES COMPLETED SUCCESSFULLY' as status;
