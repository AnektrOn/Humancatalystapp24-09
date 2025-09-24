import { AccessControlConfig } from '@/types/accessControl';

export const defaultAccessControlConfig: AccessControlConfig = {
  // Feature access by tier
  tierAccess: {
    free: {
      dashboard: true,
      habits: true,
      courses: false,
      social: false,
      analytics: false,
      progressMap: false,
      stellarNexus: false,
      masterHub: false,
      leaderboard: false,
      achievements: false,
      challenges: false,
      tasks: false,
      resources: false,
      quizzes: false,
      youtube: false,
      profile: true,
      settings: true,
      admin: false,
    },
    subscription: {
      dashboard: true,
      habits: true,
      courses: true, // Unlocked by default
      social: false, // Requires XP
      analytics: false, // Requires XP
      progressMap: false, // Requires XP
      stellarNexus: true, // Unlocked by default
      masterHub: false, // Requires XP
      leaderboard: false, // Requires XP
      achievements: false, // Requires XP
      challenges: false, // Requires XP
      tasks: false, // Requires XP
      resources: false, // Requires XP
      quizzes: false, // Requires XP
      youtube: false, // Requires XP
      profile: true,
      settings: true,
      admin: false,
    },
    master: {
      dashboard: true,
      habits: true,
      courses: true,
      social: true,
      analytics: true,
      progressMap: true,
      stellarNexus: true,
      masterHub: true,
      leaderboard: true,
      achievements: true,
      challenges: true,
      tasks: true,
      resources: true,
      quizzes: true,
      youtube: true,
      profile: true,
      settings: true,
      admin: false,
    },
    ambassador: {
      dashboard: true,
      habits: true,
      courses: true,
      social: true,
      analytics: true,
      progressMap: true,
      stellarNexus: true,
      masterHub: true,
      leaderboard: true,
      achievements: true,
      challenges: true,
      tasks: true,
      resources: true,
      quizzes: true,
      youtube: true,
      profile: true,
      settings: true,
      admin: false,
    },
    admin: {
      dashboard: true,
      habits: true,
      courses: true,
      social: true,
      analytics: true,
      progressMap: true,
      stellarNexus: true,
      masterHub: true,
      leaderboard: true,
      achievements: true,
      challenges: true,
      tasks: true,
      resources: true,
      quizzes: true,
      youtube: true,
      profile: true,
      settings: true,
      admin: true,
    },
  },

  // Affiliate system
  affiliateLimits: {
    free: {
      baseLinks: 5,
      xpMultiplier: 0, // No additional links for free users
    },
    subscription: {
      baseLinks: 100,
      xpMultiplier: 2, // 2 additional links per XP level
    },
    master: {
      baseLinks: 300,
      xpMultiplier: 5, // 5 additional links per XP level
    },
    ambassador: {
      baseLinks: 300,
      xpMultiplier: 5, // 5 additional links per XP level
    },
    admin: {
      baseLinks: 1000,
      xpMultiplier: 10, // 10 additional links per XP level
    },
  },

  // Commission rates (25% for all tiers as specified)
  commissionRates: {
    free: 25,
    subscription: 25,
    master: 25,
    ambassador: 25,
    admin: 25,
  },

  // Feature unlock costs (in points) - for free users
  featureUnlockCosts: {
    courses: 500,
    social: 300,
    analytics: 400,
    progressMap: 600,
    stellarNexus: 1000,
    masterHub: 800,
    leaderboard: 200,
    achievements: 150,
    challenges: 250,
    tasks: 100,
    resources: 350,
    quizzes: 200,
    youtube: 150,
  },

  // XP thresholds for feature unlocking (subscription tier)
  xpThresholds: {
    courses: 100,
    social: 50,
    analytics: 200,
    progressMap: 500,
    stellarNexus: 1000,
    masterHub: 750,
    leaderboard: 25,
    achievements: 10,
    challenges: 75,
    tasks: 25,
    resources: 150,
    quizzes: 100,
    youtube: 50,
  },

  // Creator limits (master/ambassador)
  creatorLimits: {
    free: {
      coursesPerMonth: 0,
      postsPerDay: 0,
      habitsPerWeek: 0,
      groupsPerMonth: 0,
    },
    subscription: {
      coursesPerMonth: 0,
      postsPerDay: 0,
      habitsPerWeek: 0,
      groupsPerMonth: 0,
    },
    master: {
      coursesPerMonth: 5,
      postsPerDay: 10,
      habitsPerWeek: 20,
      groupsPerMonth: 3,
    },
    ambassador: {
      coursesPerMonth: 10,
      postsPerDay: 20,
      habitsPerWeek: 50,
      groupsPerMonth: 5,
    },
    admin: {
      coursesPerMonth: 999,
      postsPerDay: 999,
      habitsPerWeek: 999,
      groupsPerMonth: 999,
    },
  },
}; 