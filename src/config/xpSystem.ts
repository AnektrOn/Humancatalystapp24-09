import { XPRewards, StellarLevel, AppFeature, StellarLevelData } from '@/types/elearning';

// XP Reward Scale (lessons < quiz < chapter < course)
export const XP_REWARDS: XPRewards = {
  lesson: 50,
  quiz: 75,
  chapter: 200,
  course: 500,
  videoNode: 25,
  habitCompletion: 10,
  challengeCompletion: 150,
  taskCompletion: 30,
  achievementUnlock: 100,
  socialInteraction: 5,
  streakBonus: 25,
};

// Stellar Level Configuration
export const STELLAR_LEVELS: Record<StellarLevel, StellarLevelData> = {
  ignition: {
    id: 'ignition',
    name: 'Ignition',
    description: 'The spark begins your journey',
    xpRequired: 0,
    families: [],
    unlocked: true,
  },
  insight: {
    id: 'insight',
    name: 'Insight',
    description: 'Understanding illuminates the path',
    xpRequired: 2000,
    families: [],
    unlocked: false,
  },
  transformation: {
    id: 'transformation',
    name: 'Transformation',
    description: 'Change reshapes your reality',
    xpRequired: 5000,
    families: [],
    unlocked: false,
  },
  godmode: {
    id: 'godmode',
    name: 'God Mode',
    description: 'Transcendence achieved',
    xpRequired: 10000,
    families: [],
    unlocked: false,
  },
};

// Feature Unlock Thresholds - ALL UNLOCKED FOR TESTING
export const FEATURE_UNLOCK_THRESHOLDS: Record<AppFeature, number> = {
  'habits': 0,
  'courses': 0,
  'stellar-map': 0,
  'leaderboard': 0,
  'social': 0,
  'library': 0,
  'analytics': 0,
  'master-hub': 0,
  'veilkeeper-ai': 0,
  'challenges': 0,
  'tasks': 0,
  'groups': 0,
  'youtube': 0,
  'achievements': 0,
};

// Helper functions
export const calculateUserLevel = (totalXP: number): StellarLevel => {
  if (totalXP >= STELLAR_LEVELS.godmode.xpRequired) return 'godmode';
  if (totalXP >= STELLAR_LEVELS.transformation.xpRequired) return 'transformation';
  if (totalXP >= STELLAR_LEVELS.insight.xpRequired) return 'insight';
  return 'ignition';
};

export const getUnlockedFeatures = (totalXP: number): AppFeature[] => {
  return Object.entries(FEATURE_UNLOCK_THRESHOLDS)
    .filter(([_, threshold]) => totalXP >= threshold)
    .map(([feature, _]) => feature as AppFeature);
};

export const getNextLevelXP = (currentXP: number): { level: StellarLevel; xpNeeded: number } | null => {
  const levels = Object.values(STELLAR_LEVELS).sort((a, b) => a.xpRequired - b.xpRequired);
  const nextLevel = levels.find(level => level.xpRequired > currentXP);
  
  if (!nextLevel) return null;
  
  return {
    level: nextLevel.id,
    xpNeeded: nextLevel.xpRequired - currentXP,
  };
};

export const getLevelProgress = (currentXP: number): { progress: number; currentLevel: StellarLevel } => {
  const currentLevel = calculateUserLevel(currentXP);
  const currentLevelData = STELLAR_LEVELS[currentLevel];
  const nextLevel = getNextLevelXP(currentXP);
  
  if (!nextLevel) {
    return { progress: 100, currentLevel };
  }
  
  const levelStartXP = currentLevelData.xpRequired;
  const levelEndXP = levelStartXP + nextLevel.xpNeeded + (currentXP - levelStartXP);
  const progress = ((currentXP - levelStartXP) / (levelEndXP - levelStartXP)) * 100;
  
  return { progress: Math.max(0, Math.min(100, progress)), currentLevel };
};