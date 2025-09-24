// Types for the habit tracking system
export interface Habit {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  streak: number;
  completedToday: boolean;
  totalCompleted: number;
  createdAt: Date;
}

export interface UserStats {
  level: number;
  xp: number;
  xpToNext: number;
  totalHabits: number;
  completedToday: number;
  longestStreak: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: Date;
}
