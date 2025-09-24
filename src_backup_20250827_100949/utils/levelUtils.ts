// src/utils/levelUtils.ts
import { levelProgression, LevelTier } from '../data/levelProgression';

/**
 * Calculates the user's current level based on their total XP.
 * @param xp The user's total experience points.
 * @returns The corresponding LevelTier object (level, title, xpThreshold).
 */
export const calculateLevelFromXp = (xp: number): LevelTier => {
  // Default to the first level in case of 0 XP or other issues
  let currentLevel: LevelTier = levelProgression[0];

  // The levelProgression array must be sorted by xpThreshold ascending.
  for (const tier of levelProgression) {
    if (xp >= tier.xpThreshold) {
      currentLevel = tier;
    } else {
      // Since the array is sorted, we can stop once we pass the user's XP
      break;
    }
  }
  return currentLevel;
};

/**
 * Calculates the progress towards the next level.
 * @param xp The user's total experience points.
 * @returns Object containing current level, next level, progress percentage, and XP needed.
 */
export const calculateLevelProgress = (xp: number) => {
  const currentLevel = calculateLevelFromXp(xp);
  const currentLevelIndex = levelProgression.findIndex(tier => tier.level === currentLevel.level);
  
  // Check if there's a next level
  const nextLevel = currentLevelIndex < levelProgression.length - 1 
    ? levelProgression[currentLevelIndex + 1] 
    : null;

  if (!nextLevel) {
    // User is at max level
    return {
      currentLevel,
      nextLevel: null,
      progressPercentage: 100,
      xpForCurrentLevel: currentLevel.xpThreshold,
      xpForNextLevel: currentLevel.xpThreshold,
      xpNeeded: 0,
      xpInCurrentLevel: xp - currentLevel.xpThreshold
    };
  }

  const xpForCurrentLevel = currentLevel.xpThreshold;
  const xpForNextLevel = nextLevel.xpThreshold;
  const xpInCurrentLevel = xp - xpForCurrentLevel;
  const xpNeededForNext = xpForNextLevel - xpForCurrentLevel;
  const progressPercentage = Math.min(100, (xpInCurrentLevel / xpNeededForNext) * 100);

  return {
    currentLevel,
    nextLevel,
    progressPercentage: Math.round(progressPercentage * 100) / 100, // Round to 2 decimal places
    xpForCurrentLevel,
    xpForNextLevel,
    xpNeeded: Math.max(0, xpForNextLevel - xp),
    xpInCurrentLevel
  };
};

/**
 * Gets a motivational message based on the user's level progress.
 * @param xp The user's total experience points.
 * @returns A motivational message string.
 */
export const getLevelMotivationMessage = (xp: number): string => {
  const progress = calculateLevelProgress(xp);
  
  if (!progress.nextLevel) {
    return "🌟 You've reached the pinnacle! You are The Human Catalyst!";
  }

  const { progressPercentage, xpNeeded } = progress;

  if (progressPercentage >= 90) {
    return `🔥 So close! Only ${xpNeeded.toLocaleString()} XP until you become ${progress.nextLevel.title}!`;
  } else if (progressPercentage >= 75) {
    return `⚡ You're on fire! ${xpNeeded.toLocaleString()} XP to reach ${progress.nextLevel.title}!`;
  } else if (progressPercentage >= 50) {
    return `💪 Great progress! ${xpNeeded.toLocaleString()} XP until your next evolution!`;
  } else if (progressPercentage >= 25) {
    return `🚀 Building momentum! Keep going to unlock ${progress.nextLevel.title}!`;
  } else {
    return `✨ Every journey begins with a single step. ${xpNeeded.toLocaleString()} XP to your next level!`;
  }
};
