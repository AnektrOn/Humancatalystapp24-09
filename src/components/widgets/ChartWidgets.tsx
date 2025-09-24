import React from 'react';
import { TrendingUp, BarChart3, Star, Flame, BookOpen } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart as RBarChart, Bar, Legend } from 'recharts';
import { WidgetWrapper } from './BaseWidgets';

// Weekly XP Trend Widget
export const WeeklyXPTrendWidget: React.FC<{
  bg: string;
  size: string;
}> = ({ bg, size }) => {
  const xpOverTime = [
    { date: 'Mon', xp: 200 },
    { date: 'Tue', xp: 400 },
    { date: 'Wed', xp: 300 },
    { date: 'Thu', xp: 500 },
    { date: 'Fri', xp: 700 },
    { date: 'Sat', xp: 600 },
    { date: 'Sun', xp: 800 },
  ];

  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <TrendingUp className="w-5 h-5 text-blue-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Weekly XP Trend</span>
        </div>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={xpOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#6b7280" fontSize={10} />
              <YAxis stroke="#6b7280" fontSize={10} />
              <RechartsTooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                  border: 'none', 
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="xp" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Category Breakdown Widget
export const CategoryBreakdownWidget: React.FC<{
  bg: string;
  size: string;
}> = ({ bg, size }) => {
  const categoryBreakdown = [
    { name: 'Mindfulness', value: 400, color: '#a5b4fc' },
    { name: 'Productivity', value: 300, color: '#f0abfc' },
    { name: 'Creativity', value: 200, color: '#f9a8d4' },
    { name: 'Fitness', value: 100, color: '#6ee7b7' },
  ];

  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <BarChart3 className="w-5 h-5 text-purple-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Category Breakdown</span>
        </div>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={60}
                paddingAngle={2}
                dataKey="value"
              >
                {categoryBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                  border: 'none', 
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap justify-center gap-2 mt-2">
          {categoryBreakdown.map((category, index) => (
            <div key={index} className="flex items-center">
              <div 
                className="w-3 h-3 rounded-full mr-1" 
                style={{ backgroundColor: category.color }}
              />
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {category.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Recent Achievements Widget
export const RecentAchievementsWidget: React.FC<{
  progress: any;
  bg: string;
  size: string;
}> = ({ progress, bg, size }) => {
  const recentAchievements = [
    { id: 1, title: 'First Lesson', description: 'Completed your first lesson', date: '2 days ago', icon: <BookOpen className="w-4 h-4" /> },
    { id: 2, title: 'Streak Starter', description: 'Maintained a 3-day streak', date: '1 day ago', icon: <Flame className="w-4 h-4" /> },
    { id: 3, title: 'Quiz Master', description: 'Scored 100% on a quiz', date: 'Today', icon: <Star className="w-4 h-4" /> },
  ];

  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <Star className="w-5 h-5 text-yellow-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Recent Achievements</span>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto">
          {recentAchievements.map((achievement) => (
            <div key={achievement.id} className="flex items-center bg-white/50 rounded-lg p-2">
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
                <div className="text-yellow-600">
                  {achievement.icon}
                </div>
              </div>
              <div className="flex-1">
                <div className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                  {achievement.title}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  {achievement.description}
                </div>
              </div>
              <div className="text-xs text-gray-500">
                {achievement.date}
              </div>
            </div>
          ))}
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Streak Calendar Widget
export const StreakCalendarWidget: React.FC<{
  progress: any;
  bg: string;
  size: string;
}> = ({ progress, bg, size }) => {
  const streakCalendar = Array.from({ length: 35 }, (_, i) => ({ 
    day: i + 1, 
    active: Math.random() > 0.5 
  }));

  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <Flame className="w-5 h-5 text-orange-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Activity Calendar</span>
        </div>
        <div className="flex-1 grid grid-cols-7 gap-1">
          {streakCalendar.map((day) => (
            <div
              key={day.day}
              className={`w-full aspect-square rounded-sm flex items-center justify-center text-xs ${
                day.active 
                  ? 'bg-gradient-to-br from-orange-400 to-red-500 text-white' 
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
              }`}
            >
              {day.day}
            </div>
          ))}
        </div>
        <div className="text-xs text-gray-600 dark:text-gray-400 text-center mt-2">
          {streakCalendar.filter(d => d.active).length} active days
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Quiz of the Day Widget
export const QuizOfTheDayWidget: React.FC<{
  quizzes: any[];
  bg: string;
  size: string;
}> = ({ quizzes, bg, size }) => {
  const quizOfTheDay = {
    title: 'Mindfulness Basics',
    questions: 10,
    timeLimit: '15 min',
    difficulty: 'Easy',
    xpReward: 50
  };

  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <BarChart3 className="w-5 h-5 text-green-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Quiz of the Day</span>
        </div>
        <div className="flex-1 flex flex-col justify-center">
          <div className="text-center mb-4">
            <div className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
              {quizOfTheDay.title}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Test your knowledge and earn XP!
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">{quizOfTheDay.questions}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Questions</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">{quizOfTheDay.timeLimit}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Time Limit</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-purple-600">{quizOfTheDay.difficulty}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Difficulty</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-yellow-600">{quizOfTheDay.xpReward} XP</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Reward</div>
            </div>
          </div>
          <button className="w-full bg-gradient-to-r from-green-400 to-blue-500 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:from-green-500 hover:to-blue-600 transition-all duration-200">
            Start Quiz
          </button>
        </div>
      </div>
    </WidgetWrapper>
  );
}; 