// E-Learning Platform Types

export interface Lesson {
  id: string;
  title: string;
  content: string;
  chapter_id: string;
  course_id: string;
  order_index: number;
  xp_reward: number;
  completed: boolean;
  duration_minutes: number;
  video_url?: string;
  created_at: string;
  updated_at: string;
  metadata?: {
    difficulty_level: 'beginner' | 'intermediate' | 'advanced';
    prerequisites: string[];
    learning_objectives: Array<{
      id: string;
      description: string;
      category: 'knowledge' | 'analysis' | 'application' | 'evaluation';
    }>;
    key_takeaways: Array<{
      id: string;
      title: string;
      description: string;
      importance: 'low' | 'medium' | 'high';
    }>;
    sections: Array<{
      id: string;
      title: string;
      content: string;
      subsections?: Array<{
        id: string;
        title: string;
        content: string;
        examples?: Array<{
          title: string;
          description: string;
        }>;
      }>;
    }>;
  };
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  lesson_id: string;
  questions: QuizQuestion[];
  passing_score: number;
  xp_reward: number;
  time_limit_minutes?: number;
  completed: boolean;
  score?: number;
  created_at: string;
  updated_at: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  category?: string;
}

export interface Chapter {
  id: string;
  title: string;
  description?: string;
  course_id: string;
  order_index: number;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  thumbnail_url?: string;
  instructor?: string;
  difficulty: string;
  duration_hours: number;
  xp_reward: number;
  is_published: boolean;
  order_index: number;
  completed: boolean;
  completed_at?: string;
  school: 'ignition' | 'insight' | 'transformation' | 'godhood';
  created_at: string;
  updated_at: string;
}

// Challenge System Types
export type ChallengeType = 'daily' | 'weekly' | 'monthly' | 'special' | 'group';
export type ChallengeStatus = 'active' | 'completed' | 'failed' | 'expired';

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: ChallengeType;
  status: ChallengeStatus;
  category: 'learning' | 'habits' | 'social' | 'creativity' | 'fitness' | 'mindfulness';
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  xpReward: number;
  bonusRewards?: {
    badge?: string;
    title?: string;
    specialAccess?: string;
  };
  requirements: {
    target: number;
    unit: string; // 'lessons', 'habits', 'days', 'points', etc.
    timeLimit?: number; // in hours
  };
  progress: {
    current: number;
    target: number;
    percentage: number;
  };
  participants: number;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
}

// Task System Types
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'overdue';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  category: 'learning' | 'personal' | 'work' | 'health' | 'social';
  xpReward: number;
  estimatedTime: number; // in minutes
  dueDate: Date;
  completedAt?: Date;
  tags: string[];
  subtasks?: SubTask[];
  attachments?: TaskAttachment[];
  createdAt: Date;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  xpReward: number;
}

export interface TaskAttachment {
  id: string;
  name: string;
  type: 'file' | 'link' | 'image';
  url: string;
}

// Group System Types
export type GroupType = 'study' | 'project' | 'interest' | 'challenge' | 'mentorship';
export type GroupPrivacy = 'public' | 'private' | 'invite-only';

export interface Group {
  id: string;
  name: string;
  description: string;
  type: GroupType;
  privacy: GroupPrivacy;
  category: string;
  tags: string[];
  memberCount: number;
  maxMembers?: number;
  level: number;
  xpReward: number;
  isMember: boolean;
  isAdmin: boolean;
  isModerator: boolean;
  avatar?: string;
  banner?: string;
  rules: string[];
  challenges: string[]; // Challenge IDs
  createdAt: Date;
  updatedAt: Date;
}

export interface GroupMember {
  id: string;
  userId: string;
  groupId: string;
  role: 'admin' | 'moderator' | 'member';
  joinedAt: Date;
  contributionXP: number;
  lastActive: Date;
}

export interface GroupPost {
  id: string;
  groupId: string;
  authorId: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'link' | 'achievement';
  attachments?: string[];
  likes: number;
  comments: number;
  createdAt: Date;
}

// YouTube Integration Types
export interface YouTubeContent {
  id: string;
  title: string;
  description: string;
  youtubeId: string;
  thumbnail: string;
  duration: number; // in seconds
  category: 'education' | 'motivation' | 'tutorial' | 'lecture' | 'interview' | 'documentary';
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  xpReward: number;
  watched: boolean;
  watchProgress: number; // percentage
  rating: number;
  views: number;
  likes: number;
  instructor: string;
  playlist?: string;
  relatedContent: string[];
  createdAt: Date;
}

export interface YouTubePlaylist {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoCount: number;
  totalDuration: number;
  category: string;
  xpReward: number;
  completed: boolean;
  videos: YouTubeContent[];
  createdAt: Date;
}

// Enhanced Achievement System
export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'learning' | 'social' | 'habits' | 'challenges' | 'special';
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  icon: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: Date;
  progress?: {
    current: number;
    target: number;
    percentage: number;
  };
  requirements: AchievementRequirement[];
  rewards: AchievementReward[];
  createdAt: Date;
}

export interface AchievementRequirement {
  type: 'xp' | 'streak' | 'completion' | 'social' | 'challenge';
  target: number;
  description: string;
  progress: number;
}

export interface AchievementReward {
  type: 'xp' | 'badge' | 'title' | 'access' | 'item';
  value: string | number;
  description: string;
}

// Enhanced Habit System
export interface Habit {
  id: string;
  title: string;
  description: string;
  category: 'learning' | 'health' | 'productivity' | 'mindfulness' | 'social';
  frequency: 'daily' | 'weekly' | 'monthly';
  target: number;
  unit: string; // 'minutes', 'times', 'pages', etc.
  xpReward: number;
  streak: number;
  longestStreak: number;
  totalCompletions: number;
  isActive: boolean;
  reminderTime?: string; // HH:MM format
  reminderDays?: number[]; // 0-6 for days of week
  createdAt: Date;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: Date;
  completed: boolean;
  value?: number; // actual value achieved
  notes?: string;
  xpEarned: number;
}

// Enhanced Social Features
export interface Friend {
  id: string;
  userId: string;
  name: string;
  username: string;
  avatar?: string;
  level: number;
  xp: number;
  status: 'online' | 'offline' | 'away' | 'busy';
  lastActive: Date;
  mutualFriends: number;
  achievements: number;
  isOnline: boolean;
  recentActivity: string;
  friendshipStatus: 'pending' | 'accepted' | 'blocked';
  createdAt: Date;
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  message?: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
}

// Stellar Nexus Types
export type StellarLevel = 'ignition' | 'insight' | 'transformation' | 'godmode';

export interface VideoNode {
  id: string;
  title: string;
  youtubeId: string;
  description: string;
  constellationId: string;
  xpRequired: number;
  xpReward: number;
  duration: number; // in seconds
  watched: boolean;
  createdAt: Date;
}

export interface Constellation {
  id: string;
  name: string;
  description: string;
  familyId: string;
  nodes: VideoNode[];
  color: string;
  position: { x: number; y: number };
}

export interface ConstellationFamily {
  id: string;
  name: string;
  description: string;
  level: StellarLevel;
  constellations: Constellation[];
  icon: string;
  color: string;
}

export interface StellarLevelData {
  id: StellarLevel;
  name: string;
  description: string;
  xpRequired: number;
  families: ConstellationFamily[];
  unlocked: boolean;
}

// XP and Progression Types
export interface XPRewards {
  lesson: number;
  quiz: number;
  chapter: number;
  course: number;
  videoNode: number;
  habitCompletion: number;
  challengeCompletion: number;
  taskCompletion: number;
  achievementUnlock: number;
  socialInteraction: number;
  streakBonus: number;
}

export interface UserProgress {
  totalXP: number;
  currentLevel: StellarLevel;
  unlockedFeatures: AppFeature[];
  coursesEnrolled: string[];
  coursesCompleted: string[];
  chaptersCompleted: string[];
  lessonsCompleted: string[];
  quizzesCompleted: string[];
  videosWatched: string[];
  challengesCompleted: string[];
  tasksCompleted: string[];
  achievementsUnlocked: string[];
  dailyStreak: number;
  longestStreak: number;
  lastActivityDate: Date;
  levelProgress: {
    current: number;
    next: number;
    percentage: number;
  };
}

export type AppFeature = 
  | 'habits'
  | 'courses' 
  | 'stellar-map'
  | 'leaderboard'
  | 'social'
  | 'library'
  | 'analytics'
  | 'master-hub'
  | 'veilkeeper-ai'
  | 'challenges'
  | 'tasks'
  | 'groups'
  | 'youtube'
  | 'achievements';

export interface DailyQuest {
  id: string;
  type: 'habit' | 'lesson' | 'video' | 'quiz' | 'challenge' | 'task' | 'social';
  title: string;
  description: string;
  target: number;
  progress: number;
  xpReward: number;
  completed: boolean;
  date: Date;
}

// Role-based permissions
export type UserRole = 'user' | 'ambassador' | 'master' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  progress: UserProgress;
  avatar?: string;
  bio?: string;
  location?: string;
  website?: string;
  socialLinks?: {
    twitter?: string;
    linkedin?: string;
    github?: string;
  };
  preferences: {
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
    privacy: {
      profileVisibility: 'public' | 'friends' | 'private';
      showProgress: boolean;
      showAchievements: boolean;
    };
    theme: 'light' | 'dark' | 'system';
    language: string;
    timezone: string;
  };
  stats: {
    totalLearningTime: number; // in minutes
    coursesCompleted: number;
    achievementsUnlocked: number;
    friendsCount: number;
    groupsJoined: number;
    challengesWon: number;
  };
  joinedAt: Date;
  lastActive: Date;
}

// Notification System
export type NotificationType = 'achievement' | 'challenge' | 'friend' | 'group' | 'reminder' | 'system';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  actionText?: string;
  data?: Record<string, any>;
  createdAt: Date;
}

// Search and Discovery
export interface SearchResult {
  id: string;
  type: 'course' | 'lesson' | 'video' | 'challenge' | 'task' | 'group' | 'user';
  title: string;
  description: string;
  thumbnail?: string;
  relevance: number;
  tags: string[];
  createdAt: Date;
}

// Analytics and Insights
export interface LearningAnalytics {
  dailyProgress: {
    date: string;
    xpEarned: number;
    timeSpent: number;
    activitiesCompleted: number;
  }[];
  weeklyStats: {
    week: string;
    totalXP: number;
    averageTimePerDay: number;
    streakDays: number;
    challengesCompleted: number;
  }[];
  monthlyInsights: {
    month: string;
    totalXP: number;
    levelUps: number;
    achievementsUnlocked: number;
    mostActiveCategory: string;
  }[];
  categoryBreakdown: {
    category: string;
    timeSpent: number;
    xpEarned: number;
    activitiesCompleted: number;
  }[];
}

export interface VideoPost {
  id: string;
  title: string;
  description: string;
  youtubeUrl: string;
  youtubeId: string;
  thumbnail: string;
  duration: number;
  familyAlias: string;
  constellation: string;
  subnode: string;
  tags: string[];
  xpReward: number;
  difficulty: string;
  language: string;
  isPublished: boolean;
  scheduledDate?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  completedBy?: string[]; // Array of user IDs who completed the video
}

export interface Post {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  post_type: 'article' | 'video' | 'image' | 'tutorial';
  video_url?: string;
  image_url?: string;
  tags: string[];
  is_published: boolean;
  featured: boolean;
  user_id: string;
  is_public: boolean;
  // Stellar Nexus fields
  difficulty: number; // 0-10 scale
  constellation_family?: string;
  constellation?: string;
  level: 'Ignition' | 'Insight' | 'Transformation';
  // Video-specific fields
  xp_reward: number; // XP reward for video completion (1-1000)
  youtube_id?: string; // Extracted YouTube video ID
  created_at: string;
  updated_at: string;
}