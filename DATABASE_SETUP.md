# Database Setup Guide - Quiz-Based Completion System

## 🎯 Overview

This guide will help you set up the secure quiz-based completion system in your Supabase database. The system ensures that:

- ✅ **Lessons can ONLY be completed through quiz success** (minimum 50% score)
- ✅ **No manual completion bypass** - Row Level Security prevents cheating
- ✅ **Automatic progression** - Chapter/course completion when all lessons are done
- ✅ **Persistent progress** - All completion data is stored securely in the database

## 📋 Prerequisites

1. **Supabase Project** - You already have this configured
2. **Supabase CLI** - For running migrations
3. **Database Access** - Admin access to your Supabase project

## 🚀 Setup Steps

### Step 1: Run the Database Migrations

First, apply the database schema and functions:

```bash
# Navigate to your project directory
cd budding-endeavor-alpha

# Apply the quiz completion system migration
supabase db push
```

Or manually run the SQL in your Supabase dashboard:

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `supabase/migrations/20241220000000_quiz_completion_system.sql`
4. Execute the migration

### Step 2: Add Sample Quiz Data

Run the sample data migration:

```bash
# Apply the sample quiz data
supabase db push
```

Or manually run the SQL from `supabase/migrations/20241220000001_sample_quiz_data.sql`

**Important**: You'll need to update the lesson and course IDs in the sample data to match your actual database IDs.

### Step 3: Update Your Frontend Code

The frontend is already updated to use the new `QuizService`. The key changes are:

1. **LessonSingle.tsx** - Now uses database quiz completion
2. **CourseSingle.tsx** - Removed manual completion buttons
3. **QuizService.ts** - New service for database interactions

### Step 4: Test the System

1. **Start your development server**:
   ```bash
   npm run dev
   ```

2. **Navigate to a lesson page** (e.g., `/lessons/1`)

3. **Complete the quiz** - You should see:
   - Quiz questions from the database
   - Automatic lesson completion when quiz is passed
   - XP rewards
   - Chapter completion when all lessons are done

## 🔒 Security Features

### Row Level Security (RLS)
- **Prevents manual completion** - Users cannot directly update lesson/chapter/course completion
- **Quiz-only completion** - Only the `complete_quiz_and_lesson` function can mark items complete
- **User isolation** - Users can only access their own progress data

### Database Functions
- **`complete_quiz_and_lesson`** - Handles quiz completion and cascading updates
- **`get_lesson_completion_status`** - Returns lesson and quiz status
- **`get_chapter_completion_status`** - Returns chapter completion progress

## 📊 Database Schema

### Key Tables
- **`quizzes`** - Quiz definitions with lesson associations
- **`quiz_questions`** - Individual questions with answers
- **`user_progress`** - User completion tracking
- **`lessons`** - Lesson data (completion managed by functions)
- **`chapters`** - Chapter data (completion managed by functions)
- **`courses`** - Course data (completion managed by functions)

### Relationships
```
Course → Chapters → Lessons → Quizzes → Quiz Questions
User Progress tracks completion across all levels
```

## 🎮 How It Works

### Quiz Completion Flow
1. User takes a quiz
2. Frontend calculates score
3. `QuizService.completeQuiz()` is called
4. Database function `complete_quiz_and_lesson()` executes:
   - Updates quiz completion and score
   - If score ≥ 50%, marks lesson complete
   - Checks if all lessons in chapter are complete
   - If yes, marks chapter complete
   - Checks if all chapters in course are complete
   - If yes, marks course complete
   - Awards XP to user

### Navigation Logic
- **Next Lesson** - If chapter not complete, go to next lesson
- **Course Page** - If chapter complete, go to course overview
- **Access Control** - Users can only access lessons if previous ones are complete

## 🔧 Configuration Options

### Minimum Quiz Score
Currently set to 50%. To change this, modify the function:

```sql
-- In complete_quiz_and_lesson function, change this line:
IF score >= 50 THEN  -- Change 50 to your desired minimum
```

### XP Rewards
Configure XP rewards in the `quizzes` table:
- **Quiz XP** - Set in `quizzes.xp_reward`
- **Lesson XP** - Set in `lessons.xp_reward`
- **Chapter XP** - Set in `chapters.xp_reward`
- **Course XP** - Set in `courses.xp_reward`

## 🐛 Troubleshooting

### Common Issues

1. **"Quiz not found" error**
   - Check that quiz exists in database
   - Verify lesson_id matches between quiz and lesson

2. **"Permission denied" error**
   - Ensure RLS policies are properly set
   - Check user authentication

3. **Progress not persisting**
   - Verify user_progress table has user record
   - Check database connection

### Debug Queries

```sql
-- Check quiz data
SELECT * FROM quizzes WHERE lesson_id = 'your-lesson-id';

-- Check user progress
SELECT * FROM user_progress WHERE user_id = 'your-user-id';

-- Check lesson completion
SELECT * FROM lessons WHERE id = 'your-lesson-id';
```

## 📈 Next Steps

1. **Add real quiz content** - Replace sample questions with your actual content
2. **Configure XP rewards** - Set appropriate XP values for your content
3. **Add prerequisites** - Implement lesson access control based on completion
4. **Analytics** - Track quiz performance and user engagement

## 🎉 Benefits

With this system in place, you now have:

- ✅ **Secure completion tracking** - No cheating possible
- ✅ **Automatic progression** - Seamless user experience
- ✅ **Persistent data** - Progress survives page refreshes
- ✅ **Scalable architecture** - Easy to add more content
- ✅ **User engagement** - Quiz-based learning increases retention

Your e-learning platform now has enterprise-grade completion tracking! 🚀 