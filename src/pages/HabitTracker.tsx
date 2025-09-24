import React, { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import Toolbox from './Toolbox';
import { HabitCard } from '@/components/HabitCard';
import { StatsOverview } from '@/components/StatsOverview';
import { AddHabitModal } from '@/components/AddHabitModal';
import { AchievementToast } from '@/components/AchievementToast';
import { Plus, Sparkles, Target, Trophy, Copy as CopyIcon, Calendar as CalendarIcon, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { CardEnhanced, CardHeader as CardHeaderEnhanced, CardContent as CardContentEnhanced } from '@/components/ui/card-enhanced';
import { ButtonEnhanced, IconButton, FAB } from '@/components/ui/button-enhanced';
import { useUserProgress } from '@/hooks/useUserProgress';
import { useSimpleSkillAward } from '@/hooks/useSimpleSkillAward';
import { supabase } from '@/integrations/supabase/client';
import { addDays, startOfWeek, format, isSameDay, isWithinInterval, setHours, setMinutes } from 'date-fns';
import { EventCalendar, type CalendarEvent } from '@/components/ui/event-calendar';
import {
  listHabits as dbListHabits,
  createHabit as dbCreateHabit,
  deleteHabit as dbDeleteHabit,
  recordHabitEvent,
  removeHabitEvent,
  getHabitLogsByRange,
  getHabitCalendarData,
  getUserDashboardCache,
  getWellbeingByDate,
  saveWellbeingEntry,
} from '@/utils/simpleDatabase'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export type HabitFrequency =
  | 'daily'
  | 'twice_a_day'
  | 'twice_a_week'
  | 'thrice_a_week'
  | 'on_demand'
  | 'custom_days';

export interface Habit {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  streak: number;
  completedToday: boolean;
  totalCompleted: number;
  createdAt: Date;
  frequency: HabitFrequency;
  customDays?: number[]; // 0=Sunday, 6=Saturday
  completionLog?: { [date: string]: boolean };
}

export interface UserStats {
  level: number;
  xp: number;
  xpToNext: number;
  totalHabits: number;
  completedToday: number;
  longestStreak: number;
}

const SUGGESTED_HABITS = [
  { name: "Drink 8 glasses of water", description: "Stay hydrated throughout the day", icon: "💧", color: "bg-primary" },
  { name: "10 minute meditation", description: "Practice mindfulness and reduce stress", icon: "🧘", color: "bg-primary/80" },
  { name: "30 minute exercise", description: "Keep your body active and healthy", icon: "🏃", color: "bg-accent" },
  { name: "Read for 20 minutes", description: "Expand your knowledge and imagination", icon: "📚", color: "bg-secondary" },
  { name: "Write in journal", description: "Reflect on your thoughts and experiences", icon: "✍️", color: "bg-accent/80" },
  { name: "Practice gratitude", description: "List 3 things you're grateful for", icon: "🙏", color: "bg-primary/70" },
  { name: "8 hours of sleep", description: "Get quality rest for better health", icon: "😴", color: "bg-secondary/80" },
  { name: "Eat 5 fruits/vegetables", description: "Nourish your body with healthy foods", icon: "🥗", color: "bg-accent/70" },
];

function getHabitDays(habit: Habit) {
  // Returns an array of day indices (0=Sun, 6=Sat) for the current week
  switch (habit.frequency) {
    case 'daily':
      return [0,1,2,3,4,5,6];
    case 'twice_a_day':
      return [0,1,2,3,4,5,6]; // Render two tags per day
    case 'twice_a_week':
      return [1,4]; // Example: Mon & Thu
    case 'thrice_a_week':
      return [1,3,5]; // Example: Mon, Wed, Fri
    case 'custom_days':
      return habit.customDays || [];
    default:
      return [];
  }
}

function getStreak(completionLog: { [date: string]: boolean } | undefined, endDate: Date) {
  if (!completionLog) return 0;
  let streak = 0;
  let date = new Date(endDate);
  while (true) {
    const key = date.toISOString().slice(0, 10);
    if (completionLog[key]) {
      streak++;
      date.setDate(date.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// Semantic color system for habits
const getHabitColor = (habitName: string, baseColor: string) => {
  const name = habitName.toLowerCase();
  
  // Health & Nutrition - using warm academic theme colors
  if (name.includes('water') || name.includes('drink') || name.includes('hydrat')) {
    return 'bg-primary/80 hover:bg-primary text-primary-foreground';
  }
  if (name.includes('food') || name.includes('eat') || name.includes('nutrition') || name.includes('meal')) {
    return 'bg-secondary hover:bg-secondary/90 text-secondary-foreground';
  }
  
  // Fitness & Movement
  if (name.includes('exercise') || name.includes('workout') || name.includes('run') || name.includes('walk') || name.includes('gym')) {
    return 'bg-accent hover:bg-accent/90 text-accent-foreground';
  }
  if (name.includes('stretch') || name.includes('yoga') || name.includes('movement')) {
    return 'bg-primary/70 hover:bg-primary/80 text-primary-foreground';
  }
  
  // Mindfulness & Mental Health
  if (name.includes('meditat') || name.includes('mindful') || name.includes('breath') || name.includes('prana')) {
    return 'bg-primary hover:bg-primary/90 text-primary-foreground';
  }
  if (name.includes('journal') || name.includes('reflect') || name.includes('gratitude')) {
    return 'bg-secondary/80 hover:bg-secondary text-secondary-foreground';
  }
  
  // Learning & Growth
  if (name.includes('read') || name.includes('study') || name.includes('learn') || name.includes('course')) {
    return 'bg-accent/80 hover:bg-accent text-accent-foreground';
  }
  if (name.includes('practice') || name.includes('skill') || name.includes('language')) {
    return 'bg-primary/60 hover:bg-primary/70 text-primary-foreground';
  }
  
  // Productivity & Work
  if (name.includes('work') || name.includes('task') || name.includes('project') || name.includes('focus')) {
    return 'bg-secondary/70 hover:bg-secondary/80 text-secondary-foreground';
  }
  
  // Spiritual & Personal
  if (name.includes('pray') || name.includes('spiritual') || name.includes('inner') || name.includes('voyage') || name.includes('elixir')) {
    return 'bg-primary/90 hover:bg-primary text-primary-foreground';
  }
  
  // Social & Relationships
  if (name.includes('social') || name.includes('friend') || name.includes('family') || name.includes('connect')) {
    return 'bg-accent/70 hover:bg-accent/80 text-accent-foreground';
  }
  
  // Creative
  if (name.includes('creat') || name.includes('art') || name.includes('music') || name.includes('write') || name.includes('spark')) {
    return 'bg-secondary/60 hover:bg-secondary/70 text-secondary-foreground';
  }
  
  // Default fallback with better contrast
  return 'bg-muted hover:bg-muted/80 text-muted-foreground';
};

function getShortName(name: string) {
  // Increase character limit and use better truncation
  return name.length > 12 ? name.slice(0, 11) + '…' : name;
}

function getHabitIcon(habitName: string) {
  const name = habitName.toLowerCase();
  
  if (name.includes('water') || name.includes('drink') || name.includes('hydrat')) return '💧';
  if (name.includes('exercise') || name.includes('workout') || name.includes('gym')) return '💪';
  if (name.includes('meditat') || name.includes('mindful') || name.includes('breath') || name.includes('prana')) return '🧘';
  if (name.includes('read') || name.includes('study') || name.includes('learn')) return '📚';
  if (name.includes('run') || name.includes('walk')) return '🏃';
  if (name.includes('sleep') || name.includes('rest')) return '😴';
  if (name.includes('food') || name.includes('eat') || name.includes('nutrition')) return '🥗';
  if (name.includes('journal') || name.includes('write')) return '📝';
  if (name.includes('stretch') || name.includes('yoga')) return '🤸';
  if (name.includes('music') || name.includes('play')) return '🎵';
  if (name.includes('creat') || name.includes('art') || name.includes('spark')) return '🎨';
  if (name.includes('social') || name.includes('friend') || name.includes('connect')) return '👥';
  if (name.includes('inner') || name.includes('voyage') || name.includes('elixir') || name.includes('spiritual')) return '✨';
  
  return '⭐'; // Default icon
}

function HabitTagWithHover({ habit, children }: { habit: Habit, children: React.ReactNode }) {
  const [hovered, setHovered] = React.useState(false);
  return (
    <div className="relative group" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      {children}
      {hovered && (
        <div className="absolute left-1/2 -top-2 -translate-x-1/2 -translate-y-full z-20 px-3 py-1 rounded bg-popover border border-border text-popover-foreground text-xs font-semibold whitespace-nowrap shadow-lg animate-fade-in-scale pointer-events-none"
             style={{ minWidth: 120 }}>
          {habit.name}
        </div>
      )}
    </div>
  );
}

function WeeklyCalendar({ 
  habits, 
  setHabits, 
  wellbeingLog, 
  setWellbeingLog,
  currentUserId,
  awardActivityXP
}: { 
  habits: Habit[]; 
  setHabits: (fn: (prev: Habit[]) => Habit[]) => void; 
  wellbeingLog: WellbeingLog; 
  setWellbeingLog: React.Dispatch<React.SetStateAction<WellbeingLog>>;
  currentUserId?: string;
  awardActivityXP?: (activityType: string, activityId: string) => Promise<void>;
}) {
  const { toast } = useToast();
  const [weekStart, setWeekStart] = React.useState(() => startOfWeek(new Date(), { weekStartsOn: 1 })); // Monday
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const [dragged, setDragged] = React.useState<{ habitId: string; fromDay: number } | null>(null);
  const [dropTarget, setDropTarget] = React.useState<number | null>(null);
  const [selectedDay, setSelectedDay] = React.useState<Date>(days[0]);
  const [input, setInput] = React.useState<{ mood: number | ''; stress: number | ''; sleep: number | '' }>({ mood: '', stress: '', sleep: '' });
  const [showGraph, setShowGraph] = React.useState(false);
  const [view, setView] = React.useState<'week' | 'month'>('week');

  // Load habit completions for the current week from DB
  useEffect(() => {
    const loadWeekLogs = async () => {
      try {
        const startISO = weekStart.toISOString()
        const endISO = addDays(weekStart, 6).toISOString()
        const logs = await getHabitLogsByRange(startISO, endISO)
        // Build per-habit completion map for this week
        const byHabit = new Map<string, Record<string, boolean>>()
        for (const row of logs) {
          const d = (row.date || '').slice(0, 10)
          if (!d) continue
          const m = byHabit.get(row.habit_id) || {}
          m[d] = !!row.completed
          byHabit.set(row.habit_id, m)
        }
        setHabits(prev => prev.map(h => ({
          ...h,
          completionLog: byHabit.get(h.id) || {},
        })))
      } catch (e) {
        // noop
      }
    }
    loadWeekLogs()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart])

  // Update input when selectedDay changes
  useEffect(() => {
    const key = selectedDay.toISOString().slice(0, 10);
    const entry = wellbeingLog[key] || { mood: '', stress: '', sleep: '' };
    setInput({
      mood: typeof entry.mood === 'number' ? entry.mood : '',
      stress: typeof entry.stress === 'number' ? entry.stress : '',
      sleep: typeof entry.sleep === 'number' ? entry.sleep : '',
    });
  }, [selectedDay, wellbeingLog]);

  // Save input for selected day
  const saveInput = async () => {
    const key = format(selectedDay, 'yyyy-MM-dd')
    await saveWellbeingEntry(key, { mood: input.mood, stress: input.stress, sleep: input.sleep })
    setWellbeingLog(log => ({ ...log, [key]: { mood: input.mood === '' ? null : (input.mood as number), stress: input.stress === '' ? null : (input.stress as number), sleep: input.sleep === '' ? null : (input.sleep as number) } }))
  };

  // Load wellbeing from DB when selected day changes
  useEffect(() => {
    const loadWB = async () => {
      const key = format(selectedDay, 'yyyy-MM-dd')
      const row = await getWellbeingByDate(key)
      if (row) {
        setWellbeingLog(log => ({
          ...log,
          [key]: {
            mood: row.mood_rating ?? null,
            stress: row.stress_level ?? null,
            sleep: row.sleep_hours ?? null,
          },
        }))
      }
    }
    loadWB()
  }, [selectedDay, setWellbeingLog])

  // Week navigation handlers
  const prevWeek = () => setWeekStart(prev => addDays(prev, -7));
  const nextWeek = () => setWeekStart(prev => addDays(prev, 7));
  const thisWeek = () => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));

  // Build a map: dayIdx -> array of {habit, count, isCustom, isOnDemand}
  const dayMap = Array(7).fill(0).map(() => []);
  habits.forEach(habit => {
    if (habit.frequency === 'on_demand') {
      days.forEach((date, idx) => {
        const key = date.toISOString().slice(0, 10);
        if (habit.completionLog && habit.completionLog[key]) {
          dayMap[idx].push({ habit, count: 1, isCustom: false, isOnDemand: true });
        }
      });
      return;
    }
    if (habit.frequency === 'custom_days') {
      (habit.customDays || []).forEach(dayIdx => {
        if (dayIdx >= 0 && dayIdx < 7) dayMap[dayIdx].push({ habit, count: 1, isCustom: true, isOnDemand: false });
      });
      return;
    }
    const habitDays = getHabitDays(habit);
    if (habit.frequency === 'twice_a_day') {
      habitDays.forEach(dayIdx => {
        if (dayIdx >= 0 && dayIdx < 7) dayMap[dayIdx].push({ habit, count: 2, isCustom: false, isOnDemand: false });
      });
    } else {
      habitDays.forEach(dayIdx => {
        if (dayIdx >= 0 && dayIdx < 7) dayMap[dayIdx].push({ habit, count: 1, isCustom: false, isOnDemand: false });
      });
    }
  });

  // Mark habit as completed for a specific day (using event sourcing)
  const toggleComplete = async (habitId: string, date: Date) => {
    console.log('🎯 CALENDAR CLICK DETECTED:', {
      habitId,
      date: date.toISOString()
    });

    // First, find the habit and check its current state
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const key = format(date, 'yyyy-MM-dd');
    const wasCompleted = habit.completionLog && habit.completionLog[key];
    
    console.log('📊 HABIT STATE:', {
      habitName: habit.name,
      wasCompleted
    });

    // Update the habit completion state locally (optimistic update)
    setHabits(prev => prev.map(h => {
      if (h.id !== habitId) return h;
      
      const log = { ...(h.completionLog || {}) };
      
      if (wasCompleted) {
        console.log('🔄 UNCOMPLETING HABIT:', h.name);
        delete log[key];
      } else {
        console.log('✅ COMPLETING HABIT:', h.name);
        log[key] = true;
      }
      
      return { ...h, completionLog: log };
    }));

    // Persist to DB using event sourcing
    try {
      let ok = true
      if (wasCompleted) {
        ok = await removeHabitEvent(habitId, key)
      } else {
        ok = await recordHabitEvent(habitId, 'completed', key)
      }
      if (!ok) {
        toast({ title: 'Could not save', description: 'Failed to update habit log.', variant: 'destructive' })
        // Revert optimistic update
        setHabits(prev => prev.map(h => {
          if (h.id !== habitId) return h;
          const log = { ...(h.completionLog || {}) };
          if (wasCompleted) {
            log[key] = true; // Revert back to completed
          } else {
            delete log[key]; // Revert back to not completed
          }
          return { ...h, completionLog: log };
        }));
      }
    } catch (e) {
      toast({ title: 'Could not save', description: 'Failed to update habit log.', variant: 'destructive' })
    }

    // Award skill XP if habit was just completed (not uncompleted)
    if (!wasCompleted) {
      console.log('🚀 AWARDING SKILLS FOR HABIT:', habit.name);
      try {
        const success = await awardSkillsForActivity(habit.name, 'habit_pattern');
        if (success) {
          console.log('✅ SKILL XP AWARDED SUCCESSFULLY for:', habit.name);
          // Show success toast for visual feedback
          toast({ 
            title: "🎉 XP Gained!", 
            description: `Earned skill points for completing ${habit.name}`,
            duration: 3000
          });
        } else {
          console.log('❌ SKILL XP AWARD FAILED for:', habit.name);
        }
      } catch (error) {
        console.error('💥 ERROR AWARDING SKILL XP:', error);
      }
    }
  };

  // Drag handlers
  const onDragStart = (habitId: string, fromDay: number) => {
    setDragged({ habitId, fromDay });
  };
  const onDragEnd = () => {
    setDragged(null);
    setDropTarget(null);
  };
  const onDragEnter = (dayIdx: number) => {
    setDropTarget(dayIdx);
  };
  const onDrop = (toDay: number) => {
    if (!dragged) return;
    setHabits(prev => prev.map(habit => {
      if (habit.id !== dragged.habitId) return habit;
      if (habit.frequency === 'custom_days') {
        // Remove from original, add to new day
        const newDays = (habit.customDays || []).filter(d => d !== dragged.fromDay);
        if (!newDays.includes(toDay)) newDays.push(toDay);
        return { ...habit, customDays: newDays };
      }
      if (habit.frequency === 'on_demand') {
        const log = { ...(habit.completionLog || {}) };
        const key = days[toDay].toISOString().slice(0, 10);
        log[key] = true;
        return { ...habit, completionLog: log };
      }
      return habit;
    }));
    setDragged(null);
    setDropTarget(null);
  };
  // Copy handler for custom_days and on_demand
  const onCopy = (habitId: string, fromDay: number) => {
    setHabits(prev => prev.map(habit => {
      if (habit.id !== habitId) return habit;
      const nextDay = (fromDay + 1) % 7;
      if (habit.frequency === 'custom_days') {
        const newDays = [...(habit.customDays || [])];
        if (!newDays.includes(nextDay)) newDays.push(nextDay);
        return { ...habit, customDays: newDays };
      }
      if (habit.frequency === 'on_demand') {
        const log = { ...(habit.completionLog || {}) };
        const key = days[nextDay].toISOString().slice(0, 10);
        log[key] = true;
        return { ...habit, completionLog: log };
      }
      return habit;
    }));
  };

  // Monthly chart data
  const monthStart = new Date(selectedDay.getFullYear(), selectedDay.getMonth(), 1);
  const monthEnd = new Date(selectedDay.getFullYear(), selectedDay.getMonth() + 1, 0);
  const monthDays = Array.from({ length: monthEnd.getDate() }, (_, i) => new Date(selectedDay.getFullYear(), selectedDay.getMonth(), i + 1));
  const chartData = monthDays.map(date => {
    const key = date.toISOString().slice(0, 10);
    const entry = wellbeingLog[key] || { mood: null, stress: null, sleep: null };
    return {
      day: date.getDate(),
      mood: entry.mood,
      stress: entry.stress,
      sleep: entry.sleep,
    };
  });

  let monthCells: JSX.Element[] = [];
  if (view === 'month') {
    const firstDay = new Date(selectedDay.getFullYear(), selectedDay.getMonth(), 1);
    const lastDay = new Date(selectedDay.getFullYear(), selectedDay.getMonth() + 1, 0);
    const startIdx = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Monday start
    const daysInMonth = lastDay.getDate();
    let dayNum = 1;
    for (let row = 0; row < 6; row++) {
      const rowCells = [];
      for (let col = 0; col < 7; col++) {
        if ((row === 0 && col < startIdx) || dayNum > daysInMonth) {
          rowCells.push(<td key={col} className="bg-muted/20 rounded-2xl p-4 min-w-[60px] h-24"></td>);
        } else {
          const date = new Date(selectedDay.getFullYear(), selectedDay.getMonth(), dayNum);
          const key = date.toISOString().slice(0, 10);
          const entry = wellbeingLog[key] || { mood: null, stress: null, sleep: null };
          rowCells.push(
            <td key={col} className={`bg-muted/20 rounded-2xl p-4 min-w-[120px] h-32 align-top ${format(selectedDay, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd') ? 'ring-2 ring-primary' : ''}`}
              onClick={() => setSelectedDay(date)}
              style={{ cursor: 'pointer' }}
            >
              <div className="font-bold text-base mb-1">{dayNum}</div>
              <div className="text-xs text-sky-500">Mood: {entry.mood ?? '-'}</div>
              <div className="text-xs text-pink-400">Stress: {entry.stress ?? '-'}</div>
              <div className="text-xs text-primary">Sleep: {entry.sleep ?? '-'}</div>
            </td>
          );
          dayNum++;
        }
      }
      monthCells.push(<tr key={row}>{rowCells}</tr>);
    }
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl shadow-2xl p-8 border border-border">
      {/* Enhanced Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
        {/* Navigation */}
        <div className="flex gap-2">
          <button 
            className="px-6 py-3 rounded-xl bg-white border-2 border-border text-foreground font-semibold text-base hover:border-primary hover:text-primary hover:shadow-md transition-all duration-200 transform hover:scale-105" 
            onClick={prevWeek}
          >
            ← Previous
          </button>
          <button 
            className="px-6 py-3 rounded-xl bg-primary text-white font-semibold text-base hover:bg-primary/90 hover:shadow-md transition-all duration-200 transform hover:scale-105" 
            onClick={thisWeek}
          >
            This Week
          </button>
          <button 
            className="px-6 py-3 rounded-xl bg-white border-2 border-border text-foreground font-semibold text-base hover:border-primary hover:text-primary hover:shadow-md transition-all duration-200 transform hover:scale-105" 
            onClick={nextWeek}
          >
            Next →
          </button>
        </div>
        
        {/* Week Range */}
        <div className="text-center">
          <div className="font-bold text-foreground text-xl mb-1">
            {format(days[0], 'MMM d, yyyy')} - {format(days[6], 'MMM d, yyyy')}
          </div>
          <div className="text-sm text-muted-foreground">
            Weekly Habit Tracker
          </div>
        </div>
      </div>
      <div className="flex justify-end mb-4">
        <button
          className="px-4 py-2 rounded bg-primary text-white font-bold text-base hover:bg-primary/90 transition-colors"
          onClick={() => setView(v => v === 'week' ? 'month' : 'week')}
        >
          {view === 'week' ? 'Show Monthly' : 'Show Weekly'}
        </button>
      </div>
      {/* Wrap both the week and month table in a div with a fixed or max width and overflow-x-auto */}
      {view === 'week' ? (
        <div className="w-full max-w-7xl mx-auto overflow-x-auto mb-8 scrollbar-thin scrollbar-track-gray-100 scrollbar-thumb-gray-300">
          <table className="min-w-full border-separate border-spacing-x-3 border-spacing-y-6 w-full">
            <thead>
              <tr>
                {days.map((date, i) => {
                  const dayHabits = dayMap[i];
                  const completedCount = dayHabits.filter(item => {
                    const key = date.toISOString().slice(0, 10);
                    return item.habit.completionLog && item.habit.completionLog[key];
                  }).length;
                  const totalCount = dayHabits.length;
                  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
                  
                  return (
                    <th key={i} className="text-center pb-4 px-2 min-w-[180px] lg:min-w-[200px]">
                      {/* Day Header */}
                      <button 
                        onClick={() => setSelectedDay(date)} 
                        className={`w-full px-3 py-2 rounded-xl font-bold text-lg transition-all duration-200 ${format(selectedDay, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd') ? 'bg-primary text-white shadow-lg transform scale-105' : 'text-foreground hover:bg-primary/10'}`}
                      >
                        <div>{format(date, 'EEE')}</div>
                        <div className="text-sm font-normal text-muted-foreground">
                          {format(date, 'MMM d')}
                        </div>
                      </button>
                      
                      {/* Day Summary */}
                      {totalCount > 0 && (
                        <div className="mt-3 bg-muted/20 rounded-lg p-3 border">
                          {/* Progress Bar */}
                          <div className="mb-2">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-xs font-medium text-muted-foreground">Progress</span>
                              <span className="text-xs font-bold text-foreground">{completionRate}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-300 ${
                                  completionRate >= 100 ? 'bg-secondary' : 
                                  completionRate >= 75 ? 'bg-primary' : 
                                  completionRate >= 50 ? 'bg-accent' : 
                                  completionRate >= 25 ? 'bg-accent' : 'bg-primary'
                                }`}
                                style={{ width: `${completionRate}%` }}
                              ></div>
                            </div>
                          </div>
                          
                          {/* Stats */}
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-muted-foreground">
                              {completedCount}/{totalCount} habits
                            </span>
                            {completionRate === 100 && (
                              <span className="text-green-600 font-bold">🎉 Perfect!</span>
                            )}
                          </div>
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              <tr>
                {dayMap.map((habitList, dayIdx) => (
                  <td
                    key={dayIdx}
                    className={`align-top min-w-[180px] lg:min-w-[200px] min-h-[400px] lg:min-h-[450px] bg-white rounded-2xl p-4 lg:p-5 border-2 shadow-sm transition-all duration-200 ${dropTarget === dayIdx ? 'border-primary bg-primary/5 shadow-lg ring-2 ring-primary/20 transform scale-105' : 'border-border hover:border-border hover:shadow-md'}`}
                    onDragEnter={() => dragged && onDragEnter(dayIdx)}
                    onDragOver={e => dragged && e.preventDefault()}
                    onDrop={() => dragged && onDrop(dayIdx)}
                  >
                    <div className="flex flex-col gap-1">
                      {habitList.length === 0 && (
                        <div className="text-center py-12">
                          <div className="text-4xl text-muted-foreground mb-2">📅</div>
                          <div className="text-sm text-gray-400 font-medium">No habits today</div>
                          <div className="text-xs text-muted-foreground/60 mt-1">Drag habits here or add new ones</div>
                        </div>
                      )}
                      {habitList.map(({ habit, count, isCustom, isOnDemand }, i) => (
                        <div key={i}>
                          {[...Array(count)].map((_, j) => {
                            const key = format(days[dayIdx], 'yyyy-MM-dd');
                            const completed = habit.completionLog && habit.completionLog[key];
                            const streak = getStreak(habit.completionLog, days[dayIdx]);
                            const isDraggable = (isCustom || isOnDemand);
                            return (
                              <div key={j} className="relative mb-3 animate-slide-in-up" style={{ animationDelay: `${j * 50}ms` }}>
                                <HabitTagWithHover habit={habit}>
                                  <div
                                    className={`relative px-4 py-3 lg:py-4 rounded-xl text-sm lg:text-base font-medium flex items-center gap-3 cursor-pointer transition-all duration-200 transform min-h-[48px] lg:min-h-[52px] ${getHabitColor(habit.name, habit.color)} ${completed ? 'opacity-75 scale-95' : 'hover:scale-105 hover:shadow-md active:scale-95 touch-manipulation'} ${dropTarget === dayIdx && dragged?.habitId !== habit.id ? 'ring-2 ring-blue-300 ring-opacity-50' : ''}`}
                                    title={habit.name}
                                    draggable={isDraggable}
                                    onDragStart={isDraggable ? (e => { e.dataTransfer?.setData('text/plain', ''); onDragStart(habit.id, dayIdx); }) : undefined}
                                    onTouchStart={isDraggable ? (() => onDragStart(habit.id, dayIdx)) : undefined}
                                    onDragEnd={isDraggable ? onDragEnd : undefined}
                                    onTouchEnd={isDraggable ? onDragEnd : undefined}
                                    onClick={() => toggleComplete(habit.id, days[dayIdx])}
                                  >
                                    {/* Completion Animation Overlay */}
                                    {completed && (
                                      <div className="absolute inset-0 bg-green-500/20 rounded-xl animate-pulse"></div>
                                    )}
                                    
                                    {/* Icon */}
                                    <span className="text-lg flex-shrink-0">{getHabitIcon(habit.name)}</span>
                                    
                                    {/* Habit Name */}
                                    <span className={`flex-1 font-medium ${completed ? 'line-through' : ''}`}>
                                      {getShortName(habit.name)}
                                    </span>
                                    
                                    {/* Status Indicators */}
                                    <div className="flex items-center gap-1 flex-shrink-0">
                                      {completed && (
                                        <div className="flex items-center justify-center w-6 h-6 bg-secondary rounded-full animate-bounce">
                                          <span className="text-white text-xs font-bold">✓</span>
                                        </div>
                                      )}
                                      {streak > 1 && (
                                        <div className="flex items-center gap-1 bg-accent px-2 py-1 rounded-full">
                                          <span className="text-xs">🔥</span>
                                          <span className="text-xs font-bold text-white">{streak}</span>
                                        </div>
                                      )}
                                      {count > 1 && !completed && (
                                        <div className="flex items-center justify-center w-6 h-6 bg-blue-400 rounded-full">
                                          <span className="text-white text-xs font-bold">{count}</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  {(isCustom || isOnDemand) && (
                                    <button
                                      className="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full shadow-md hover:bg-white hover:shadow-lg transition-all duration-200 transform hover:scale-110"
                                      onClick={e => { e.stopPropagation(); onCopy(habit.id, dayIdx); }}
                                      title="Copy to next day"
                                    >
                                      <CopyIcon className="w-3.5 h-3.5 text-muted-foreground" />
                                    </button>
                                  )}
                                  {completed && (
                                    <button
                                      className="absolute top-2 left-2 p-1.5 bg-white/90 rounded-full shadow-md hover:bg-white hover:shadow-lg transition-all duration-200 transform hover:scale-110"
                                      onClick={async e => {
                                        e.stopPropagation();
                                        const d = format(days[dayIdx], 'yyyy-MM-dd')
                                        const ok = await removeHabitEvent(habit.id, d)
                                        if (ok) {
                                          setHabits(prev => prev.map(h => {
                                            if (h.id !== habit.id) return h
                                            const log = { ...(h.completionLog || {}) }
                                            delete log[d]
                                            return { ...h, completionLog: log }
                                          }))
                                          toast({ title: 'Erased', description: 'Removed completion for this date.' })
                                        } else {
                                          toast({ title: 'Could not erase', description: 'Failed to remove log.', variant: 'destructive' })
                                        }
                                      }}
                                      title="Erase log"
                                    >
                                      ×
                                    </button>
                                  )}
                                </HabitTagWithHover>
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto mb-8">
          <table className="w-[75vw] border-separate border-spacing-y-2">
            <thead>
              <tr>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => <th key={d} className="text-base font-bold text-foreground pb-2 text-center">{d}</th>)}</tr>
            </thead>
            <tbody>{monthCells}</tbody>
          </table>
        </div>
      )}
      {/* Wellbeing input for selected day */}
      <div className="flex flex-col md:flex-row gap-4 items-center mb-6">
        <div className="flex gap-4 items-center">
          <label className="text-base font-bold">Date
            <input
              type="date"
              value={selectedDay.toISOString().slice(0, 10)}
              min={monthStart.toISOString().slice(0, 10)}
              max={monthEnd.toISOString().slice(0, 10)}
              onChange={e => setSelectedDay(new Date(e.target.value))}
              className="block w-36 rounded border px-2 py-1 text-lg"
            />
          </label>
          <label className="text-base text-sky-500 font-bold">Mood
            <input type="number" min={0} max={10} value={input.mood} onChange={e => setInput(i => ({ ...i, mood: Math.max(0, Math.min(10, Number(e.target.value))) }))} className="block w-16 rounded border border-border bg-background text-foreground px-2 py-1 text-lg focus:outline-none focus:ring-2 focus:ring-primary" />
          </label>
          <label className="text-base text-pink-400 font-bold">Stress
            <input type="number" min={0} max={10} value={input.stress} onChange={e => setInput(i => ({ ...i, stress: Math.max(0, Math.min(10, Number(e.target.value))) }))} className="block w-16 rounded border border-border bg-background text-foreground px-2 py-1 text-lg focus:outline-none focus:ring-2 focus:ring-primary" />
          </label>
          <label className="text-base text-primary font-bold">Sleep
            <input type="number" min={0} max={10} value={input.sleep} onChange={e => setInput(i => ({ ...i, sleep: Math.max(0, Math.min(10, Number(e.target.value))) }))} className="block w-16 rounded border border-border bg-background text-foreground px-2 py-1 text-lg focus:outline-none focus:ring-2 focus:ring-primary" />
          </label>
        </div>
        <button className="px-6 py-2 rounded bg-primary text-white font-bold text-lg hover:bg-primary/90 transition-colors" onClick={saveInput}>Save</button>
        <button className="px-6 py-2 rounded bg-blue-500 text-white font-bold text-lg hover:bg-blue-600 transition-colors" onClick={() => setShowGraph(g => !g)}>{showGraph ? 'Hide Graph' : 'Show Graph'}</button>
      </div>
      {/* Monthly graph */}
      {showGraph && (
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis domain={[0, 10]} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="mood" stroke="#38bdf8" strokeWidth={3} dot={{ r: 4 }} name="Mood" />
            <Line type="monotone" dataKey="stress" stroke="#f472b6" strokeWidth={3} dot={{ r: 4 }} name="Stress" />
            <Line type="monotone" dataKey="sleep" stroke="#818cf8" strokeWidth={3} dot={{ r: 4 }} name="Sleep (hrs)" />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

type WellbeingLog = { [date: string]: { mood: number; stress: number; sleep: number } };

const Practice = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    level: 1,
    xp: 0,
    xpToNext: 100,
    totalHabits: 0,
    completedToday: 0,
    longestStreak: 0,
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [achievements, setAchievements] = useState<string[]>([]);
  const { toast } = useToast();
  const { addXP } = useUserProgress();
  const { awardSkillsForActivity } = useSimpleSkillAward();
  
  // Get current user
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  
  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id || null);
    };
    getCurrentUser();
  }, []);
  
  // Award activity XP function
  const awardActivityXP = async (activityType: string, activityId: string) => {
    try {
      await awardSkillsForActivity(activityId, activityType);
    } catch (error) {
      console.error('Error awarding activity XP:', error);
    }
  };
  
  // Debug logging (commented out to avoid React warnings)
  // useEffect(() => {
  //   console.log('🔍 Skills Hook Debug:', {
  //     currentUserId,
  //     hasAwardFunction: !!awardActivityXP,
  //     skillsLoading
  //   });
  // }, [currentUserId, awardActivityXP, skillsLoading]);
  const [wellbeingLog, setWellbeingLog] = useState<WellbeingLog>(() => {
    const saved = localStorage.getItem('wellbeingLog');
    return saved ? JSON.parse(saved) : {};
  });
  const [filter, setFilter] = useState({ search: '', frequency: 'all', color: 'all' });
  const filteredHabits = habits.filter(habit => {
    const matchesName = habit.name.toLowerCase().includes(filter.search.toLowerCase());
    const matchesFreq = filter.frequency === 'all' || habit.frequency === filter.frequency;
    const matchesColor = filter.color === 'all' || habit.color === filter.color;
    return matchesName && matchesFreq && matchesColor;
  });

  // Get current user ID for skills
  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
      }
    };
    getCurrentUser();
  }, []);

  // Load habits from database and dashboard cache
  useEffect(() => {
    const load = async () => {
      // First try to get cached data for instant load
      const cache = await getUserDashboardCache()
      
      // Load habits from DB
      const rows: any[] = await dbListHabits()
      const mapped: Habit[] = (rows || []).map((r: any) => {
        const cachedHabit = cache?.data?.habits?.[r.id]
        return {
          id: r.id,
          name: r.name,
          description: r.description || '',
          icon: r.icon || '⭐',
          color: r.color || '#3B82F6',
          streak: cachedHabit?.current_streak || 0,
          completedToday: false, // Will be set by calendar load
          totalCompleted: cachedHabit?.total_completed || 0,
          createdAt: r.created_at ? new Date(r.created_at) : new Date(),
          frequency: (r.frequency || 'daily') as HabitFrequency,
          customDays: r.custom_days || [],
          completionLog: {},
        }
      })
      setHabits(mapped)
      
      // Update stats from cache if available
      if (cache?.data?.totals) {
        setUserStats(prev => ({
          ...prev,
          totalHabits: cache.data.totals.active_habits_count || mapped.length,
          completedToday: cache.data.totals.week_habits_completed || 0,
        }))
      } else {
        setUserStats(prev => ({ ...prev, totalHabits: mapped.length }))
      }
    }
    load()
  }, [])

  const addHabit = async (habitData: { name: string; description: string; icon: string; color: string; frequency: HabitFrequency; customDays?: number[] }) => {
    const created = await dbCreateHabit({
      name: habitData.name,
      description: habitData.description,
      icon: habitData.icon,
      color: habitData.color,
      frequency: habitData.frequency,
      customDays: habitData.customDays || [],
      target_count: 1,
    })
    if (created) {
      // reload
      const rows: any[] = await dbListHabits()
      const mapped: Habit[] = (rows || []).map((r: any) => ({
        id: r.id,
        name: r.name,
        description: r.description || '',
        icon: r.icon || '⭐',
        color: r.color || '#3B82F6',
        streak: r.streak_count || 0,
        completedToday: false,
        totalCompleted: r.total_completed || 0,
        createdAt: r.created_at ? new Date(r.created_at) : new Date(),
        frequency: (r.frequency || 'daily') as HabitFrequency,
        customDays: r.custom_days || [],
        completionLog: {},
      }))
      setHabits(mapped)
      setUserStats(prev => ({ ...prev, totalHabits: mapped.length }))
      setShowAddModal(false)
      toast({ title: 'New habit added! 🎉', description: `Start building your ${habitData.name} streak today!` })
    }
  };

  const toggleHabit = async (habitId: string) => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const wasCompleted = habit.completedToday;
    const newCompleted = !wasCompleted;
    const todayKey = new Date().toISOString().slice(0, 10);

    // Optimistic update
    setHabits(prev => prev.map(h => {
      if (h.id === habitId) {
        const newStreak = newCompleted ? h.streak + 1 : Math.max(0, h.streak - 1);
        const newTotalCompleted = newCompleted ? h.totalCompleted + 1 : h.totalCompleted - 1;
        
        return {
          ...h,
          completedToday: newCompleted,
          streak: newStreak,
          totalCompleted: newTotalCompleted,
        };
      }
      return h;
    }));

    // Update user stats optimistically
    setUserStats(prevStats => {
      const xpChange = newCompleted ? 10 : -10;
      const newXP = Math.max(0, prevStats.xp + xpChange);
      const newLevel = Math.floor(newXP / 100) + 1;
      const completedChange = newCompleted ? 1 : -1;
      
      return {
        ...prevStats,
        xp: newXP,
        level: newLevel,
        xpToNext: 100 - (newXP % 100),
        completedToday: Math.max(0, prevStats.completedToday + completedChange),
      };
    });

    // Persist to DB using event sourcing
    try {
      let ok = true;
      if (newCompleted) {
        ok = await recordHabitEvent(habitId, 'completed', todayKey);
        if (ok) {
          // Also update main XP system
          await addXP(10, 'habit-completion');
        }
      } else {
        ok = await removeHabitEvent(habitId, todayKey);
      }

      if (!ok) {
        // Revert optimistic updates
        setHabits(prev => prev.map(h => {
          if (h.id === habitId) {
            return { ...h, completedToday: wasCompleted };
          }
          return h;
        }));
        toast({ title: 'Failed to update', description: 'Could not save habit completion.', variant: 'destructive' });
      } else {
        // Show achievement notifications
        if (newCompleted) {
          const newStreak = habit.streak + 1;
          if (newStreak === 7) {
            toast({
              title: "Week Warrior! 🔥",
              description: `7-day streak on ${habit.name}!`,
            });
          } else if (newStreak === 30) {
            toast({
              title: "Monthly Master! 🏆",
              description: `30-day streak on ${habit.name}!`,
            });
          }
        }
      }
    } catch (error) {
      console.error('Failed to toggle habit:', error);
      toast({ title: 'Error', description: 'Could not save habit completion.', variant: 'destructive' });
    }
  };

  const deleteHabit = async (habitId: string) => {
    const ok = await dbDeleteHabit(habitId)
    if (ok) {
      // Reload from DB to avoid drift
      const rows: any[] = await dbListHabits()
      const mapped: Habit[] = (rows || []).map((r: any) => ({
        id: r.id,
        name: r.name,
        description: r.description || '',
        icon: r.icon || '⭐',
        color: r.color || '#3B82F6',
        streak: r.streak_count || 0,
        completedToday: false,
        totalCompleted: r.total_completed || 0,
        createdAt: r.created_at ? new Date(r.created_at) : new Date(),
        frequency: (r.frequency || 'daily') as HabitFrequency,
        customDays: r.custom_days || [],
        completionLog: {},
      }))
      setHabits(mapped)
      setUserStats(prev => ({ ...prev, totalHabits: mapped.length }))
    } else {
      toast({ title: 'Delete failed', description: 'Could not delete or archive this habit.', variant: 'destructive' })
    }
  };

  // Convert habits to CalendarEvent format for the new calendar
  const calendarEvents: CalendarEvent[] = React.useMemo(() => {
    const habitEvents: CalendarEvent[] = [];
    
    // Convert habits to daily events
    habits.forEach(habit => {
      // Create a daily event for each habit
      const today = new Date();
      const habitEvent: CalendarEvent = {
        id: `habit-${habit.id}`,
        title: habit.name,
        description: habit.description,
        start: setHours(setMinutes(today, 0), 9), // 9:00 AM
        end: setHours(setMinutes(today, 0), 9), // Same time for all-day
        allDay: true,
        color: "emerald",
        location: "Daily Habit"
      };
      habitEvents.push(habitEvent);
    });

    return habitEvents;
  }, [habits]);

  const handleEventAdd = (event: CalendarEvent) => {
    // Handle adding new events (could be habits or regular events)
    console.log('Adding event:', event);
  };

  const handleEventUpdate = (updatedEvent: CalendarEvent) => {
    // Handle updating events
    console.log('Updating event:', updatedEvent);
  };

  const handleEventDelete = (eventId: string) => {
    // Handle deleting events
    console.log('Deleting event:', eventId);
  };

  return (
    <div className="min-h-screen relative z-10">
      <div className="container mx-auto px-6 py-8 space-y-8">
        {/* Enhanced Header */}
        <CardEnhanced variant="glass" size="sm" elevation="low" className="mb-8">
          <CardHeaderEnhanced
            icon={<Target className="w-7 h-7 text-fern" />}
            title="Practice & Growth"
            subtitle="Build lasting habits and track your personal development journey"
            action={
              <div className="flex items-center gap-3">
                <IconButton
                  variant="primary"
                  icon={<Plus className="w-4 h-4" />}
                  onClick={() => setShowAddModal(true)}
                  label="Add New Habit"
                />
                <IconButton
                  variant="default"
                  icon={<BarChart3 className="w-4 h-4" />}
                  label="View Analytics"
                />
              </div>
            }
          />
        </CardEnhanced>

        <Tabs defaultValue="calendar" className="w-full">
          <div className="mb-8">
            <TabsList className="grid w-full grid-cols-3 bg-glass-bg/50 backdrop-blur-sm border border-glass-border p-1 rounded-2xl">
              <TabsTrigger 
                value="calendar" 
                className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
              >
                <CalendarIcon className="w-4 h-4 mr-2" />
                Calendar
              </TabsTrigger>
              <TabsTrigger 
                value="habits"
                className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
              >
                <Target className="w-4 h-4 mr-2" />
                Habits
              </TabsTrigger>
              <TabsTrigger 
                value="toolbox"
                className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Toolbox
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="calendar" className="space-y-6">
            <CardEnhanced variant="glass" size="lg" elevation="medium" className="overflow-hidden">
              <CardHeaderEnhanced
                icon={<CalendarIcon className="w-6 h-6 text-fern" />}
                title="Practice Calendar"
                subtitle="Track your daily habits and build consistent routines"
              />
              <CardContentEnhanced className="p-0">
                <div className="h-[600px]">
                  <EventCalendar
                    events={calendarEvents}
                    onEventAdd={handleEventAdd}
                    onEventUpdate={handleEventUpdate}
                    onEventDelete={handleEventDelete}
                  />
                </div>
              </CardContentEnhanced>
            </CardEnhanced>
          </TabsContent>

          <TabsContent value="habits" className="space-y-8">
            {/* Enhanced Stats Overview */}
            <CardEnhanced variant="accent" size="lg" elevation="medium" className="bg-gradient-to-br from-natural/10 to-apricot/10">
              <CardHeaderEnhanced
                icon={<Trophy className="w-6 h-6 text-apricot" />}
                title="Your Progress Overview"
                subtitle="Track your consistency and growth across all habits"
              />
              <CardContentEnhanced>
                <StatsOverview stats={userStats} />
              </CardContentEnhanced>
            </CardEnhanced>
            {filteredHabits.length === 0 ? (
              <div className="text-center py-16">
                <Trophy className="h-16 w-16 text-muted-foreground/60 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-muted-foreground mb-2">No habits yet!</h3>
                <p className="text-gray-400 mb-6">Start your journey by adding your first habit</p>
                <Button
                  onClick={() => setShowAddModal(true)}
                  variant="outline"
                  className="border-border text-accent hover:bg-accent/10"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Get Started
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredHabits.map((habit) => (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    onToggle={toggleHabit}
                    onDelete={deleteHabit}
                  />
                ))}
              </div>
            )}
            <AddHabitModal
              open={showAddModal}
              onClose={() => setShowAddModal(false)}
              onAdd={addHabit}
              suggestedHabits={SUGGESTED_HABITS}
            />
          </TabsContent>

          <TabsContent value="toolbox" className="space-y-6">
            <CardEnhanced variant="default" size="lg" elevation="medium">
              <CardHeaderEnhanced
                icon={<Sparkles className="w-6 h-6 text-accent" />}
                title="Productivity Toolbox"
                subtitle="Discover tools and techniques to enhance your practice"
              />
              <CardContentEnhanced className="p-0">
                <div className="p-6">
                  <Toolbox />
                </div>
              </CardContentEnhanced>
            </CardEnhanced>
          </TabsContent>
        </Tabs>

        {/* Floating Action Button for Quick Add */}
        <FAB
          icon={<Plus className="w-5 h-5" />}
          onClick={() => setShowAddModal(true)}
          position="bottom-right"
          label="Add Habit"
        />
      </div>
    </div>
  );
};

export default Practice;
