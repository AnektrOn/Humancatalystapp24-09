# 🔧 Supabase Issues Diagnosis & Solutions

## 🚨 Issues Identified

Based on the console errors and diagnostics, here are the problems and their solutions:

### 1. **Authentication Issues** ❌
**Problem**: `Auth session missing!` - User not logged in
**Impact**: RLS policies block access to user-specific data

### 2. **Missing Database Functions** ❌
**Problem**: `operator does not exist: text = integer` 
**Impact**: Course flow functions not working

### 3. **CORS Errors** ❌
**Problem**: Cross-Origin Request blocking
**Impact**: Frontend can't access Supabase from localhost

### 4. **HTTP 400/500 Errors** ❌
**Problem**: Multiple table queries failing
**Impact**: Dashboard components breaking

## 🛠️ Step-by-Step Fixes

### **IMMEDIATE FIX 1: Create Database Functions**

**Go to Supabase SQL Editor and run this:**

```sql
-- ========================================
-- FUNCTION 1: Get Courses with Counts (FIXED)
-- ========================================

CREATE OR REPLACE FUNCTION get_courses_with_counts()
RETURNS TABLE (
    course_id INTEGER,
    course_title VARCHAR,
    course_description TEXT,
    school_name VARCHAR,
    masterschool VARCHAR,
    difficulty_level VARCHAR,
    topic VARCHAR,
    duration_hours INTEGER,
    xp_threshold INTEGER,
    status VARCHAR,
    created_at TIMESTAMPTZ,
    chapter_count BIGINT,
    total_lessons BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        cm.course_id,
        cm.course_title,
        cm.course_description,
        cm.school_name,
        cm.masterschool,
        cm.difficulty_level,
        cm.topic,
        cm.duration_hours,
        cm.xp_threshold,
        cm.status,
        cm.created_at,
        -- Count chapters for this course (FIXED: cast to BIGINT)
        COALESCE(cs.chapter_count::BIGINT, 0) as chapter_count,
        -- Count total lessons for this course
        COUNT(DISTINCT cc.lesson_id) as total_lessons
    FROM courses_metadata cm
    LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
    LEFT JOIN course_content cc ON cc.attached_to_course::INTEGER = cm.course_id
    WHERE cm.status = 'published'
    GROUP BY cm.course_id, cm.course_title, cm.course_description, cm.school_name, 
             cm.masterschool, cm.difficulty_level, cm.topic, cm.duration_hours, 
             cm.xp_threshold, cm.status, cm.created_at, cs.chapter_count
    ORDER BY cm.created_at DESC;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_courses_with_counts() TO authenticated;
GRANT EXECUTE ON FUNCTION get_courses_with_counts() TO anon;

-- ========================================
-- FUNCTION 2: Get Chapters for Course (FIXED)
-- ========================================

CREATE OR REPLACE FUNCTION get_chapters_for_course(course_id_param INTEGER)
RETURNS TABLE (
    course_id INTEGER,
    course_title VARCHAR,
    chapter_id VARCHAR,
    chapter_title VARCHAR,
    chapter_order INTEGER,
    lesson_count BIGINT,
    lesson_titles TEXT
) AS $$
BEGIN
    RETURN QUERY
    WITH course_chapters AS (
        SELECT 
            cs.course_id,
            cm.course_title,
            ('ch-' || cs.course_id || '-1') as chapter_id,
            cs.chapter_title_1 as chapter_title,
            1 as chapter_order
        FROM course_structure cs
        JOIN courses_metadata cm ON cs.course_id = cm.course_id
        WHERE cs.course_id = course_id_param
            AND cs.chapter_title_1 IS NOT NULL

        UNION ALL

        SELECT 
            cs.course_id,
            cm.course_title,
            ('ch-' || cs.course_id || '-2') as chapter_id,
            cs.chapter_title_2 as chapter_title,
            2 as chapter_order
        FROM course_structure cs
        JOIN courses_metadata cm ON cs.course_id = cm.course_id
        WHERE cs.course_id = course_id_param
            AND cs.chapter_title_2 IS NOT NULL

        UNION ALL

        SELECT 
            cs.course_id,
            cm.course_title,
            ('ch-' || cs.course_id || '-3') as chapter_id,
            cs.chapter_title_3 as chapter_title,
            3 as chapter_order
        FROM course_structure cs
        JOIN courses_metadata cm ON cs.course_id = cm.course_id
        WHERE cs.course_id = course_id_param
            AND cs.chapter_title_3 IS NOT NULL

        UNION ALL

        SELECT 
            cs.course_id,
            cm.course_title,
            ('ch-' || cs.course_id || '-4') as chapter_id,
            cs.chapter_title_4 as chapter_title,
            4 as chapter_order
        FROM course_structure cs
        JOIN courses_metadata cm ON cs.course_id = cm.course_id
        WHERE cs.course_id = course_id_param
            AND cs.chapter_title_4 IS NOT NULL

        UNION ALL

        SELECT 
            cs.course_id,
            cm.course_title,
            ('ch-' || cs.course_id || '-5') as chapter_id,
            cs.chapter_title_5 as chapter_title,
            5 as chapter_order
        FROM course_structure cs
        JOIN courses_metadata cm ON cs.course_id = cm.course_id
        WHERE cs.course_id = course_id_param
            AND cs.chapter_title_5 IS NOT NULL
    )
    SELECT 
        cc.course_id,
        cc.course_title,
        cc.chapter_id,
        cc.chapter_title,
        cc.chapter_order,
        -- Count lessons in this chapter (FIXED: using pattern matching)
        COUNT(DISTINCT lesson_content.lesson_id) as lesson_count,
        -- Get lesson titles for preview
        STRING_AGG(DISTINCT lesson_content.lesson_title, ' | ' ORDER BY lesson_content.lesson_title) as lesson_titles
    FROM course_chapters cc
    LEFT JOIN course_content lesson_content ON lesson_content.attached_to_course::INTEGER = cc.course_id
        AND lesson_content.lesson_id LIKE (cc.course_id::TEXT || '-' || cc.chapter_order::TEXT || '-%')
    GROUP BY cc.course_id, cc.course_title, cc.chapter_id, cc.chapter_title, cc.chapter_order
    ORDER BY cc.chapter_order;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_chapters_for_course(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_chapters_for_course(INTEGER) TO anon;
```

### **IMMEDIATE FIX 2: Fix CORS Settings**

**Go to Supabase Dashboard → Settings → API → CORS:**

Add these origins:
```
http://localhost:8080
http://localhost:3000
http://localhost:5173
http://127.0.0.1:8080
```

### **IMMEDIATE FIX 3: Setup RLS Policies**

**Run this in Supabase SQL Editor:**

```sql
-- =====================================================
-- COURSE TABLES RLS POLICIES (ALLOW ALL FOR NOW)
-- =====================================================

-- Enable RLS but allow all access for development
ALTER TABLE courses_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_structure ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_content ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read course data
CREATE POLICY "Allow all users to read courses_metadata" ON courses_metadata FOR SELECT USING (true);
CREATE POLICY "Allow all users to read course_structure" ON course_structure FOR SELECT USING (true);
CREATE POLICY "Allow all users to read course_content" ON course_content FOR SELECT USING (true);

-- Allow all authenticated users to insert course data (for setup)
CREATE POLICY "Allow all users to insert courses_metadata" ON courses_metadata FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all users to insert course_structure" ON course_structure FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all users to insert course_content" ON course_content FOR INSERT WITH CHECK (true);

-- =====================================================
-- PROBLEMATIC TABLES - DISABLE RLS TEMPORARILY
-- =====================================================

-- Temporarily disable RLS on problematic tables
ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;
ALTER TABLE learning_analytics DISABLE ROW LEVEL SECURITY;
ALTER TABLE lessons DISABLE ROW LEVEL SECURITY;
ALTER TABLE friends DISABLE ROW LEVEL SECURITY;
ALTER TABLE followers DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_suggestions DISABLE ROW LEVEL SECURITY;

-- Note: Re-enable RLS with proper policies in production
```

### **IMMEDIATE FIX 4: Populate Sample Data**

**Run this in Supabase SQL Editor:**

```sql
-- Insert sample course data
INSERT INTO courses_metadata (course_id, course_title, school_name, masterschool, difficulty_level, topic, duration_hours, xp_threshold, status, course_description) VALUES
(1, 'Introduction to Personal Development', 'Beacon Academy', 'Ignition', 'beginner', 'Personal Growth', 10, 0, 'published', 'Start your journey of self-discovery and personal growth'),
(2, 'Advanced Leadership Skills', 'Beacon Academy', 'Insight', 'intermediate', 'Leadership', 15, 500, 'published', 'Develop the skills to lead and inspire others'),
(3, 'Transformation Mastery', 'Beacon Academy', 'Transformation', 'advanced', 'Personal Transformation', 20, 1500, 'published', 'Master the art of personal transformation')
ON CONFLICT (course_id) DO NOTHING;

-- Insert course structure
INSERT INTO course_structure (course_id, chapter_count, chapter_title_1, lesson_1_1, lesson_1_2, chapter_title_2, lesson_2_1, lesson_2_2, chapter_title_3, lesson_3_1, lesson_3_2) VALUES
(1, 3, 'Self-Awareness Fundamentals', 'Understanding Your Values', 'Personality Assessment', 'Goal Setting Mastery', 'SMART Goal Framework', 'Creating Action Plans', 'Building Healthy Habits', 'Habit Formation Science', 'The 21-Day Challenge'),
(2, 4, 'Leadership Psychology', 'Leadership Styles Assessment', 'Emotional Intelligence for Leaders', 'Team Dynamics', 'Building High-Performance Teams', 'Conflict Resolution Strategies', 'Communication Excellence', 'Active Listening Mastery', 'Persuasion Techniques'),
(3, 5, 'Inner Work Foundation', 'Shadow Work Basics', 'Limiting Beliefs Identification', 'Breaking Patterns', 'Pattern Recognition', 'Behavioral Change', 'Emotional Mastery', 'Emotional Intelligence', 'Stress Management')
ON CONFLICT (course_id) DO NOTHING;

-- Insert course content
INSERT INTO course_content (lesson_id, lesson_title, the_hook, attached_to_course, attached_to_chapter) VALUES
('1-1-1', 'Understanding Your Values', 'Discover what truly drives your decisions and shapes your life.', 1, 1),
('1-1-2', 'Personality Assessment', 'Uncover your unique strengths and how they impact your relationships.', 1, 1),
('1-2-1', 'SMART Goal Framework', 'Learn the proven system that turns dreams into achievable milestones.', 1, 2),
('1-2-2', 'Creating Action Plans', 'Transform your goals into step-by-step roadmaps for success.', 1, 2),
('1-3-1', 'Habit Formation Science', 'Understand the neuroscience behind lasting behavioral change.', 1, 3),
('1-3-2', 'The 21-Day Challenge', 'Implement a systematic approach to building positive habits.', 1, 3),
('2-1-1', 'Leadership Styles Assessment', 'Discover your natural leadership style and when to adapt it.', 2, 1),
('2-1-2', 'Emotional Intelligence for Leaders', 'Develop the emotional skills essential for effective leadership.', 2, 1),
('2-2-1', 'Building High-Performance Teams', 'Learn the principles of creating exceptional teams.', 2, 2),
('2-2-2', 'Conflict Resolution Strategies', 'Master techniques for resolving conflicts constructively.', 2, 2)
ON CONFLICT (lesson_id) DO NOTHING;
```

## 🧪 Test the Fixes

After implementing the fixes, test them:

```javascript
// Test in browser console
import { supabase } from './src/integrations/supabase/client';

// Test 1: Course function
const { data: courses, error } = await supabase.rpc('get_courses_with_counts');
console.log('Courses:', courses);

// Test 2: Basic query
const { data: metadata } = await supabase.from('courses_metadata').select('*');
console.log('Course metadata:', metadata);
```

## 🎯 Next Steps

1. **✅ Run all SQL scripts** in your Supabase SQL Editor
2. **✅ Update CORS settings** in Supabase Dashboard
3. **✅ Test the course flow** using CourseFlowDemo component
4. **🔐 Re-enable RLS** with proper policies for production

## 📋 Security Note

⚠️ **Important**: The current RLS policies are permissive for development. For production:

1. Restrict course write access to admins only
2. Enable proper user-specific access controls
3. Re-enable RLS on all tables with appropriate policies

After these fixes, your course flow should work perfectly! 🚀
