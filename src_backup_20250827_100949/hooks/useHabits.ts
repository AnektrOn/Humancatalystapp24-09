import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'custom';
  custom_days: number[];
  target_count: number;
  streak_count: number;
  longest_streak: number;
  total_completed: number;
  is_active: boolean;
  completion_log: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface HabitLog {
  id: string;
  user_id: string;
  habit_id: string;
  date: string;
  completed: boolean;
  count: number;
  notes?: string;
  xp_earned: number;
  skills_awarded: Record<string, any>;
  logged_at: string;
}

export const useHabits = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load habits from database
  useEffect(() => {
    const loadHabits = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setIsLoading(false);
          return;
        }

        // Fetch habits
        const { data: habitsData, error: habitsError } = await supabase
          .from('habits')
          .select('*')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .order('created_at', { ascending: true });

        if (habitsError) {
          console.error('Error loading habits:', habitsError);
        } else {
          setHabits(habitsData || []);
        }

        // Fetch habit logs for the last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const { data: logsData, error: logsError } = await supabase
          .from('habit_logs')
          .select('*')
          .eq('user_id', user.id)
          .gte('date', thirtyDaysAgo.toISOString().split('T')[0])
          .order('date', { ascending: false });

        if (logsError) {
          console.error('Error loading habit logs:', logsError);
        } else {
          setHabitLogs(logsData || []);
        }
      } catch (error) {
        console.error('Error in loadHabits:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadHabits();
  }, []);

  // Create a new habit
  const createHabit = async (habitData: Omit<Habit, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('habits')
        .insert({
          user_id: user.id,
          ...habitData,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating habit:', error);
        return null;
      }

      setHabits(prev => [...prev, data]);
      return data;
    } catch (error) {
      console.error('Error in createHabit:', error);
      return null;
    }
  };

  // Update a habit
  const updateHabit = async (habitId: string, updates: Partial<Habit>) => {
    try {
      const { data, error } = await supabase
        .from('habits')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', habitId)
        .select()
        .single();

      if (error) {
        console.error('Error updating habit:', error);
        return null;
      }

      setHabits(prev => prev.map(habit => habit.id === habitId ? data : habit));
      return data;
    } catch (error) {
      console.error('Error in updateHabit:', error);
      return null;
    }
  };

  // Delete a habit
  const deleteHabit = async (habitId: string) => {
    try {
      const { error } = await supabase
        .from('habits')
        .delete()
        .eq('id', habitId);

      if (error) {
        console.error('Error deleting habit:', error);
        return false;
      }

      setHabits(prev => prev.filter(habit => habit.id !== habitId));
      return true;
    } catch (error) {
      console.error('Error in deleteHabit:', error);
      return false;
    }
  };

  // Complete a habit for today
  const completeHabit = async (habitId: string, count: number = 1, notes?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const today = new Date().toISOString().split('T')[0];

      // Check if already completed today
      const existingLog = habitLogs.find(log => 
        log.habit_id === habitId && log.date === today
      );

      if (existingLog) {
        // Update existing log
        const { data, error } = await supabase
          .from('habit_logs')
          .update({
            count: existingLog.count + count,
            notes: notes || existingLog.notes,
            xp_earned: (existingLog.count + count) * 10, // 10 XP per completion
            logged_at: new Date().toISOString(),
          })
          .eq('id', existingLog.id)
          .select()
          .single();

        if (error) {
          console.error('Error updating habit log:', error);
          return false;
        }

        setHabitLogs(prev => prev.map(log => log.id === existingLog.id ? data : log));
      } else {
        // Create new log
        const { data, error } = await supabase
          .from('habit_logs')
          .insert({
            user_id: user.id,
            habit_id: habitId,
            date: today,
            completed: true,
            count,
            notes,
            xp_earned: count * 10, // 10 XP per completion
            skills_awarded: {},
          })
          .select()
          .single();

        if (error) {
          console.error('Error creating habit log:', error);
          return false;
        }

        setHabitLogs(prev => [data, ...prev]);
      }

      // Update habit streak and total completed
      const habit = habits.find(h => h.id === habitId);
      if (habit) {
        const newTotalCompleted = habit.total_completed + count;
        const newStreakCount = calculateStreak(habitId, today);
        
        await updateHabit(habitId, {
          total_completed: newTotalCompleted,
          streak_count: newStreakCount,
          longest_streak: Math.max(habit.longest_streak, newStreakCount),
        });
      }

      return true;
    } catch (error) {
      console.error('Error in completeHabit:', error);
      return false;
    }
  };

  // Calculate streak for a habit
  const calculateStreak = (habitId: string, currentDate: string): number => {
    const logs = habitLogs.filter(log => log.habit_id === habitId && log.completed);
    if (logs.length === 0) return 0;

    let streak = 0;
    const current = new Date(currentDate);
    
    for (let i = 0; i < 365; i++) { // Check up to 1 year back
      const checkDate = new Date(current);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];
      
      const hasLog = logs.some(log => log.date === dateStr);
      if (hasLog) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  };

  // Get habit completion status for today
  const getHabitStatusForToday = (habitId: string) => {
    const today = new Date().toISOString().split('T')[0];
    return habitLogs.find(log => log.habit_id === habitId && log.date === today);
  };

  // Get habit completion status for a specific date
  const getHabitStatusForDate = (habitId: string, date: string) => {
    return habitLogs.find(log => log.habit_id === habitId && log.date === date);
  };

  return {
    habits,
    habitLogs,
    isLoading,
    createHabit,
    updateHabit,
    deleteHabit,
    completeHabit,
    getHabitStatusForToday,
    getHabitStatusForDate,
    calculateStreak,
  };
};
