-- Quiz-Based Completion System Migration
-- This migration sets up secure quiz-based lesson completion

-- 1. Create function to handle quiz completion and lesson marking
CREATE OR REPLACE FUNCTION complete_quiz_and_lesson(
  quiz_id UUID,
  user_id UUID,
  score DECIMAL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  quiz_record RECORD;
  lesson_record RECORD;
  chapter_record RECORD;
  course_record RECORD;
  xp_earned INTEGER := 0;
  lesson_completed BOOLEAN := FALSE;
  chapter_completed BOOLEAN := FALSE;
  course_completed BOOLEAN := FALSE;
  result JSON;
BEGIN
  -- Get quiz details
  SELECT * INTO quiz_record 
  FROM quizzes 
  WHERE id = quiz_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Quiz not found');
  END IF;
  
  -- Check if user already completed this quiz
  IF quiz_record.completed THEN
    RETURN json_build_object('error', 'Quiz already completed');
  END IF;
  
  -- Get lesson details
  SELECT * INTO lesson_record 
  FROM lessons 
  WHERE id = quiz_record.lesson_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Lesson not found');
  END IF;
  
  -- Calculate XP earned (minimum 50% score required)
  IF score >= 50 THEN
    xp_earned := COALESCE(quiz_record.xp_reward, 25);
    lesson_completed := TRUE;
  END IF;
  
  -- Update quiz completion
  UPDATE quizzes 
  SET completed = TRUE, score = score
  WHERE id = quiz_id;
  
  -- Update user progress
  INSERT INTO user_progress (user_id, quizzes_completed, total_xp)
  VALUES (user_id, ARRAY[quiz_id::text], xp_earned)
  ON CONFLICT (user_id) DO UPDATE SET
    quizzes_completed = array_append(user_progress.quizzes_completed, quiz_id::text),
    total_xp = user_progress.total_xp + xp_earned,
    last_activity_date = NOW();
  
  -- If lesson completed, mark it and check chapter/course completion
  IF lesson_completed THEN
    -- Mark lesson as completed
    UPDATE lessons 
    SET completed = TRUE
    WHERE id = lesson_record.id;
    
    -- Add lesson to user's completed lessons
    UPDATE user_progress 
    SET lessons_completed = array_append(lessons_completed, lesson_record.id::text)
    WHERE user_id = user_id;
    
    -- Check if all lessons in chapter are completed
    SELECT COUNT(*) = COUNT(CASE WHEN completed THEN 1 END) INTO chapter_completed
    FROM lessons 
    WHERE chapter_id = lesson_record.chapter_id;
    
    IF chapter_completed THEN
      -- Mark chapter as completed
      UPDATE chapters 
      SET completed = TRUE
      WHERE id = lesson_record.chapter_id;
      
      -- Add chapter to user's completed chapters
      UPDATE user_progress 
      SET chapters_completed = array_append(chapters_completed, lesson_record.chapter_id::text)
      WHERE user_id = user_id;
      
      -- Check if all chapters in course are completed
      SELECT COUNT(*) = COUNT(CASE WHEN completed THEN 1 END) INTO course_completed
      FROM chapters 
      WHERE course_id = lesson_record.course_id;
      
      IF course_completed THEN
        -- Mark course as completed
        UPDATE courses 
        SET completed = TRUE, completed_at = NOW()
        WHERE id = lesson_record.course_id;
        
        -- Add course to user's completed courses
        UPDATE user_progress 
        SET courses_completed = array_append(courses_completed, lesson_record.course_id::text)
        WHERE user_id = user_id;
      END IF;
    END IF;
  END IF;
  
  -- Return result
  result := json_build_object(
    'success', TRUE,
    'score', score,
    'xp_earned', xp_earned,
    'lesson_completed', lesson_completed,
    'chapter_completed', chapter_completed,
    'course_completed', course_completed,
    'lesson_id', lesson_record.id,
    'chapter_id', lesson_record.chapter_id,
    'course_id', lesson_record.course_id
  );
  
  RETURN result;
END;
$$;

-- 2. Create RLS policies to prevent manual completion bypass

-- Policy for lessons table - prevent manual completion updates
CREATE POLICY "prevent_manual_lesson_completion" ON lessons
  FOR UPDATE USING (auth.uid()::text = 'system' OR completed IS NOT DISTINCT FROM OLD.completed);

-- Policy for chapters table - prevent manual completion updates  
CREATE POLICY "prevent_manual_chapter_completion" ON chapters
  FOR UPDATE USING (auth.uid()::text = 'system' OR completed IS NOT DISTINCT FROM OLD.completed);

-- Policy for courses table - prevent manual completion updates
CREATE POLICY "prevent_manual_course_completion" ON courses
  FOR UPDATE USING (auth.uid()::text = 'system' OR completed IS NOT DISTINCT FROM OLD.completed);

-- Policy for quizzes table - prevent manual completion updates
CREATE POLICY "prevent_manual_quiz_completion" ON quizzes
  FOR UPDATE USING (auth.uid()::text = 'system' OR completed IS NOT DISTINCT FROM OLD.completed);

-- 3. Create function to get lesson completion status
CREATE OR REPLACE FUNCTION get_lesson_completion_status(
  lesson_id UUID,
  user_id UUID
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  lesson_record RECORD;
  quiz_record RECORD;
  user_progress_record RECORD;
  result JSON;
BEGIN
  -- Get lesson details
  SELECT * INTO lesson_record 
  FROM lessons 
  WHERE id = lesson_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Lesson not found');
  END IF;
  
  -- Get associated quiz
  SELECT * INTO quiz_record 
  FROM quizzes 
  WHERE lesson_id = lesson_id;
  
  -- Get user progress
  SELECT * INTO user_progress_record 
  FROM user_progress 
  WHERE user_id = user_id;
  
  result := json_build_object(
    'lesson_id', lesson_id,
    'lesson_completed', lesson_record.completed,
    'has_quiz', quiz_record.id IS NOT NULL,
    'quiz_completed', quiz_record.completed,
    'quiz_score', quiz_record.score,
    'user_has_progress', user_progress_record.user_id IS NOT NULL
  );
  
  RETURN result;
END;
$$;

-- 4. Create function to get chapter completion status
CREATE OR REPLACE FUNCTION get_chapter_completion_status(
  chapter_id UUID,
  user_id UUID
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  chapter_record RECORD;
  lessons_count INTEGER;
  completed_lessons_count INTEGER;
  result JSON;
BEGIN
  -- Get chapter details
  SELECT * INTO chapter_record 
  FROM chapters 
  WHERE id = chapter_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Chapter not found');
  END IF;
  
  -- Count total lessons and completed lessons
  SELECT 
    COUNT(*) as total,
    COUNT(CASE WHEN completed THEN 1 END) as completed
  INTO lessons_count, completed_lessons_count
  FROM lessons 
  WHERE chapter_id = chapter_id;
  
  result := json_build_object(
    'chapter_id', chapter_id,
    'chapter_completed', chapter_record.completed,
    'total_lessons', lessons_count,
    'completed_lessons', completed_lessons_count,
    'completion_percentage', CASE 
      WHEN lessons_count > 0 THEN (completed_lessons_count::DECIMAL / lessons_count * 100)
      ELSE 0 
    END
  );
  
  RETURN result;
END;
$$;

-- 5. Enable RLS on all relevant tables
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

-- 6. Create basic read policies
CREATE POLICY "users_can_read_lessons" ON lessons FOR SELECT USING (true);
CREATE POLICY "users_can_read_chapters" ON chapters FOR SELECT USING (true);
CREATE POLICY "users_can_read_courses" ON courses FOR SELECT USING (true);
CREATE POLICY "users_can_read_quizzes" ON quizzes FOR SELECT USING (true);
CREATE POLICY "users_can_read_own_progress" ON user_progress FOR SELECT USING (auth.uid()::text = user_id);

-- 7. Create insert/update policies for user_progress
CREATE POLICY "users_can_update_own_progress" ON user_progress 
  FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "users_can_insert_own_progress" ON user_progress 
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- 8. Grant necessary permissions
GRANT EXECUTE ON FUNCTION complete_quiz_and_lesson(UUID, UUID, DECIMAL) TO authenticated;
GRANT EXECUTE ON FUNCTION get_lesson_completion_status(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_chapter_completion_status(UUID, UUID) TO authenticated;

-- 9. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_lessons_chapter_id ON lessons(chapter_id);
CREATE INDEX IF NOT EXISTS idx_lessons_course_id ON lessons(course_id);
CREATE INDEX IF NOT EXISTS idx_quizzes_lesson_id ON quizzes(lesson_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id); 