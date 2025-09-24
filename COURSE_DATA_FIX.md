# 🚨 CRITICAL BUG FIX: Course Data Type Mismatch

## 🔍 Problem Identified

**Data Type Mismatch:**
- `courses_metadata.course_id` = **INTEGER** (e.g., -1546448980)
- `course_content.attached_to_course` = **STRING** (e.g., "The Shock Doctrine...")

**Result:** Database JOINs fail → "Content: 0 lessons" displayed

## 🛠️ IMMEDIATE FIXES

### **FIX 1: Update Database Function (Quick Fix)**

**Run this in Supabase SQL Editor:**

```sql
-- ========================================
-- FIXED FUNCTION: Get Courses with Counts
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
        -- FIXED: Join by course title instead of ID
        COUNT(DISTINCT cc.lesson_id) as total_lessons
    FROM courses_metadata cm
    LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
    LEFT JOIN course_content cc ON cc.attached_to_course = cm.course_title  -- FIXED: Join by title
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

### **FIX 2: Update Course Service (Frontend Fix)**

**Update `src/services/courseFlowService.ts`:**

```typescript
// In the getCourses method, add error handling for the data mismatch
async getCourses(filters?: CourseFilters): Promise<CourseMetadata[]> {
  try {
    if (filters?.search) {
      return this.searchCourses(filters.search);
    }

    const { data, error } = await supabase.rpc('get_courses_with_counts');
    
    if (error) {
      console.warn('Database function failed, falling back to direct query:', error.message);
      
      // Fallback: Direct query without function
      const { data: coursesData, error: coursesError } = await supabase
        .from('courses_metadata')
        .select('*')
        .eq('status', 'published');
      
      if (coursesError) throw coursesError;
      
      // Manually count lessons for each course
      const coursesWithCounts = await Promise.all(
        coursesData.map(async (course) => {
          const { data: lessonCount } = await supabase
            .from('course_content')
            .select('lesson_id', { count: 'exact' })
            .eq('attached_to_course', course.course_title);
          
          return {
            ...course,
            chapter_count: 0, // Will be calculated separately
            total_lessons: lessonCount?.length || 0
          };
        })
      );
      
      return coursesWithCounts;
    }
    
    return data || [];
  } catch (error) {
    console.error('Error fetching courses:', error);
    throw error;
  }
}
```

### **FIX 3: Data Structure Fix (Long-term Solution)**

**Option A: Fix the Data (Recommended)**

```sql
-- Add a proper course_id column to course_content
ALTER TABLE course_content 
ADD COLUMN course_id INTEGER;

-- Update course_content to use proper course_id
UPDATE course_content 
SET course_id = cm.course_id
FROM courses_metadata cm 
WHERE course_content.attached_to_course = cm.course_title;

-- Add foreign key constraint
ALTER TABLE course_content 
ADD CONSTRAINT fk_course_content_course_id 
FOREIGN KEY (course_id) REFERENCES courses_metadata(course_id);

-- Update the function to use proper JOIN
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
        COALESCE(cs.chapter_count::BIGINT, 0) as chapter_count,
        COUNT(DISTINCT cc.lesson_id) as total_lessons
    FROM courses_metadata cm
    LEFT JOIN course_structure cs ON cm.course_id = cs.course_id
    LEFT JOIN course_content cc ON cc.course_id = cm.course_id  -- PROPER JOIN
    WHERE cm.status = 'published'
    GROUP BY cm.course_id, cm.course_title, cm.course_description, cm.school_name, 
             cm.masterschool, cm.difficulty_level, cm.topic, cm.duration_hours, 
             cm.xp_threshold, cm.status, cm.created_at, cs.chapter_count
    ORDER BY cm.created_at DESC;
END;
$$ LANGUAGE plpgsql;
```

## 🧪 Test the Fix

After applying **FIX 1**, test with:

```javascript
// Test in browser console
import { supabase } from './src/integrations/supabase/client';

const { data: courses, error } = await supabase.rpc('get_courses_with_counts');
console.log('Fixed courses:', courses);
```

## 📋 Expected Results

After the fix:
- ✅ **"Content: 0 lessons"** → **"Content: 5 lessons"** (or actual count)
- ✅ **Negative Course IDs** → Still there but functional
- ✅ **Database JOINs** → Working properly
- ✅ **Course Flow** → Fully functional

## 🎯 Priority

1. **IMMEDIATE**: Apply FIX 1 (Database Function)
2. **SHORT-TERM**: Apply FIX 2 (Frontend Service)
3. **LONG-TERM**: Apply FIX 3 (Data Structure)

This will resolve the "Content: 0 lessons" bug immediately! 🚀
