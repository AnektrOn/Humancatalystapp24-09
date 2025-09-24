# 🎓 Complete Course Flow Setup Instructions

## 🚀 Current Status
✅ **Supabase Connection**: Working  
✅ **Database Tables**: All course tables exist with correct structure  
✅ **Database Functions**: Course flow functions are ready  
❌ **RLS Policies**: Need to be configured  
❌ **Sample Data**: Blocked by RLS policies  

## 📋 Step-by-Step Setup

### Step 1: Configure Row Level Security Policies

**Go to your Supabase Dashboard → SQL Editor and run this SQL:**

```sql
-- Setup Row Level Security Policies for Course Tables
-- This allows proper access to course data while maintaining security

-- =====================================================
-- 1. COURSES_METADATA TABLE POLICIES
-- =====================================================

-- Enable RLS on courses_metadata
ALTER TABLE courses_metadata ENABLE ROW LEVEL SECURITY;

-- Policy: Allow all authenticated users to read published courses
CREATE POLICY "Allow authenticated users to read published courses"
ON courses_metadata FOR SELECT
TO authenticated
USING (status = 'published');

-- Policy: Allow service role to manage all course metadata
CREATE POLICY "Allow service role full access to course metadata"
ON courses_metadata FOR ALL
TO service_role
USING (true);

-- Policy: Allow authenticated users to read all courses (for development)
CREATE POLICY "Allow authenticated users to read all courses"
ON courses_metadata FOR SELECT
TO authenticated
USING (true);

-- =====================================================
-- 2. COURSE_STRUCTURE TABLE POLICIES
-- =====================================================

-- Enable RLS on course_structure
ALTER TABLE course_structure ENABLE ROW LEVEL SECURITY;

-- Policy: Allow authenticated users to read course structure
CREATE POLICY "Allow authenticated users to read course structure"
ON course_structure FOR SELECT
TO authenticated
USING (true);

-- Policy: Allow service role to manage course structure
CREATE POLICY "Allow service role full access to course structure"
ON course_structure FOR ALL
TO service_role
USING (true);

-- =====================================================
-- 3. COURSE_CONTENT TABLE POLICIES
-- =====================================================

-- Enable RLS on course_content
ALTER TABLE course_content ENABLE ROW LEVEL SECURITY;

-- Policy: Allow authenticated users to read course content
CREATE POLICY "Allow authenticated users to read course content"
ON course_content FOR SELECT
TO authenticated
USING (true);

-- Policy: Allow service role to manage course content
CREATE POLICY "Allow service role full access to course content"
ON course_content FOR ALL
TO service_role
USING (true);

-- =====================================================
-- 4. TEMPORARY: Allow inserts for setup (remove in production)
-- =====================================================

-- Temporary policy to allow inserts during setup
CREATE POLICY "Temporary: Allow inserts for course setup"
ON courses_metadata FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Temporary: Allow inserts for structure setup"
ON course_structure FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Temporary: Allow inserts for content setup"
ON course_content FOR INSERT
TO authenticated
WITH CHECK (true);
```

### Step 2: Create Database Functions

**Run this in Supabase SQL Editor:**

```sql
-- ========================================
-- FUNCTION 1: Get Courses with Counts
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
        -- Count chapters for this course
        COALESCE(cs.chapter_count, 0)::BIGINT as chapter_count,
        -- Count total lessons for this course
        COUNT(DISTINCT cc.lesson_id) as total_lessons
    FROM courses_metadata cm
    LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
    LEFT JOIN course_content cc ON cc.attached_to_course = cm.course_id
    WHERE cm.status = 'published'
    GROUP BY cm.course_id, cm.course_title, cm.course_description, cm.school_name, 
             cm.masterschool, cm.difficulty_level, cm.topic, cm.duration_hours, 
             cm.xp_threshold, cm.status, cm.created_at, cs.chapter_count
    ORDER BY cm.created_at DESC;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_courses_with_counts() TO authenticated;
```

### Step 3: Populate Sample Data

**Run this script after completing Steps 1 & 2:**

```bash
node fix_course_schema.js
```

### Step 4: Verify Setup

**Test the course flow by running:**

```javascript
// Test in browser console or Node.js
import { supabase } from './src/integrations/supabase/client';

// Test course retrieval
const { data: courses, error } = await supabase
  .from('courses_metadata')
  .select('*');

console.log('Courses:', courses);

// Test function call
const { data: coursesWithCounts, error: funcError } = await supabase
  .rpc('get_courses_with_counts');

console.log('Courses with counts:', coursesWithCounts);
```

## 🗂️ Database Structure Overview

### Tables Created:
1. **`courses_metadata`** - Main course information
2. **`course_structure`** - Chapter and lesson organization  
3. **`course_content`** - Detailed lesson content
4. **`user_lesson_progress`** - User progress tracking (if exists)

### Key Features:
- ✅ **Masterschool Integration**: Ignition, Insight, Transformation, God mode
- ✅ **XP Thresholds**: Course unlock requirements
- ✅ **Flexible Structure**: Up to 5 chapters, 4 lessons each
- ✅ **Progress Tracking**: User completion status
- ✅ **Search & Filtering**: By school, difficulty, topic
- ✅ **Security**: Row Level Security policies

## 🔧 Next Steps

After completing the database setup:

1. **Update TypeScript Types** - Match new database schema
2. **Configure Course Service** - Use database functions  
3. **Test Frontend Integration** - Verify course flow works
4. **Set Up User Progress** - Track lesson completion
5. **Remove Temporary Policies** - Secure for production

## 🎯 Expected Result

Once complete, you'll have:
- ✅ Working course navigation
- ✅ Chapter and lesson structure
- ✅ User progress tracking
- ✅ Masterschool progression system
- ✅ Search and filtering
- ✅ Secure data access

**The course flow will be fully functional and integrated with your existing XP and progression systems!** 🎉
