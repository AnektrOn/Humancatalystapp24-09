# 🧠 QUIZZES PAGE DEVELOPMENT GUIDE

## **CURRENT STATE:**
- **Quizzes.tsx** exists but needs development
- **Database tables** for quizzes are available
- **Integration** with lesson system needed

## **DATABASE TABLES FOR QUIZZES:**

### **Primary Tables:**
1. **`quizzes`** - Quiz metadata
   - `id` (string)
   - `lesson_id` (string) - Links to lessons
   - `title`, `description`
   - `time_limit_minutes`
   - `xp_reward`
   - `difficulty_level`

2. **`quiz_questions`** - Quiz questions
   - `id` (string)
   - `quiz_id` (string)
   - `question_text`
   - `question_type` (multiple_choice, true_false, etc.)
   - `order_index`

3. **`quiz_answers`** - Answer options
   - `id` (string)
   - `question_id` (string)
   - `answer_text`
   - `is_correct` (boolean)
   - `order_index`

4. **`user_quiz_attempts`** - User quiz attempts
   - `id` (string)
   - `user_id` (string)
   - `quiz_id` (string)
   - `score_percentage`
   - `time_taken_minutes`
   - `completed_at`

## **QUIZZES PAGE FEATURES TO IMPLEMENT:**

### **1. Quiz List View**
- Display available quizzes
- Filter by difficulty, lesson, category
- Show quiz metadata (time limit, XP reward, difficulty)

### **2. Quiz Taking Interface**
- Question-by-question navigation
- Timer functionality
- Progress tracking
- Answer selection and validation

### **3. Results & Feedback**
- Score calculation
- XP reward distribution
- Correct/incorrect answer review
- Performance analytics

### **4. Integration with Lessons**
- Link quizzes to specific lessons
- Show quiz availability based on lesson completion
- Progress tracking across lessons and quizzes

## **IMPLEMENTATION PLAN:**

### **Phase 1: Basic Quiz List**
```typescript
const loadQuizzes = async () => {
  const { data: quizzes, error } = await supabase
    .from('quizzes')
    .select(`
      *,
      quiz_questions(count),
      user_quiz_attempts!inner(
        user_id,
        score_percentage,
        completed_at
      )
    `)
    .eq('user_quiz_attempts.user_id', user.id);
};
```

### **Phase 2: Quiz Taking Interface**
```typescript
const startQuiz = async (quizId: string) => {
  const { data: quiz, error } = await supabase
    .from('quizzes')
    .select(`
      *,
      quiz_questions(
        *,
        quiz_answers(*)
      )
    `)
    .eq('id', quizId)
    .single();
};
```

### **Phase 3: Results & Progress**
```typescript
const submitQuiz = async (answers: QuizAnswers) => {
  // Calculate score
  const score = calculateScore(answers);
  
  // Save attempt
  await supabase
    .from('user_quiz_attempts')
    .insert({
      user_id: user.id,
      quiz_id: quizId,
      score_percentage: score,
      time_taken_minutes: timeSpent
    });
  
  // Award XP
  if (score >= 70) {
    await awardXP(user.id, quiz.xp_reward, 'quiz_completion');
  }
};
```

## **UI COMPONENTS NEEDED:**

### **1. QuizCard Component**
- Quiz title and description
- Difficulty indicator
- Time limit and XP reward
- Start/Retake button

### **2. QuizInterface Component**
- Question display
- Answer options
- Navigation (Previous/Next)
- Timer display
- Progress bar

### **3. QuizResults Component**
- Score display
- Answer review
- XP earned
- Performance feedback

## **INTEGRATION POINTS:**

### **1. Lesson System**
- Show quizzes available for completed lessons
- Link quiz completion to lesson progress
- Unlock advanced quizzes based on lesson mastery

### **2. Progress System**
- Track quiz completion rates
- Include quiz scores in analytics
- Use quiz performance for recommendations

### **3. Gamification**
- XP rewards for quiz completion
- Achievement unlocks for quiz mastery
- Leaderboard integration for quiz scores

## **NEXT STEPS:**
1. Design quiz list interface
2. Implement quiz taking functionality
3. Add results and feedback system
4. Integrate with lesson system
5. Add progress tracking
6. Test with sample quiz data
