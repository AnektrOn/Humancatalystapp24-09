// Export widget registry and types
export { 
  widgetRegistry, 
  getWidgetById, 
  getWidgetsByCategory, 
  getWidgetsBySize,
  dashboardPictureSizes,
  type WidgetDefinition 
} from './WidgetRegistry';

// Export base widgets
export { 
  WidgetWrapper,
  StatSquareWidget,
  LargeSquareStatWidget,
  DraggableWidget,
  DroppableCell,
  DroppableRemoveZone,
  getWidgetDimensions
} from './BaseWidgets';

// Export stats widgets
export {
  XPProgressBarWidget,
  AnnouncementsWidget,
  NextAchievementWidget,
  RecommendedCourseWidget
} from './StatsWidgets';

// Export chart widgets
export {
  WeeklyXPTrendWidget,
  CategoryBreakdownWidget,
  RecentAchievementsWidget,
  StreakCalendarWidget,
  QuizOfTheDayWidget
} from './ChartWidgets';

// Export social and learning widgets
export {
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

// Export widget factory
export { 
  WidgetFactory,
  type WidgetFactoryProps 
} from './WidgetFactory'; 