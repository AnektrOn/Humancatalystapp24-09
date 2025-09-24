import React, { useMemo, useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Check, X } from 'lucide-react';
import { 
  listHabits as dbListHabits, 
  recordHabitEvent, 
  removeHabitEvent, 
  getHabitLogsByRange 
} from '@/utils/simpleDatabase';
import { useToast } from '@/hooks/use-toast';

interface LearningCalendarProps {
  userData: any;
  events?: Array<{ date: string; title: string; time?: string; people?: string[]; type?: string }>;
}

export default function LearningCalendar({ userData, events = [] }: LearningCalendarProps) {
  const now = new Date();
  const [dayOffset, setDayOffset] = useState(0);
  const [habits, setHabits] = useState<any[]>([]);
  const [habitCompletions, setHabitCompletions] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  const currentDate = useMemo(() => {
    const date = new Date(now);
    date.setDate(date.getDate() + dayOffset);
    return date;
  }, [now, dayOffset]);

  const dateKey = currentDate.toISOString().slice(0, 10);
  const dayLabel = currentDate.toLocaleDateString('default', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric',
    year: 'numeric'
  });

  const shortDayLabel = currentDate.toLocaleDateString('default', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric'
  });

  const todaysEvents = useMemo(() => {
    return events.filter(ev => ev?.date === dateKey);
  }, [events, dateKey]);

  // Load habits and completions
  useEffect(() => {
    const loadHabitsAndCompletions = async () => {
      setLoading(true);
      try {
        // Load habits
        const habitsData = await dbListHabits();
        setHabits(habitsData || []);

        // Load completions for the current date
        const startDate = dateKey;
        const endDate = dateKey;
        const logs = await getHabitLogsByRange(startDate, endDate);
        
        const completionsMap: Record<string, boolean> = {};
        logs.forEach(log => {
          if (log.date === dateKey && log.completed) {
            completionsMap[log.habit_id] = true;
          }
        });
        setHabitCompletions(completionsMap);
      } catch (error) {
        console.error('Failed to load habits:', error);
      } finally {
        setLoading(false);
      }
    };

    loadHabitsAndCompletions();
  }, [dateKey]);

  // Toggle habit completion
  const toggleHabitCompletion = async (habitId: string, habitName: string) => {
    const isCurrentlyCompleted = habitCompletions[habitId] || false;
    const newCompletionState = !isCurrentlyCompleted;

    // Optimistic update
    setHabitCompletions(prev => ({
      ...prev,
      [habitId]: newCompletionState
    }));

    try {
      let success = false;
      if (newCompletionState) {
        success = await recordHabitEvent(habitId, 'completed', dateKey);
      } else {
        success = await removeHabitEvent(habitId, dateKey);
      }

      if (!success) {
        // Revert optimistic update
        setHabitCompletions(prev => ({
          ...prev,
          [habitId]: isCurrentlyCompleted
        }));
        toast({
          title: 'Error',
          description: 'Failed to update habit completion.',
          variant: 'destructive'
        });
      } else {
        toast({
          title: newCompletionState ? '✅ Completed!' : '↩️ Uncompleted',
          description: `${habitName} ${newCompletionState ? 'completed' : 'unmarked'} for ${shortDayLabel}`,
          duration: 2000
        });
      }
    } catch (error) {
      // Revert optimistic update
      setHabitCompletions(prev => ({
        ...prev,
        [habitId]: isCurrentlyCompleted
      }));
      toast({
        title: 'Error',
        description: 'Failed to update habit completion.',
        variant: 'destructive'
      });
    }
  };

  const isToday = dayOffset === 0;

  const goToPreviousDay = () => setDayOffset(prev => prev - 1);
  const goToNextDay = () => setDayOffset(prev => prev + 1);
  const goToToday = () => setDayOffset(0);

  return (
    <div className="h-full flex flex-col">
      {/* Header with navigation */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Calendar className="w-6 h-6 text-indigo-600" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Daily Calendar</h3>
            <p className="text-sm text-gray-600">{dayLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors"
            onClick={goToPreviousDay}
            title="Previous day"
          >
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          {!isToday && (
            <button 
              className="px-3 py-1 text-sm rounded-full border border-gray-200 hover:bg-gray-50 transition-colors text-gray-600"
              onClick={goToToday}
            >
              Today
            </button>
          )}
          <button 
            className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors"
            onClick={goToNextDay}
            title="Next day"
          >
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Single day display */}
      <div className="flex-1 bg-white/70 rounded-2xl border border-[#efe8d6] p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="text-center">
            <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl font-bold ${
              isToday 
                ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-white ring-4 ring-amber-200' 
                : 'bg-gray-100 text-gray-700'
            }`}>
              {currentDate.getDate()}
            </div>
            <div className="mt-2 text-sm font-medium text-gray-600">
              {shortDayLabel}
            </div>
          </div>
          
          <div className="flex-1 ml-6">
            <div className="text-sm font-medium text-gray-900 mb-2">
              {habits.length === 0 && todaysEvents.length === 0 ? 'No habits or events' : 
               `${habits.length} habit${habits.length === 1 ? '' : 's'} • ${todaysEvents.length} event${todaysEvents.length === 1 ? '' : 's'}`}
            </div>
            <div className="flex items-center gap-2">
              {isToday && (
                <div className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                  Today
                </div>
              )}
              {habits.length > 0 && (
                <div className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                  {Object.values(habitCompletions).filter(Boolean).length}/{habits.length} completed
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Habits and Events List */}
        <div className="space-y-4 max-h-80 overflow-y-auto">
          {loading ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-sm">Loading habits...</div>
            </div>
          ) : (
            <>
              {/* Habits Section */}
              {habits.length > 0 && (
                <div>
                  <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
                    Daily Habits ({habits.length})
                  </div>
                  <div className="space-y-2">
                    {habits.map((habit) => {
                      const isCompleted = habitCompletions[habit.id] || false;
                      return (
                        <div 
                          key={habit.id} 
                          className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer hover:shadow-sm ${
                            isCompleted 
                              ? 'bg-green-50 border-green-200' 
                              : 'bg-white/80 border-[#efe8d6] hover:bg-white'
                          }`}
                          onClick={() => toggleHabitCompletion(habit.id, habit.name)}
                        >
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                            isCompleted 
                              ? 'bg-green-500 border-green-500 text-white' 
                              : 'border-gray-300 hover:border-green-400'
                          }`}>
                            {isCompleted && <Check className="w-4 h-4" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={`text-sm font-medium truncate ${
                              isCompleted ? 'text-green-900 line-through' : 'text-gray-900'
                            }`}>
                              {habit.icon || '⭐'} {habit.name}
                            </div>
                            {habit.description && (
                              <div className="text-xs text-gray-500 mt-1 truncate">
                                {habit.description}
                              </div>
                            )}
                          </div>
                          {isCompleted && (
                            <button 
                              className="p-1 rounded-full hover:bg-red-100 text-red-500 opacity-70 hover:opacity-100"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleHabitCompletion(habit.id, habit.name);
                              }}
                              title="Mark as incomplete"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Events Section */}
              {todaysEvents.length > 0 && (
                <div>
                  <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
                    Scheduled Events ({todaysEvents.length})
                  </div>
                  <div className="space-y-2">
                    {todaysEvents.map((event, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-white/80 rounded-lg border border-[#efe8d6]">
                        <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-gray-900 truncate">
                            {event.title}
                          </div>
                          {event.time && (
                            <div className="text-xs text-gray-500 mt-1">
                              {event.time}
                            </div>
                          )}
                          {event.type && (
                            <div className="inline-block text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full mt-2">
                              {event.type}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Empty State */}
              {habits.length === 0 && todaysEvents.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <div className="text-sm">No habits or events</div>
                  <div className="text-xs text-gray-400 mt-1">
                    {isToday ? 'Add some habits to get started!' : 'Nothing scheduled for this day'}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Quick actions */}
        {isToday && (
          <div className="mt-4 pt-4 border-t border-[#efe8d6]">
            <div className="text-xs text-gray-500 text-center">
              🎯 Complete your habits • 📚 Continue learning • ⏰ Track your time
            </div>
          </div>
        )}
      </div>
    </div>
  );
}