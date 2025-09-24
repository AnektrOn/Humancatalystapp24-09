export interface LevelTier {
  level: number;
  title: string;
  xpThreshold: number;
}

export const levelProgression: LevelTier[] = [
  { level: 0, title: 'Uninitiated', xpThreshold: 0 },
  { level: 1, title: 'Spark of Inquiry', xpThreshold: 1000 },
  { level: 2, title: 'Seeker of Fragments', xpThreshold: 2500 },
  { level: 3, title: 'Mindful Observer', xpThreshold: 4500 },
  { level: 4, title: 'Newborn Awakened', xpThreshold: 7000 },
  { level: 5, title: 'Stellar Apprentice', xpThreshold: 10000 },
  { level: 6, title: 'Acolyte of Insight', xpThreshold: 13500 },
  { level: 7, title: 'Thought Collector', xpThreshold: 17500 },
  { level: 8, title: 'Habit Architect', xpThreshold: 22000 },
  { level: 9, title: 'Pattern Weaver', xpThreshold: 27000 },
  { level: 10, title: 'Nexus Initiate', xpThreshold: 33000 },
  { level: 11, title: 'Thought Catalyst', xpThreshold: 40000 },
  { level: 12, title: 'Mind Sculptor', xpThreshold: 48000 },
  { level: 13, title: 'Stellar Cartographer', xpThreshold: 57000 },
  { level: 14, title: 'Knowledge Engineer', xpThreshold: 67000 },
  { level: 15, title: 'Guardian of Lore', xpThreshold: 78000 },
  { level: 16, title: 'Will Shaper', xpThreshold: 90000 },
  { level: 17, title: 'Reality Prober', xpThreshold: 103000 },
  { level: 18, title: 'Insight Forger', xpThreshold: 117000 },
  { level: 19, title: 'Nexus Adept', xpThreshold: 132000 },
  { level: 20, title: 'Cosmic Shaper', xpThreshold: 150000 },
  { level: 21, title: 'Star-Treader', xpThreshold: 170000 },
  { level: 22, title: 'Celestial Pilgrim', xpThreshold: 192000 },
  { level: 23, title: 'Ethereal Conduit', xpThreshold: 215000 },
  { level: 24, title: 'Oracle of the Nexus', xpThreshold: 240000 },
  { level: 25, title: 'Ascendant', xpThreshold: 270000 },
  { level: 26, title: 'Master of Whispers', xpThreshold: 300000 },
  { level: 27, title: 'Dream Architect', xpThreshold: 335000 },
  { level: 28, title: 'Void Navigator', xpThreshold: 370000 },
  { level: 29, title: 'Stellar Sage', xpThreshold: 410000 },
  { level: 30, title: 'Transcendent', xpThreshold: 450000 },
  { level: 31, title: 'Echo of Infinity', xpThreshold: 500000 },
  { level: 32, title: 'Weaver of Fates', xpThreshold: 555000 },
  { level: 33, title: 'Cosmic Sovereign', xpThreshold: 615000 },
  { level: 34, title: 'Celestial Forgemaster', xpThreshold: 680000 },
  { level: 35, title: 'Keeper of Paradox', xpThreshold: 750000 },
  { level: 36, title: 'Galactic Chronicler', xpThreshold: 825000 },
  { level: 37, title: 'Master of Constants', xpThreshold: 905000 },
  { level: 38, title: 'Void Theorist', xpThreshold: 1000000 },
  { level: 39, title: 'Nexus Embodied', xpThreshold: 1100000 },
  { level: 40, title: 'Beacon of Insight', xpThreshold: 1250000 },
  { level: 41, title: 'The Prime Catalyst', xpThreshold: 1400000 },
  { level: 42, title: 'Architect of Reality', xpThreshold: 1560000 },
  { level: 43, title: 'Unbound', xpThreshold: 1730000 },
  { level: 44, title: 'Living Constellation', xpThreshold: 1910000 },
  { level: 45, title: 'The Penultimate', xpThreshold: 2100000 },
  { level: 46, title: 'Harbinger of Dawn', xpThreshold: 2300000 },
  { level: 47, title: 'Glimpse of Godhood', xpThreshold: 2550000 },
  { level: 48, title: 'The Infinite Mind', xpThreshold: 2800000 },
  { level: 49, title: 'Master of the Echo', xpThreshold: 3100000 },
  { level: 50, title: 'The Human Catalyst', xpThreshold: 3500000 },
];

/**
 * Get the user's level and title based on their total XP
 */
export function getUserLevel(totalXP: number): LevelTier {
  // Find the highest level the user has achieved
  let userLevel = levelProgression[0]; // Default to level 0
  
  for (const tier of levelProgression) {
    if (totalXP >= tier.xpThreshold) {
      userLevel = tier;
    } else {
      break;
    }
  }
  
  return userLevel;
}

/**
 * Get the next level and XP needed to reach it
 */
export function getNextLevel(totalXP: number): { nextLevel: LevelTier | null; xpNeeded: number } {
  const currentLevel = getUserLevel(totalXP);
  const currentLevelIndex = levelProgression.findIndex(tier => tier.level === currentLevel.level);
  
  if (currentLevelIndex < levelProgression.length - 1) {
    const nextLevel = levelProgression[currentLevelIndex + 1];
    const xpNeeded = nextLevel.xpThreshold - totalXP;
    return { nextLevel, xpNeeded };
  }
  
  // User is at max level
  return { nextLevel: null, xpNeeded: 0 };
}

/**
 * Get progress percentage to next level
 */
export function getLevelProgress(totalXP: number): number {
  const currentLevel = getUserLevel(totalXP);
  const { nextLevel } = getNextLevel(totalXP);
  
  if (!nextLevel) {
    return 100; // Max level reached
  }
  
  const currentThreshold = currentLevel.xpThreshold;
  const nextThreshold = nextLevel.xpThreshold;
  const progressInCurrentLevel = totalXP - currentThreshold;
  const totalXPNeededForLevel = nextThreshold - currentThreshold;
  
  return Math.min(100, (progressInCurrentLevel / totalXPNeededForLevel) * 100);
}
