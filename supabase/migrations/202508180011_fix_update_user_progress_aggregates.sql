-- Fix NULL user_id on DELETE trigger events and remove invalid column references

CREATE OR REPLACE FUNCTION public.update_user_progress_aggregates()
RETURNS TRIGGER AS $$
DECLARE
  uid uuid;
BEGIN
  -- On DELETE, NEW is NULL; use OLD.user_id. On INSERT/UPDATE, NEW.user_id exists.
  uid := COALESCE(NEW.user_id, OLD.user_id);

  IF uid IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  INSERT INTO user_progress (
      user_id,
      total_habits_completed,
      total_lessons_completed,
      total_quizzes_passed,
      total_watch_time_minutes,
      updated_at
  )
  VALUES (
      uid,
      (SELECT COUNT(*) FROM public.habit_logs WHERE user_id = uid AND completed = true),
      COALESCE((SELECT up.total_lessons_completed FROM public.user_progress up WHERE up.user_id = uid), 0),
      COALESCE((SELECT up.total_quizzes_passed FROM public.user_progress up WHERE up.user_id = uid), 0),
      (SELECT COALESCE(SUM(duration_minutes), 0) FROM public.video_watching_sessions WHERE user_id = uid),
      NOW()
  )
  ON CONFLICT (user_id) DO UPDATE SET
      total_habits_completed = EXCLUDED.total_habits_completed,
      total_lessons_completed = EXCLUDED.total_lessons_completed,
      total_quizzes_passed = EXCLUDED.total_quizzes_passed,
      total_watch_time_minutes = EXCLUDED.total_watch_time_minutes,
      updated_at = NOW();

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;


