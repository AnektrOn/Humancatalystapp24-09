import React from 'react';
import { Zap, Flame, Star, Trophy, BookOpen, BarChart3, CheckSquare, LayoutGrid, Users, MessageCircle } from 'lucide-react';
import { WidgetWrapper, StatSquareWidget, LargeSquareStatWidget } from './BaseWidgets';

// XP Progress Bar Widget
export const XPProgressBarWidget: React.FC<{
  progress: any;
  simpleStats?: any;
  bg: string;
  size: string;
}> = ({ progress, simpleStats, bg, size }) => {
  const { width, height } = getWidgetDimensions(size);
  
  // Use simple database data when available, fallback to progress data
  const xp = simpleStats ? simpleStats.xp : progress.totalXP || 0;
  const level = simpleStats ? simpleStats.level : progress.currentLevel || 1;
  const title = simpleStats ? simpleStats.title : progress.currentLevel || 'Beginner';
  const percentage = simpleStats ? ((xp % 100) / 100) * 100 : progress.levelProgress?.percentage || 0;
  
  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col items-center justify-center h-full p-4">
        <Zap className="w-8 h-8 text-yellow-400 mb-3" />
        <div className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
          {title}
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
          <div
            className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {xp} XP
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Announcements Widget
export const AnnouncementsWidget: React.FC<{
  announcements: any[];
  bg: string;
  size: string;
}> = ({ announcements, bg, size }) => {
  const mockAnnouncements = [
    { id: 1, title: 'New Course Available', content: 'Energy Healing Fundamentals is now live!' },
    { id: 2, title: 'Weekly Challenge', content: 'Complete 5 lessons this week for bonus XP' },
  ];
  
  const displayAnnouncements = announcements?.length > 0 ? announcements : mockAnnouncements;
  
  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <MessageCircle className="w-5 h-5 text-pink-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Announcements</span>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto">
          {displayAnnouncements.slice(0, 3).map((announcement) => (
            <div key={announcement.id} className="bg-white/50 rounded-lg p-2">
              <div className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                {announcement.title}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                {announcement.content}
              </div>
            </div>
          ))}
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Next Achievement Widget
export const NextAchievementWidget: React.FC<{
  progress: any;
  bg: string;
  size: string;
}> = ({ progress, bg, size }) => {
  const nextAchievement = {
    title: 'Streak Master',
    description: 'Maintain a 7-day streak',
    progress: progress.dailyStreak || 0,
    target: 7,
    icon: <Flame className="w-6 h-6 text-orange-400" />
  };
  
  const percentage = Math.min((nextAchievement.progress / nextAchievement.target) * 100, 100);
  
  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <Star className="w-5 h-5 text-yellow-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Next Achievement</span>
        </div>
        <div className="flex-1 flex flex-col justify-center">
          <div className="flex items-center mb-3">
            {nextAchievement.icon}
            <div className="ml-2">
              <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                {nextAchievement.title}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                {nextAchievement.description}
              </div>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
            <div
              className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400 text-center">
            {nextAchievement.progress} / {nextAchievement.target}
          </div>
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Recommended Course Widget
export const RecommendedCourseWidget: React.FC<{
  courses: any[];
  bg: string;
  size: string;
}> = ({ courses, bg, size }) => {
  const mockCourses = [
    { id: 1, title: 'Mindfulness Basics', progress: 60, totalLessons: 10 },
    { id: 2, title: 'Productivity Mastery', progress: 30, totalLessons: 15 },
  ];
  
  const displayCourses = courses?.length > 0 ? courses : mockCourses;
  const recommendedCourse = displayCourses[0];
  
  if (!recommendedCourse) return null;
  
  const progressPercentage = (recommendedCourse.progress / recommendedCourse.totalLessons) * 100;
  
  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <BookOpen className="w-5 h-5 text-green-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Recommended</span>
        </div>
        <div className="flex-1 flex flex-col justify-center">
          <div className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
            {recommendedCourse.title}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
            <div
              className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            {recommendedCourse.progress} of {recommendedCourse.totalLessons} lessons
          </div>
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Helper function for widget dimensions
const getWidgetDimensions = (size: string) => {
  const [w, h] = size.split(':').map(Number);
  return {
    width: w * 100,
    height: h * 100,
    gridColumn: `span ${w}`,
    gridRow: `span ${h}`
  };
}; 