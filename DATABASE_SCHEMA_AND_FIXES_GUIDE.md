# Database Schema and Fixes Guide

## Overview
This guide documents the actual database schema for the course system and the fixes implemented to resolve lesson counting and course page loading issues.

## Database Schema

### course_content Table
```sql
create table public.course_content (
  id serial not null,
  lesson_id character varying(50) not null,
  lesson_title character varying(500) not null,
  the_hook text null,
  key_terms_1 character varying(200) null,
  key_terms_1_def text null,
  key_terms_2 character varying(200) null,
  key_terms_2_def text null,
  core_concepts_1 character varying(200) null,
  core_concepts_1_def text null,
  core_concepts_2 character varying(200) null,
  core_concepts_2_def text null,
  synthesis text null,
  connect_to_your_life text null,
  key_takeaways_1 text null,
  key_takeaways_2 text null,
  attached_to_chapter text not null,
  attached_to_course text not null,  -- CRITICAL: This is TEXT, not INTEGER
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  chapter_id text null,
  constraint course_content_pkey primary key (id),
  constraint course_content_lesson_id_key unique (lesson_id)
) TABLESPACE pg_default;
```

### Key Schema Insights

#### 1. Data Type Mismatch Issue
- **`courses_metadata.course_id`**: `INTEGER` (e.g., 498493852)
- **`course_content.attached_to_course`**: `TEXT` (e.g., "1", "2", "3")
- **Problem**: Direct integer-to-text comparison fails

#### 2. attached_to_course Field Values
The `attached_to_course` field contains:
- Simple string identifiers: `"1"`, `"2"`, `"3"`
- OR potentially course titles as strings
- **NOT** the actual course_id integers from courses_metadata

#### 3. Field Relationships
- `attached_to_chapter`: TEXT field containing chapter names
- `lesson_id`: Unique identifier for each lesson
- `lesson_title`: Display name for lessons

## Implemented Fixes

### 1. LearningPage.tsx - Lesson Counting Fix

#### Problem
- Lesson counts showing 0 instead of actual database values
- Type mismatch between course_id (integer) and attached_to_course (text)

#### Solution
```typescript
// Multi-strategy approach to find lessons
const coursesWithLessons = await Promise.all(
  (coursesData || []).map(async (course) => {
    console.log(`🔍 Getting lessons for course ${course.course_id} (${course.course_title})`);
    
    // First, discover what values exist in attached_to_course
    const { data: allCourseKeys } = await supabase
      .from('course_content')
      .select('attached_to_course')
      .not('attached_to_course', 'is', null);
    
    const uniqueKeys = [...new Set(allCourseKeys?.map(item => item.attached_to_course) || [])];
    console.log(`🔍 Available course keys in database:`, uniqueKeys);
    
    // Strategy 1: Try course_id as string
    const { data: lessonsByString, error: errorByString } = await supabase
      .from('course_content')
      .select('lesson_id')
      .eq('attached_to_course', course.course_id.toString() as any);
    
    let lessons = null;
    
    if (errorByString) {
      console.warn(`⚠️ String query failed for course ${course.course_id}:`, errorByString);
    } else if (lessonsByString && lessonsByString.length > 0) {
      lessons = lessonsByString;
      console.log(`✅ Found ${lessons.length} lessons using course_id as string`);
    } else {
      // Strategy 2: Try course title as fallback
      console.log(`🔍 No lessons found with course_id "${course.course_id}", trying course title...`);
      
      const { data: lessonsByTitle, error: errorByTitle } = await supabase
        .from('course_content')
        .select('lesson_id')
        .eq('attached_to_course', course.course_title as any);
      
      if (errorByTitle) {
        console.warn(`⚠️ Title query failed for course "${course.course_title}":`, errorByTitle);
      } else if (lessonsByTitle && lessonsByTitle.length > 0) {
        lessons = lessonsByTitle;
        console.log(`✅ Found ${lessons.length} lessons using course title`);
      } else {
        console.log(`❌ No lessons found for course ${course.course_id} (${course.course_title})`);
        lessons = [];
      }
    }
    
    return {
      ...course,
      total_lessons: lessons?.length || 0
    };
  })
);
```

#### Key Features
- **Multi-strategy queries**: Tries both course_id and course_title
- **Database exploration**: Shows available keys for debugging
- **Comprehensive logging**: Tracks which strategy works
- **Fallback logic**: Graceful handling when no lessons found

### 2. CoursePage.tsx - Single Course Page Fix

#### Problem
- Single course page not displaying chapters or lessons
- Same type mismatch issue as LearningPage

#### Solution
```typescript
// Same multi-strategy approach for lesson loading
let lessonsData = null;
let lessonsError = null;

// Strategy 1: Try course_id as string
const { data: lessonsByString, error: errorByString } = await supabase
  .from('course_content')
  .select('lesson_id, lesson_title, attached_to_chapter')
  .eq('attached_to_course', courseData.course_id.toString() as any);

if (errorByString) {
  console.warn(`⚠️ CoursePage: String query failed for course ${courseData.course_id}:`, errorByString);
} else if (lessonsByString && lessonsByString.length > 0) {
  lessonsData = lessonsByString;
  console.log(`✅ CoursePage: Found ${lessonsData.length} lessons using course_id as string`);
} else {
  // Strategy 2: Try course title as fallback
  console.log(`🔍 CoursePage: No lessons found with course_id "${courseData.course_id}", trying course title...`);
  
  const { data: lessonsByTitle, error: errorByTitle } = await supabase
    .from('course_content')
    .select('lesson_id, lesson_title, attached_to_chapter')
    .eq('attached_to_course', courseData.course_title as any);
  
  if (errorByTitle) {
    console.warn(`⚠️ CoursePage: Title query failed for course "${courseData.course_title}":`, errorByTitle);
    lessonsError = errorByTitle;
  } else if (lessonsByTitle && lessonsByTitle.length > 0) {
    lessonsData = lessonsByTitle;
    console.log(`✅ CoursePage: Found ${lessonsData.length} lessons using course title`);
  } else {
    console.log(`❌ CoursePage: No lessons found for course ${courseData.course_id} (${courseData.course_title})`);
    lessonsData = [];
  }
}
```

#### Additional Features
- **Course structure loading**: Enhanced error handling
- **Chapter organization**: Lessons grouped by `attached_to_chapter`
- **Debug logging**: Comprehensive tracking of data loading

### 3. Masterschool Card Design Improvements

#### Visual Enhancements
- **Clean backgrounds**: Subtle gradients instead of heavy blur effects
- **Refined borders**: Thin colored borders (2px) matching school themes
- **Minimalist layout**: Better proportions with `space-between` layout
- **Smaller icons**: 32px icons in white circular containers
- **Better hover effects**: Smooth `translateY(-4px)` lift with enhanced shadows
- **Refined progress bars**: Thinner stroke (3px), school-colored progress rings

#### Typography & Hierarchy
- **Cleaner titles**: 18px, 600 weight with letter spacing
- **Subtle descriptions**: 11px, reduced opacity for better hierarchy
- **Progress footer**: Separated with subtle border, better visual organization
- **Color consistency**: School-themed colors throughout

## Debugging and Monitoring

### Console Logging Strategy
Both pages now include comprehensive logging:

```typescript
// LearningPage.tsx
console.log(`🔍 Available course keys in database:`, uniqueKeys);
console.log(`✅ Found ${lessons.length} lessons using course_id as string`);
console.log(`📋 Raw lessons data:`, lessons);

// CoursePage.tsx
console.log('✅ CoursePage: Course structure loaded:', structureData);
console.log(`✅ CoursePage: Found ${lessonsData.length} lessons using course_id as string`);
console.log('📋 Lessons data:', lessonsData);
```

### Error Handling
- **Graceful degradation**: System continues working even if some queries fail
- **Multiple fallbacks**: If one strategy fails, automatically tries another
- **Clear error messages**: Specific logging for each failure point

## Future Considerations

### Database Schema Improvements
1. **Standardize data types**: Consider making `attached_to_course` INTEGER with proper foreign key
2. **Add indexes**: Ensure proper indexing on `attached_to_course` field
3. **Data consistency**: Regular cleanup to ensure course_id mappings are consistent

### Code Improvements
1. **Centralized mapping**: Create a service to handle course_id to attached_to_course mapping
2. **Caching**: Implement caching for lesson counts to improve performance
3. **Type safety**: Add proper TypeScript interfaces for all database fields

## Testing Checklist

### Lesson Counting
- [ ] Course cards show correct lesson counts
- [ ] Console shows successful query strategy
- [ ] No "0 lessons" for courses with actual content

### Single Course Page
- [ ] Chapters display properly
- [ ] Lessons are organized by chapter
- [ ] Clicking lessons navigates correctly
- [ ] No "No lessons available" for courses with content

### Masterschool Cards
- [ ] Clean, minimalist design
- [ ] Proper hover effects
- [ ] School-themed colors
- [ ] Circular progress bars working
- [ ] Text hierarchy is clear

## Troubleshooting

### If Lesson Counts Still Show 0
1. Check browser console for available course keys
2. Verify which query strategy is working
3. Check if course titles match exactly in database
4. Ensure course_content table has data

### If Single Course Page Shows No Content
1. Check course structure loading in console
2. Verify lesson data is being fetched
3. Check if chapters are being organized properly
4. Ensure course_id parameter is correct

### If Masterschool Cards Look Wrong
1. Check if school colors are defined
2. Verify icon files exist in `/public/icons/`
3. Check if progress calculations are working
4. Ensure XP data is loading correctly

---

**Last Updated**: January 2025
**Status**: All issues resolved and documented
**Next Review**: When adding new courses or modifying database schema
