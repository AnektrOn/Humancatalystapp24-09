// XP Reward System based on difficulty levels
// Maps difficulty (0-10) to specific XP rewards

export const DIFFICULTY_NAMES = {
  0: 'Blind',
  1: 'Blurred', 
  2: 'Fuzzy',
  3: 'Glimpses',
  4: 'Focused',
  5: 'Clear',
  6: 'Zoomed-in',
  7: '3D',
  8: 'Eagle-eyed',
  9: 'Multi-layered',
  10: 'X-Ray-Clarity'
} as const;

export const XP_REWARDS = {
  0: 50,    // Blind
  1: 145,   // Blurred
  2: 240,   // Fuzzy
  3: 335,   // Glimpses
  4: 430,   // Focused
  5: 525,   // Clear
  6: 620,   // Zoomed-in
  7: 715,   // 3D
  8: 810,   // Eagle-eyed
  9: 905,   // Multi-layered
  10: 1000  // X-Ray-Clarity
} as const;

export type DifficultyLevel = keyof typeof XP_REWARDS;
export type DifficultyName = typeof DIFFICULTY_NAMES[DifficultyLevel];

/**
 * Get XP reward for a given difficulty level
 */
export function getXPReward(difficulty: number): number {
  const clampedDifficulty = Math.max(0, Math.min(10, Math.round(difficulty)));
  return XP_REWARDS[clampedDifficulty as DifficultyLevel] || 50;
}

/**
 * Get difficulty name for a given difficulty level
 */
export function getDifficultyName(difficulty: number): DifficultyName {
  const clampedDifficulty = Math.max(0, Math.min(10, Math.round(difficulty)));
  return DIFFICULTY_NAMES[clampedDifficulty as DifficultyLevel] || 'Blind';
}

/**
 * Get all difficulty levels with their names and XP rewards
 */
export function getAllDifficultyLevels(): Array<{
  level: DifficultyLevel;
  name: DifficultyName;
  xp: number;
}> {
  return Object.keys(XP_REWARDS).map(level => ({
    level: parseInt(level) as DifficultyLevel,
    name: DIFFICULTY_NAMES[parseInt(level) as DifficultyLevel],
    xp: XP_REWARDS[parseInt(level) as DifficultyLevel]
  }));
}

/**
 * Validate if a difficulty level is valid
 */
export function isValidDifficulty(difficulty: number): boolean {
  return difficulty >= 0 && difficulty <= 10 && Number.isInteger(difficulty);
} 