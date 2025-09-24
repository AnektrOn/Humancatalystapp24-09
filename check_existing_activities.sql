-- Check existing habits and toolbox items in the database
-- This will help us see what activities are available for skill rewards

-- ========================================
-- CHECK HABITS TABLE (if it exists)
-- ========================================
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits') THEN
        RAISE NOTICE '=== HABITS TABLE EXISTS ===';
    ELSE
        RAISE NOTICE '=== HABITS TABLE DOES NOT EXIST ===';
    END IF;
END $$;

-- Show habits table structure
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'habits' 
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- If habits table exists, show all habits (with all available columns)
SELECT 
    'habits' as table_name,
    *
FROM habits 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'habits')
ORDER BY created_at;

-- ========================================
-- CHECK TOOLBOX ITEMS TABLE (if it exists)
-- ========================================
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'toolbox_items') THEN
        RAISE NOTICE '=== TOOLBOX_ITEMS TABLE EXISTS ===';
    ELSE
        RAISE NOTICE '=== TOOLBOX_ITEMS TABLE DOES NOT EXIST ===';
    END IF;
END $$;

-- Show toolbox_items table structure
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'toolbox_items' 
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- If toolbox_items table exists, show all items (with all available columns)
SELECT 
    'toolbox_items' as table_name,
    *
FROM toolbox_items 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'toolbox_items')
ORDER BY created_at;

-- ========================================
-- CHECK COURSES TABLE (if it exists)
-- ========================================
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'courses') THEN
        RAISE NOTICE '=== COURSES TABLE EXISTS ===';
    ELSE
        RAISE NOTICE '=== COURSES TABLE DOES NOT EXIST ===';
    END IF;
END $$;

-- If courses table exists, show all courses
SELECT 
    'courses' as table_name,
    *
FROM courses 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'courses')
ORDER BY created_at;

-- ========================================
-- CHECK LESSONS TABLE (if it exists)
-- ========================================
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'lessons') THEN
        RAISE NOTICE '=== LESSONS TABLE EXISTS ===';
    ELSE
        RAISE NOTICE '=== LESSONS TABLE DOES NOT EXIST ===';
    END IF;
END $$;

-- If lessons table exists, show all lessons
SELECT 
    'lessons' as table_name,
    *
FROM lessons 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'lessons')
ORDER BY created_at;

-- ========================================
-- CHECK ALL TABLES IN THE DATABASE
-- ========================================
SELECT 
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_schema = 'public' 
    AND table_name NOT LIKE 'pg_%'
    AND table_name NOT LIKE 'sql_%'
    AND table_name NOT IN ('schema_migrations', 'ar_internal_metadata')
ORDER BY table_name;

-- ========================================
-- CHECK IF SKILL_REWARDS TABLE EXISTS AND HAS DATA
-- ========================================
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'skill_rewards') THEN
        RAISE NOTICE '=== SKILL_REWARDS TABLE EXISTS ===';
    ELSE
        RAISE NOTICE '=== SKILL_REWARDS TABLE DOES NOT EXIST ===';
    END IF;
END $$;

-- If skill_rewards table exists, show all rewards
SELECT 
    'skill_rewards' as table_name,
    activity_type,
    activity_id,
    skill_id,
    xp_reward,
    skill_value_increase
FROM skill_rewards 
WHERE EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'skill_rewards')
ORDER BY activity_type, activity_id; 