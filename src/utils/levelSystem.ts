// ========================================
// LEVEL SYSTEM UTILITIES
// ========================================
// Now uses database table for level thresholds and analytics

import { supabase } from '@/integrations/supabase/client';

export interface LevelInfo {
  level: number;
  title: string;
  xp_threshold: number;
}

export interface LevelProgress {
  current_level: number;
  current_title: string;
  progress_xp: number;
  progress_percentage: number;
  next_level: number;
  next_title: string;
  xp_to_next: number;
}

export interface LevelAnalytics {
  level: number;
  title: string;
  xp_threshold: number;
  user_count: number;
  percentage_of_users: number;
}

/**
 * Get level information from database based on XP
 */
export async function getLevelFromXp(totalXp: number): Promise<LevelInfo | null> {
  try {
    const { data, error } = await supabase
      .rpc('get_level_from_xp', { user_xp: totalXp });

    if (error) {
      console.error('Error getting level from XP:', error);
      return null;
    }

    return data?.[0] || null;
  } catch (error) {
    console.error('Error in getLevelFromXp:', error);
    return null;
  }
}

/**
 * Get level progress from database
 */
export async function getLevelProgress(totalXp: number): Promise<LevelProgress | null> {
  try {
    const { data, error } = await supabase
      .rpc('get_level_progress', { user_xp: totalXp });

    if (error) {
      console.error('Error getting level progress:', error);
      return null;
    }

    return data?.[0] || null;
  } catch (error) {
    console.error('Error in getLevelProgress:', error);
    return null;
  }
}

/**
 * Get all level thresholds from database
 */
export async function getAllLevelThresholds(): Promise<LevelInfo[]> {
  try {
    const { data, error } = await supabase
      .from('level_thresholds')
      .select('*')
      .order('level');

    if (error) {
      console.error('Error getting level thresholds:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error in getAllLevelThresholds:', error);
    return [];
  }
}

/**
 * Get level analytics (user distribution across levels)
 */
export async function getLevelAnalytics(): Promise<LevelAnalytics[]> {
  try {
    const { data, error } = await supabase
      .from('level_analytics')
      .select('*')
      .order('level');

    if (error) {
      console.error('Error getting level analytics:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error in getLevelAnalytics:', error);
    return [];
  }
}

/**
 * Get level color based on level
 */
export function getLevelColor(level: number): string {
  if (level <= 5) return 'text-blue-600';
  if (level <= 10) return 'text-green-600';
  if (level <= 15) return 'text-purple-600';
  if (level <= 20) return 'text-orange-600';
  return 'text-red-600';
}

/**
 * Get level badge variant based on level
 */
export function getLevelBadgeVariant(level: number): "default" | "secondary" | "destructive" | "outline" {
  if (level <= 5) return 'default';
  if (level <= 10) return 'secondary';
  if (level <= 15) return 'outline';
  return 'destructive';
}

/**
 * Format XP with proper separators
 */
export function formatXp(xp: number): string {
  return xp.toLocaleString();
}

/**
 * Get certification levels
 */
export function getCertificationLevels(): LevelInfo[] {
  return LEVEL_THRESHOLDS.filter(level => level.isCertification);
}
