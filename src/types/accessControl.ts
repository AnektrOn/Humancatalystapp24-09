export type UserTier = 'free' | 'subscription' | 'master' | 'ambassador' | 'admin';

export interface AccessControlConfig {
  // Feature access by tier
  tierAccess: {
    [key in UserTier]: {
      dashboard: boolean;
      habits: boolean;
      courses: boolean;
      social: boolean;
      analytics: boolean;
      progressMap: boolean;
      stellarNexus: boolean;
      masterHub: boolean;
      leaderboard: boolean;
      achievements: boolean;
      challenges: boolean;
      tasks: boolean;
      resources: boolean;
      quizzes: boolean;
      youtube: boolean;
      profile: boolean;
      settings: boolean;
      admin: boolean;
    };
  };
  
  // Affiliate system
  affiliateLimits: {
    [key in UserTier]: {
      baseLinks: number;
      xpMultiplier: number; // Additional links per XP level
    };
  };
  
  // Commission rates
  commissionRates: {
    [key in UserTier]: number; // Percentage commission
  };
  
  // Feature unlock costs (in points)
  featureUnlockCosts: {
    courses: number;
    social: number;
    analytics: number;
    progressMap: number;
    stellarNexus: number;
    masterHub: number;
    leaderboard: number;
    achievements: number;
    challenges: number;
    tasks: number;
    resources: number;
    quizzes: number;
    youtube: number;
  };
  
  // XP thresholds for feature unlocking (subscription tier)
  xpThresholds: {
    courses: number;
    social: number;
    analytics: number;
    progressMap: number;
    stellarNexus: number;
    masterHub: number;
    leaderboard: number;
    achievements: number;
    challenges: number;
    tasks: number;
    resources: number;
    quizzes: number;
    youtube: number;
  };
  
  // Creator limits (master/ambassador)
  creatorLimits: {
    [key in UserTier]: {
      coursesPerMonth: number;
      postsPerDay: number;
      habitsPerWeek: number;
      groupsPerMonth: number;
    };
  };
}

export interface UserAccessState {
  tier: UserTier;
  xp: number;
  points: number;
  affiliateLinks: number;
  unlockedFeatures: string[];
  creatorLimits: {
    coursesCreated: number;
    postsCreated: number;
    habitsCreated: number;
    groupsCreated: number;
  };
}

export interface FeatureLockInfo {
  isLocked: boolean;
  requiredTier?: UserTier;
  requiredXP?: number;
  requiredPoints?: number;
  unlockMessage: string;
} 