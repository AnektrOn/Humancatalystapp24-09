import React from 'react';
import { CheckCircle, Circle, Flame } from 'lucide-react';
import { completeHabit } from '../../utils/simpleDatabase';

interface HabitTrackerProps {
  userData: any;
  onHabitComplete: () => void;
}

export default function HabitTracker({ userData, onHabitComplete }: HabitTrackerProps) {
  const currentStreak = userData?.progress?.daily_streak || 0;
  const longestStreak = userData?.progress?.longest_streak || 0;

  // Mock habits (you can replace with real habit data from your database)
  const habits = [
    { id: 1, name: 'Read for 30 minutes', completed: false, streak: 3 },
    { id: 2, name: 'Exercise', completed: true, streak: 7 },
    { id: 3, name: 'Meditate', completed: false, streak: 5 },
    { id: 4, name: 'Journal', completed: true, streak: 2 }
  ];

  const handleHabitComplete = async (habitId: number, habitName: string) => {
    try {
      const success = await completeHabit(habitId.toString(), habitName);
      if (success) {
        onHabitComplete(); // Refresh dashboard data
      }
    } catch (error) {
      console.error('Failed to complete habit:', error);
    }
  };

  const completedToday = habits.filter(h => h.completed).length;
  const totalHabits = habits.length;
  const completionPercentage = Math.round((completedToday / totalHabits) * 100);

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
          <Flame className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800">Habit Tracker</h3>
          <p className="text-sm text-gray-600">Daily Progress</p>
        </div>
      </div>

      {/* Streak Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-800">{currentStreak}</div>
          <div className="text-xs text-gray-600">Current Streak</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-800">{longestStreak}</div>
          <div className="text-xs text-gray-600">Best Streak</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Today's Progress</span>
          <span className="text-sm text-gray-600">{completedToday}/{totalHabits}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Habit List */}
      <div className="space-y-2">
        {habits.map((habit) => (
          <div 
            key={habit.id} 
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/50 transition-colors"
          >
            <button
              onClick={() => !habit.completed && handleHabitComplete(habit.id, habit.name)}
              className="flex-shrink-0"
              disabled={habit.completed}
            >
              {habit.completed ? (
                <CheckCircle className="w-5 h-5 text-green-500" />
              ) : (
                <Circle className="w-5 h-5 text-gray-300 hover:text-green-400 transition-colors" />
              )}
            </button>
            <div className="flex-1">
              <div className={`text-sm font-medium ${habit.completed ? 'text-gray-500 line-through' : 'text-gray-800'}`}>
                {habit.name}
              </div>
              <div className="text-xs text-gray-500">
                {habit.streak} day streak
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Completion Message */}
      {completionPercentage === 100 && (
        <div className="mt-4 p-3 bg-green-100 rounded-lg text-center">
          <div className="text-sm font-medium text-green-800">
            🔥 All habits completed!
          </div>
          <div className="text-xs text-green-600">
            Keep the streak alive!
          </div>
        </div>
      )}
    </div>
  );
}
