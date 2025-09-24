import React from 'react';
import { BookOpen, Clock, TrendingUp } from 'lucide-react';

interface LearningProgressProps {
  userData: any;
  userStats: any;
}

export default function LearningProgress({ userData, userStats }: LearningProgressProps) {
  // Extract real data
  const progress = userData?.progress;
  const lessonsCompleted = progress?.lessons_completed?.length || 0;
  const coursesCompleted = progress?.courses_completed?.length || 0;
  const totalWatchTime = progress?.total_watch_time_minutes || 0;

  // Calculate this week's progress (simplified)
  const thisWeekHours = Math.floor(totalWatchTime / 60);
  const thisWeekMinutes = totalWatchTime % 60;

  // Mock weekly data for the chart (you can enhance this with real time-series data)
  const weeklyData = [
    { day: 'M', progress: lessonsCompleted > 0 ? 30 : 0 },
    { day: 'T', progress: lessonsCompleted > 1 ? 45 : 0 },
    { day: 'W', progress: lessonsCompleted > 2 ? 20 : 0 },
    { day: 'T', progress: lessonsCompleted > 3 ? 60 : 0 },
    { day: 'F', progress: lessonsCompleted > 4 ? 80 : 0 },
    { day: 'S', progress: lessonsCompleted > 5 ? 40 : 0 },
    { day: 'S', progress: lessonsCompleted > 6 ? 55 : 0 },
  ];

  const maxProgress = Math.max(...weeklyData.map(d => d.progress), 1);

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800">Progress</h3>
          <p className="text-sm text-gray-600">Learning Time</p>
        </div>
      </div>

      {/* Time Display */}
      <div className="mb-4">
        <div className="text-3xl font-bold text-gray-800">
          {thisWeekHours}.{thisWeekMinutes}h
        </div>
        <div className="text-sm text-gray-600">
          Learning Time
        </div>
        <div className="text-xs text-gray-500 mt-1">
          this week
        </div>
      </div>

      {/* Weekly Chart */}
      <div className="flex items-end justify-between h-16 mb-4">
        {weeklyData.map((data, index) => (
          <div key={index} className="flex flex-col items-center gap-2">
            <div 
              className="w-3 bg-amber-400 rounded-full transition-all duration-300"
              style={{ 
                height: `${(data.progress / maxProgress) * 100}%`,
                minHeight: data.progress > 0 ? '8px' : '2px'
              }}
            />
            <span className="text-xs text-gray-500 font-medium">
              {data.day}
            </span>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
        <div className="text-center">
          <div className="text-lg font-bold text-gray-800">{coursesCompleted}</div>
          <div className="text-xs text-gray-600">Courses</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-gray-800">{lessonsCompleted}</div>
          <div className="text-xs text-gray-600">Lessons</div>
        </div>
      </div>
    </div>
  );
}
