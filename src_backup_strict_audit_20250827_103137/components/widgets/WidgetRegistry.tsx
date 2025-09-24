import { Zap, Flame, Star, Trophy, BookOpen, BarChart3, CheckSquare, LayoutGrid, Users, MessageCircle, TrendingUp, HelpCircle, Image } from 'lucide-react';

export interface WidgetDefinition {
  id: string;
  name: string;
  icon: React.ReactNode;
  allowedSizes: string[];
  category: 'stats' | 'charts' | 'social' | 'learning' | 'gamification' | 'media';
  description: string;
}

// Widget Registry - All available widgets
export const widgetRegistry: WidgetDefinition[] = [
  // Stats Widgets
  {
    id: 'xp-level',
    name: 'XP & Level',
    icon: <Zap className="w-5 h-5 text-yellow-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'stats',
    description: 'Display current XP and level'
  },
  {
    id: 'streak',
    name: 'Streak',
    icon: <Flame className="w-5 h-5 text-pink-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'stats',
    description: 'Show daily activity streak'
  },
  {
    id: 'achievements',
    name: 'Achievements',
    icon: <Star className="w-5 h-5 text-purple-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'stats',
    description: 'Display unlocked achievements'
  },
  {
    id: 'active-challenges',
    name: 'Active Challenges',
    icon: <Trophy className="w-5 h-5 text-green-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'stats',
    description: 'Show completed challenges'
  },
  {
    id: 'courses-completed',
    name: 'Courses Completed',
    icon: <BookOpen className="w-5 h-5 text-blue-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'stats',
    description: 'Display completed courses count'
  },
  {
    id: 'quizzes-completed',
    name: 'Quizzes Completed',
    icon: <BarChart3 className="w-5 h-5 text-yellow-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'stats',
    description: 'Show completed quizzes count'
  },
  {
    id: 'tasks-completed',
    name: 'Tasks Completed',
    icon: <CheckSquare className="w-5 h-5 text-green-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'stats',
    description: 'Display completed tasks count'
  },
  {
    id: 'habits-tracked',
    name: 'Habits Tracked',
    icon: <LayoutGrid className="w-5 h-5 text-teal-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'stats',
    description: 'Show tracked habits count'
  },
  {
    id: 'friends-online-count',
    name: 'Friends Online',
    icon: <Users className="w-5 h-5 text-indigo-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'social',
    description: 'Display online friends count'
  },
  {
    id: 'groups-joined',
    name: 'Groups Joined',
    icon: <Users className="w-5 h-5 text-purple-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'social',
    description: 'Show joined groups count'
  },
  {
    id: 'daily-quests',
    name: 'Daily Quests Completed',
    icon: <Flame className="w-5 h-5 text-orange-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'gamification',
    description: 'Display completed daily quests'
  },
  {
    id: 'longest-streak',
    name: 'Longest Streak',
    icon: <Flame className="w-5 h-5 text-pink-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'stats',
    description: 'Show longest achieved streak'
  },
  {
    id: 'badges-earned',
    name: 'Badges Earned',
    icon: <Star className="w-5 h-5 text-yellow-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'gamification',
    description: 'Display earned badges count'
  },
  {
    id: 'level',
    name: 'Current Level',
    icon: <Zap className="w-5 h-5 text-blue-400" />,
    allowedSizes: ['1:1', '2:2'],
    category: 'stats',
    description: 'Show current user level'
  },

  // Progress Widgets
  {
    id: 'xp-progress',
    name: 'XP Progress Bar',
    icon: <BarChart3 className="w-5 h-5 text-blue-400" />,
    allowedSizes: ['1:2', '2:3'],
    category: 'stats',
    description: 'Display XP progress to next level'
  },
  {
    id: 'announcements',
    name: 'Announcements',
    icon: <MessageCircle className="w-5 h-5 text-pink-400" />,
    allowedSizes: ['1:2', '2:3'],
    category: 'social',
    description: 'Show system announcements'
  },
  {
    id: 'next-achievement',
    name: 'Next Achievement Preview',
    icon: <Star className="w-5 h-5 text-yellow-400" />,
    allowedSizes: ['1:2', '2:3'],
    category: 'gamification',
    description: 'Preview next achievable milestone'
  },
  {
    id: 'recommended-course',
    name: 'Recommended Course',
    icon: <BookOpen className="w-5 h-5 text-green-400" />,
    allowedSizes: ['1:2', '2:3'],
    category: 'learning',
    description: 'Show recommended course based on progress'
  },

  // Chart Widgets
  {
    id: 'weekly-xp-trend',
    name: 'Weekly XP Trend',
    icon: <TrendingUp className="w-5 h-5 text-blue-400" />,
    allowedSizes: ['2:3', '3:4'],
    category: 'charts',
    description: 'Display weekly XP earning trend'
  },
  {
    id: 'category-breakdown',
    name: 'Category Breakdown',
    icon: <BarChart3 className="w-5 h-5 text-purple-400" />,
    allowedSizes: ['2:3', '3:4'],
    category: 'charts',
    description: 'Show activity breakdown by category'
  },
  {
    id: 'recent-achievements',
    name: 'Recent Achievements',
    icon: <Star className="w-5 h-5 text-yellow-400" />,
    allowedSizes: ['2:3', '3:4'],
    category: 'gamification',
    description: 'Display recently unlocked achievements'
  },
  {
    id: 'streak-calendar',
    name: 'Streak Calendar',
    icon: <Flame className="w-5 h-5 text-orange-400" />,
    allowedSizes: ['2:2', '3:3'],
    category: 'gamification',
    description: 'Show activity calendar view'
  },
  {
    id: 'quiz-of-the-day',
    name: 'Quiz of the Day',
    icon: <BarChart3 className="w-5 h-5 text-green-400" />,
    allowedSizes: ['2:2', '3:3'],
    category: 'learning',
    description: 'Display daily quiz challenge'
  },

  // Large Widgets
  {
    id: 'continue-learning',
    name: 'Continue Learning',
    icon: <Zap className="w-5 h-5 text-blue-400" />,
    allowedSizes: ['2:4', '3:5'],
    category: 'learning',
    description: 'Show next lessons to continue'
  },
  {
    id: 'daily-goals',
    name: 'Daily/Weekly Goals',
    icon: <CheckSquare className="w-5 h-5 text-green-400" />,
    allowedSizes: ['2:4', '3:5'],
    category: 'gamification',
    description: 'Display daily and weekly goals'
  },

  // Media Widgets
  {
    id: 'dashboard-picture',
    name: 'Dashboard Picture',
    icon: <Image className="w-5 h-5 text-gray-400" />,
    allowedSizes: ['1:1', '2:2', '3:3', '4:4', '5:5', '6:6', '7:7', '8:8', '9:9', '10:10', '11:11', '12:12', '13:13', '14:14', '15:15'],
    category: 'media',
    description: 'Upload and display a custom image'
  }
];

// Helper functions
export const getWidgetById = (id: string): WidgetDefinition | undefined => {
  return widgetRegistry.find(widget => widget.id === id);
};

export const getWidgetsByCategory = (category: WidgetDefinition['category']): WidgetDefinition[] => {
  return widgetRegistry.filter(widget => widget.category === category);
};

export const getWidgetsBySize = (size: string): WidgetDefinition[] => {
  return widgetRegistry.filter(widget => widget.allowedSizes.includes(size));
};

// Generate all allowed sizes for dashboard-picture
export const dashboardPictureSizes = [];
for (let w = 1; w <= 15; w++) {
  for (let h = 1; h <= 8; h++) {
    dashboardPictureSizes.push(`${w}:${h}`);
  }
} 