import React from 'react';
import { Target, CheckCircle, Circle } from 'lucide-react';

interface DailyGoalsProps {
  userData: any;
}

export default function DailyGoals({ userData }: DailyGoalsProps) {
  // Get real data from user progress
  const progress = userData?.progress;
  const lessonsCompleted = progress?.lessons_completed?.length || 0;
  const habitsCompleted = progress?.total_habits_completed || 0;
  const videosWatched = progress?.videos_watched?.length || 0;

  // Define daily goals with real progress
  const goals = [
    {
      id: 1,
      title: 'Complete 1 lesson',
      completed: lessonsCompleted > 0,
      progress: Math.min(lessonsCompleted, 1),
      target: 1
    },
    {
      id: 2,
      title: 'Complete 3 habits',
      completed: habitsCompleted >= 3,
      progress: Math.min(habitsCompleted, 3),
      target: 3
    },
    {
      id: 3,
      title: 'Watch 2 videos',
      completed: videosWatched >= 2,
      progress: Math.min(videosWatched, 2),
      target: 2
    },
    {
      id: 4,
      title: 'Earn 100 XP',
      completed: (userData?.progress?.total_xp || 0) >= 100,
      progress: Math.min((userData?.progress?.total_xp || 0), 100),
      target: 100
    }
  ];

  const completedGoals = goals.filter(goal => goal.completed).length;
  const totalGoals = goals.length;
  const completionPercentage = Math.round((completedGoals / totalGoals) * 100);

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
          <Target className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800">Daily Goals</h3>
          <p className="text-sm text-gray-600">Today's Progress</p>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-3xl font-bold text-gray-800">{completionPercentage}%</span>
          <span className="text-sm text-gray-600">{completedGoals}/{totalGoals}</span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Goal List */}
      <div className="space-y-3">
        {goals.map((goal) => (
          <div key={goal.id} className="flex items-center gap-3">
            <div className="flex-shrink-0">
              {goal.completed ? (
                <CheckCircle className="w-5 h-5 text-green-500" />
              ) : (
                <Circle className="w-5 h-5 text-gray-300" />
              )}
            </div>
            <div className="flex-1">
              <div className={`text-sm font-medium ${goal.completed ? 'text-gray-500 line-through' : 'text-gray-800'}`}>
                {goal.title}
              </div>
              {!goal.completed && goal.progress > 0 && (
                <div className="text-xs text-gray-500">
                  {goal.progress}/{goal.target} completed
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Completion Message */}
      {completionPercentage === 100 && (
        <div className="mt-4 p-3 bg-green-100 rounded-lg text-center">
          <div className="text-sm font-medium text-green-800">
            🎉 All goals completed!
          </div>
          <div className="text-xs text-green-600">
            Great job today!
          </div>
        </div>
      )}
    </div>
  );
}
