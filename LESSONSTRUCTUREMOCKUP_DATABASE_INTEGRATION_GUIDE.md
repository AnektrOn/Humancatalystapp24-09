# 🎯 LESSONSTRUCTUREMOCKUP DATABASE INTEGRATION GUIDE

## **CURRENT STATE:**
- **LessonStructureMockup.tsx** = Beautiful UI with mock data
- **LessonPage.tsx** = Uses real database tables but basic UI

## **DATABASE TABLES USED BY CURRENT LESSON PAGES:**

### **Primary Tables:**
1. **`course_content`** - Main lesson data
   - `lesson_id` (string)
   - `lesson_title` (string)
   - `the_hook`, `key_terms_1`, `key_terms_1_def`, etc.
   - `attached_to_course` (string/number)

2. **`lessons`** - Alternative lesson structure
   - `id` (string)
   - `title`, `content`, `course_id`
   - `order_index`

3. **`user_lesson_progress`** - User progress tracking
   - `user_id`, `lesson_id`
   - `completed`, `progress_percentage`
   - `time_spent_minutes`

4. **`user_lesson_bookmarks`** - User bookmarks
   - `user_id`, `lesson_id`

5. **`quizzes`** - Lesson quizzes
   - `lesson_id`, `quiz_questions`

## **INTEGRATION PLAN:**

### **Step 1: Replace Mock Data with Database Queries**
```typescript
// Replace this mock data:
const lessonData = {
  title: "Understanding Personal Boundaries",
  metadata: {
    duration_minutes: 30,
    xp_reward: 80,
    difficulty: "intermediate",
    tags: ["boundaries", "relationships", "communication"]
  },
  sections: [...]
};

// With database queries:
const loadLessonData = async () => {
  const { data: lessonData, error } = await supabase
    .from('course_content')
    .select('*')
    .eq('lesson_id', lessonId)
    .single();
};
```

### **Step 2: Map Database Fields to UI Structure**
```typescript
// Map database fields to sections:
const mapDatabaseToSections = (lessonData) => {
  return [
    {
      id: "intro",
      title: "Introduction", 
      type: "overview",
      content: {
        heading: lessonData.lesson_title,
        description: lessonData.the_hook,
        objectives: [
          lessonData.key_takeaways_1,
          lessonData.key_takeaways_2
        ]
      }
    },
    {
      id: "concepts",
      title: "Key Concepts",
      type: "content", 
      content: {
        heading: "Core Concepts",
        categories: [
          {
            title: lessonData.key_terms_1,
            description: lessonData.key_terms_1_def
          },
          {
            title: lessonData.key_terms_2, 
            description: lessonData.key_terms_2_def
          }
        ]
      }
    }
  ];
};
```

### **Step 3: Add Progress Tracking**
```typescript
// Add progress tracking functions:
const markSectionComplete = async (sectionId) => {
  const { error } = await supabase
    .from('user_lesson_progress')
    .upsert({
      user_id: user.id,
      lesson_id: lessonId,
      section_id: sectionId,
      completed: true,
      progress_percentage: calculateProgress()
    });
};
```

### **Step 4: Add Bookmark Functionality**
```typescript
// Add bookmark functions:
const toggleBookmark = async () => {
  if (isBookmarked) {
    await supabase
      .from('user_lesson_bookmarks')
      .delete()
      .eq('user_id', user.id)
      .eq('lesson_id', lessonId);
  } else {
    await supabase
      .from('user_lesson_bookmarks')
      .insert({
        user_id: user.id,
        lesson_id: lessonId
      });
  }
};
```

## **IMPLEMENTATION STEPS:**

1. **Copy LessonStructureMockup.tsx** to **LessonPageNew.tsx**
2. **Replace mock data** with database queries
3. **Add progress tracking** functionality
4. **Add bookmark** functionality  
5. **Test with real lesson data**
6. **Replace old LessonPage.tsx** with new version

## **REQUIRED DATABASE FIELDS:**
- `lesson_id` - Unique identifier
- `lesson_title` - Lesson title
- `the_hook` - Introduction/description
- `key_terms_1`, `key_terms_1_def` - Key terms
- `key_terms_2`, `key_terms_2_def` - More key terms
- `core_concepts_1`, `core_concepts_1_def` - Core concepts
- `core_concepts_2`, `core_concepts_2_def` - More core concepts
- `synthesis` - Synthesis content
- `connect_to_your_life` - Practical application
- `key_takeaways_1`, `key_takeaways_2` - Key takeaways

## **NEXT STEPS:**
1. Implement database integration
2. Test with existing lesson data
3. Add progress tracking
4. Add bookmark functionality
5. Replace old lesson page
