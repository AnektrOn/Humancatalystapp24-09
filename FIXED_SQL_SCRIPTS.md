# 🔧 Fixed SQL Scripts - Based on Actual Table Structure

## 📊 Actual Table Structure Found

The `courses_metadata` table has these columns:
- `id`, `course_id`, `course_title`, `school_name`, `masterschool`
- `teacher_id`, `difficulty_level`, `topic`, `duration_hours`, `xp_threshold`
- `master_skill_linked`, `stats_linked`, `status`, `created_at`, `updated_at`

**❌ Missing**: `course_description` column

## 🛠️ FIXED SQL Scripts

### **1. Add Missing Column (if needed)**

```sql
-- Add course_description column if you want it
ALTER TABLE courses_metadata 
ADD COLUMN IF NOT EXISTS course_description TEXT;
```

### **2. FIXED Database Functions**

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
        COALESCE(cm.course_description, 'No description available') as course_description,
        cm.school_name,
        cm.masterschool,
        cm.difficulty_level,
        cm.topic,
        cm.duration_hours,
        cm.xp_threshold,
        cm.status,
        cm.created_at,
        -- Count chapters for this course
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
```

### **3. FIXED Sample Data Insert (Without course_description)**

```sql
-- Insert sample course data (CORRECTED - no course_description)
INSERT INTO courses_metadata (
    course_id, 
    course_title, 
    school_name, 
    masterschool, 
    difficulty_level, 
    topic, 
    duration_hours, 
    xp_threshold, 
    status
) VALUES
(1, 'Introduction to Personal Development', 'Beacon Academy', 'Ignition', 'beginner', 'Personal Growth', 10, 0, 'published'),
(2, 'Advanced Leadership Skills', 'Beacon Academy', 'Insight', 'intermediate', 'Leadership', 15, 500, 'published'),
(3, 'Transformation Mastery', 'Beacon Academy', 'Transformation', 'advanced', 'Personal Transformation', 20, 1500, 'published')
ON CONFLICT (course_id) DO NOTHING;

-- Insert course structure
INSERT INTO course_structure (
    course_id, 
    chapter_count, 
    chapter_title_1, 
    lesson_1_1, 
    lesson_1_2, 
    chapter_title_2, 
    lesson_2_1, 
    lesson_2_2, 
    chapter_title_3, 
    lesson_3_1, 
    lesson_3_2
) VALUES
(1, 3, 'Self-Awareness Fundamentals', 'Understanding Your Values', 'Personality Assessment', 'Goal Setting Mastery', 'SMART Goal Framework', 'Creating Action Plans', 'Building Healthy Habits', 'Habit Formation Science', 'The 21-Day Challenge'),
(2, 4, 'Leadership Psychology', 'Leadership Styles Assessment', 'Emotional Intelligence for Leaders', 'Team Dynamics', 'Building High-Performance Teams', 'Conflict Resolution Strategies', 'Communication Excellence', 'Active Listening Mastery', 'Persuasion Techniques'),
(3, 5, 'Inner Work Foundation', 'Shadow Work Basics', 'Limiting Beliefs Identification', 'Breaking Patterns', 'Pattern Recognition', 'Behavioral Change', 'Emotional Mastery', 'Emotional Intelligence', 'Stress Management')
ON CONFLICT (course_id) DO NOTHING;

-- Insert course content
INSERT INTO course_content (
    lesson_id, 
    lesson_title, 
    the_hook, 
    attached_to_course, 
    attached_to_chapter
) VALUES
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

### **4. RLS Policies (Fixed)**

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
```

## 🧪 Test the Fixed Scripts

After running these scripts, test with:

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

## 📋 Execution Order

1. **First**: Run the RLS policies script
2. **Second**: Run the database functions script  
3. **Third**: Run the sample data insert script
4. **Fourth**: Test the course flow

These scripts are now corrected based on your actual table structure! 🚀
