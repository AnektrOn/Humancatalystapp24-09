-- RPC functions to ensure habit and habit_log deletions work reliably with RLS

-- Delete a user's habit and its logs
CREATE OR REPLACE FUNCTION public.delete_user_habit(_habit_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid;
BEGIN
  SELECT auth.uid() INTO _uid;
  IF _uid IS NULL THEN
    RETURN FALSE;
  END IF;

  -- Ensure ownership
  PERFORM 1 FROM public.habits h WHERE h.id = _habit_id AND h.user_id = _uid;
  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  -- Delete logs first, then habit
  DELETE FROM public.habit_logs WHERE user_id = _uid AND habit_id = _habit_id;
  DELETE FROM public.habits WHERE id = _habit_id AND user_id = _uid;
  RETURN TRUE;
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$;

GRANT EXECUTE ON FUNCTION public.delete_user_habit(uuid) TO authenticated;

-- Erase a single day's habit log
CREATE OR REPLACE FUNCTION public.erase_habit_log(_habit_id uuid, _date date)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid;
BEGIN
  SELECT auth.uid() INTO _uid;
  IF _uid IS NULL THEN
    RETURN FALSE;
  END IF;

  DELETE FROM public.habit_logs
  WHERE user_id = _uid AND habit_id = _habit_id AND date = _date;
  RETURN TRUE;
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$;

GRANT EXECUTE ON FUNCTION public.erase_habit_log(uuid, date) TO authenticated;


