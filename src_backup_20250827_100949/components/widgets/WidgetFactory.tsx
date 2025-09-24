import React from 'react';
import { Zap, Flame, Star, Trophy, BookOpen, BarChart3, CheckSquare, LayoutGrid, Users } from 'lucide-react';

// Import all widget components
import { StatSquareWidget, LargeSquareStatWidget } from './BaseWidgets';
import { 
  XPProgressBarWidget, 
  AnnouncementsWidget, 
  NextAchievementWidget, 
  RecommendedCourseWidget 
} from './StatsWidgets';
import { 
  WeeklyXPTrendWidget, 
  CategoryBreakdownWidget, 
  RecentAchievementsWidget, 
  StreakCalendarWidget, 
  QuizOfTheDayWidget 
} from './ChartWidgets';
import { 
  ContinueLearningWidget, 
  DailyGoalsWidget, 
  RecentPostsWidget, 
  FriendActivityWidget, 
  GroupsJoinedWidget, 
  GroupActivityWidget, 
  FriendsOnlineWidget, 
  VideoSpotlightWidget, 
  DashboardPictureWidget 
} from './SocialLearningWidgets';
import { UserProfileWidget, SocialStatsWidget, ProfilePictureWidget, MediaPlayerWidget, UserInfoWidget } from './ProfileWidgets';

// Mock data
const mockCourses = [
  { id: 1, title: 'Mindfulness Basics', progress: 60, totalLessons: 10 },
  { id: 2, title: 'Productivity Mastery', progress: 30, totalLessons: 15 },
];

const mockQuizzes = [
  { id: 1, title: 'Mindfulness Basics', questions: 10, timeLimit: '15 min', difficulty: 'Easy', xpReward: 50 },
];

const mockPosts = [
  { id: 1, user: 'Alex', content: 'Just completed a new lesson!', date: '2024-06-04', avatar: '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png' },
  { id: 2, user: 'Sam', content: 'Reached a 7-day streak!', date: '2024-06-03', avatar: '/lovable-uploads/bea19505-3250-47bc-be91-a95e67fa4df2.png' },
];

const mockFriends = [
  { name: 'Alex', avatar: '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png', online: true },
  { name: 'Sam', avatar: '/lovable-uploads/bea19505-3250-47bc-be91-a95e67fa4df2.png', online: false },
  { name: 'Jamie', avatar: '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png', online: true },
];

const mockGroups = [
  { name: 'Productivity Masters', members: 12, description: 'Share productivity tips and techniques' },
  { name: 'Mindful Achievers', members: 8, description: 'Mindfulness and meditation community' },
];

const mockGroupActivity = [
  { group: 'Productivity Masters', activity: 'New challenge started', date: '2024-06-04' },
  { group: 'Mindful Achievers', activity: 'Weekly check-in', date: '2024-06-03' },
];

const mockVideoSpotlight = {
  title: 'Energy Healing Fundamentals',
  thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
  url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  duration: '15:30',
  views: '1.2K'
};

// Widget shades for backgrounds
const widgetShades = [
  '#fff', '#f8f9fb', '#f3f4f6', '#eceff1', '#f7f7fa', '#f5f6fa', '#f0f1f3', '#e9eaec', '#f6f6f6', '#f2f3f5',
];

export interface WidgetFactoryProps {
  widgetId: string;
  size: string;
  progress: any;
  dashboardData?: any;
  simpleStats?: any;
  bg?: string;
  onResize?: (newSize: string) => void;
  img?: string;
  onUpload?: (img: string) => void;
}

export const WidgetFactory: React.FC<WidgetFactoryProps> = ({
  widgetId,
  size,
  progress,
  dashboardData,
  simpleStats,
  bg,
  onResize,
  img,
  onUpload
}) => {
  // Add fallbacks for undefined values
  const safeProgress = progress || {};
  const safeSize = size || '1:1';
  // Get random background if not provided
  const widgetBg = bg || widgetShades[Math.floor(Math.random() * widgetShades.length)];

  // Helper function to get widget dimensions
  const getWidgetDimensions = (size: string) => {
    const [w, h] = size.split(':').map(Number);
    return {
      width: w * 100,
      height: h * 100,
      gridColumn: `span ${w}`,
      gridRow: `span ${h}`
    };
  };

  // Render widget based on ID and size
  switch (widgetId) {
    // Use safeSize instead of size for all size checks
    // Small square widgets (1:1, 2:2)
    case 'xp-level':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={progress.totalXP || 0} 
          icon={<Zap />} 
          color="#6366f1" 
          title="XP" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={progress.totalXP || 0} 
          icon={<Zap />} 
          color="#6366f1" 
          title="XP" 
          bg={widgetBg} 
        />
      );

    case 'streak':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={safeProgress.dailyStreak || 0} 
          icon={<Flame />} 
          color="#ec4899" 
          title="Streak" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={safeProgress.dailyStreak || 0} 
          icon={<Flame />} 
          color="#ec4899" 
          title="Streak" 
          bg={widgetBg} 
        />
      );

    case 'achievements':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={safeProgress.achievementsUnlocked?.length || 0} 
          icon={<Star />} 
          color="#a78bfa" 
          title="Achievements" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={safeProgress.achievementsUnlocked?.length || 0} 
          icon={<Star />} 
          color="#a78bfa" 
          title="Achievements" 
          bg={widgetBg} 
        />
      );

    case 'active-challenges':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={safeProgress.challengesCompleted?.length || 0} 
          icon={<Trophy />} 
          color="#34d399" 
          title="Challenges" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={safeProgress.challengesCompleted?.length || 0} 
          icon={<Trophy />} 
          color="#34d399" 
          title="Challenges" 
          bg={widgetBg} 
        />
      );

    case 'courses-completed':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={safeProgress.coursesCompleted?.length || 0} 
          icon={<BookOpen />} 
          color="#3b82f6" 
          title="Courses" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={safeProgress.coursesCompleted?.length || 0} 
          icon={<BookOpen />} 
          color="#3b82f6" 
          title="Courses" 
          bg={widgetBg} 
        />
      );

    case 'quizzes-completed':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={safeProgress.quizzesCompleted?.length || 0} 
          icon={<BarChart3 />} 
          color="#f59e0b" 
          title="Quizzes" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={safeProgress.quizzesCompleted?.length || 0} 
          icon={<BarChart3 />} 
          color="#f59e0b" 
          title="Quizzes" 
          bg={widgetBg} 
        />
      );

    case 'tasks-completed':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={safeProgress.tasksCompleted?.length || 0} 
          icon={<CheckSquare />} 
          color="#10b981" 
          title="Tasks" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={safeProgress.tasksCompleted?.length || 0} 
          icon={<CheckSquare />} 
          color="#10b981" 
          title="Tasks" 
          bg={widgetBg} 
        />
      );

    case 'habits-tracked':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={safeProgress.habitsTracked || 0} 
          icon={<LayoutGrid />} 
          color="#14b8a6" 
          title="Habits" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={safeProgress.habitsTracked || 0} 
          icon={<LayoutGrid />} 
          color="#14b8a6" 
          title="Habits" 
          bg={widgetBg} 
        />
      );

    case 'friends-online-count':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={mockFriends.filter(f => f.online).length} 
          icon={<Users />} 
          color="#6366f1" 
          title="Online" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={mockFriends.filter(f => f.online).length} 
          icon={<Users />} 
          color="#6366f1" 
          title="Online" 
          bg={widgetBg} 
        />
      );

    case 'groups-joined':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={mockGroups.length} 
          icon={<Users />} 
          color="#a78bfa" 
          title="Groups" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={mockGroups.length} 
          icon={<Users />} 
          color="#a78bfa" 
          title="Groups" 
          bg={widgetBg} 
        />
      );

    case 'daily-quests':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={safeProgress.dailyQuestsCompleted || 0} 
          icon={<Flame />} 
          color="#f97316" 
          title="Quests" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={safeProgress.dailyQuestsCompleted || 0} 
          icon={<Flame />} 
          color="#f97316" 
          title="Quests" 
          bg={widgetBg} 
        />
      );

    case 'longest-streak':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={safeProgress.longestStreak || 0} 
          icon={<Flame />} 
          color="#ec4899" 
          title="Longest" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={safeProgress.longestStreak || 0} 
          icon={<Flame />} 
          color="#ec4899" 
          title="Longest" 
          bg={widgetBg} 
        />
      );

    case 'badges-earned':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={safeProgress.badgesEarned || 0} 
          icon={<Star />} 
          color="#f59e0b" 
          title="Badges" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={safeProgress.badgesEarned || 0} 
          icon={<Star />} 
          color="#f59e0b" 
          title="Badges" 
          bg={widgetBg} 
        />
      );

    case 'level':
      return safeSize === '2:2' ? (
        <LargeSquareStatWidget 
          value={safeProgress.currentLevel || 1} 
          icon={<Zap />} 
          color="#3b82f6" 
          title="Level" 
          bg={widgetBg} 
        />
      ) : (
        <StatSquareWidget 
          value={safeProgress.currentLevel || 1} 
          icon={<Zap />} 
          color="#3b82f6" 
          title="Level" 
          bg={widgetBg} 
        />
      );

    // Progress widgets (1:2, 2:3)
    case 'xp-progress':
              return <XPProgressBarWidget progress={safeProgress} simpleStats={simpleStats} bg={widgetBg} size={safeSize} />;

    case 'announcements':
      return <AnnouncementsWidget announcements={dashboardData?.announcements || []} bg={widgetBg} size={safeSize} />;

    case 'next-achievement':
      return <NextAchievementWidget progress={safeProgress} bg={widgetBg} size={safeSize} />;

    case 'recommended-course':
      return <RecommendedCourseWidget courses={dashboardData?.courses || mockCourses} bg={widgetBg} size={safeSize} />;

    // Chart widgets (2:3, 3:4)
    case 'weekly-xp-trend':
      return <WeeklyXPTrendWidget bg={widgetBg} size={safeSize} />;

    case 'category-breakdown':
      return <CategoryBreakdownWidget bg={widgetBg} size={safeSize} />;

    case 'recent-achievements':
      return <RecentAchievementsWidget progress={safeProgress} bg={widgetBg} size={safeSize} />;

    case 'streak-calendar':
      return <StreakCalendarWidget progress={safeProgress} bg={widgetBg} size={safeSize} />;

    case 'quiz-of-the-day':
      return <QuizOfTheDayWidget quizzes={dashboardData?.quizzes || mockQuizzes} bg={widgetBg} size={safeSize} />;

    // Large widgets (2:4, 3:5)
    case 'continue-learning':
      return <ContinueLearningWidget courses={dashboardData?.courses || mockCourses} bg={widgetBg} size={safeSize} />;

    case 'daily-goals':
      return <DailyGoalsWidget progress={safeProgress} bg={widgetBg} size={safeSize} />;

    // Social widgets
    case 'recent-posts':
      return <RecentPostsWidget posts={dashboardData?.posts || mockPosts} bg={widgetBg} size={safeSize} />;

    case 'friend-activity':
      return <FriendActivityWidget posts={dashboardData?.posts || mockPosts} bg={widgetBg} size={safeSize} />;

    case 'groups-joined':
      return <GroupsJoinedWidget groups={dashboardData?.groups || mockGroups} bg={widgetBg} size={safeSize} />;

    case 'group-activity':
      return <GroupActivityWidget activity={mockGroupActivity} bg={widgetBg} size={safeSize} />;

    case 'friends-online':
      return <FriendsOnlineWidget friends={dashboardData?.friends || mockFriends} bg={widgetBg} size={safeSize} />;

    case 'video-spotlight':
      return <VideoSpotlightWidget video={dashboardData?.featuredVideos?.[0] || mockVideoSpotlight} bg={widgetBg} size={safeSize} />;

    // Media widgets
    case 'dashboard-picture':
      return (
        <DashboardPictureWidget 
          bg={widgetBg} 
          size={safeSize} 
          allowedSizes={[]} 
          onResize={onResize || (() => {})} 
          img={img || ''} 
          onUpload={onUpload || (() => {})} 
        />
      );

    // Profile widgets
    case 'profile-picture-large':
      return (
        <ProfilePictureWidget 
          size={safeSize} 
          dashboardData={dashboardData} 
          img={img || ''} 
          onUpload={onUpload || (() => {})} 
        />
      );

    case 'user-profile':
      return (
        <UserProfileWidget 
          size={safeSize} 
          dashboardData={dashboardData} 
        />
      );

    case 'profile-stats':
      return (
        <SocialStatsWidget 
          size={safeSize} 
          dashboardData={dashboardData} 
        />
      );

    case 'user-info':
      return (
        <UserInfoWidget 
          size={safeSize} 
          dashboardData={dashboardData} 
        />
      );

    case 'social-stats':
      return (
        <SocialStatsWidget 
          size={safeSize} 
          dashboardData={dashboardData} 
        />
      );

    case 'media-player':
      return (
        <MediaPlayerWidget 
          size={safeSize} 
          dashboardData={dashboardData} 
        />
      );

    default:
      return (
        <div 
          className="flex items-center justify-center h-full bg-gray-100 dark:bg-gray-800 rounded-2xl"
          style={{ width: getWidgetDimensions(safeSize).width, height: getWidgetDimensions(safeSize).height }}
        >
          <div className="text-center">
            <div className="text-gray-500 dark:text-gray-400 text-sm">Widget not found</div>
            <div className="text-gray-400 dark:text-gray-500 text-xs">{widgetId}</div>
          </div>
        </div>
      );
  }
}; 