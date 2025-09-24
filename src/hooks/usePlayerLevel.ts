import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@supabase/supabase-js';
import { getUserLevel, getNextLevel, getLevelProgress } from '@/data/levelProgression';

interface PlayerLevelData {
  level: number;
  title: string;
  totalXP: number;
  progressPercentage: number;
  nextLevel: any;
  xpNeeded: number;
  isMaxLevel: boolean;
}

interface UsePlayerLevelReturn {
  playerLevel: PlayerLevelData | null;
  loading: boolean;
  error: string | null;
  refreshLevel: () => Promise<void>;
  triggerLevelUpdate: () => Promise<void>;
}

export const usePlayerLevel = (user?: User | null): UsePlayerLevelReturn => {
  const [playerLevel, setPlayerLevel] = useState<PlayerLevelData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPlayerLevel = async () => {
    if (!user?.id) {
      setPlayerLevel(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch user profile data including level and title
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('level, title')
        .eq('id', user.id)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        setError('Failed to fetch user profile');
        return;
      }

      // Fetch user XP data
      const { data: progressData, error: progressError } = await supabase
        .from('user_progress')
        .select('total_xp')
        .eq('user_id', user.id)
        .single();

      if (progressError && progressError.code !== 'PGRST116') {
        console.error('Error fetching user progress:', progressError);
        setError('Failed to fetch user progress');
        return;
      }

      const totalXP = progressData?.total_xp || 0;
      const level = profile?.level || 0;
      const title = profile?.title || 'Uninitiated';

      // Calculate additional level data
      const progressPercentage = getLevelProgress(totalXP);
      const { nextLevel, xpNeeded } = getNextLevel(totalXP);
      const isMaxLevel = nextLevel === null;

      setPlayerLevel({
        level,
        title,
        totalXP,
        progressPercentage,
        nextLevel,
        xpNeeded,
        isMaxLevel
      });

    } catch (err) {
      console.error('Error in fetchPlayerLevel:', err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const triggerLevelUpdate = async () => {
    if (!user?.id) return;

    try {
      // Call the database function to manually update the user's level
      const { error } = await supabase.rpc('update_my_level');
      
      if (error) {
        console.error('Error triggering level update:', error);
        throw error;
      }

      // Refresh the data after update
      await fetchPlayerLevel();
    } catch (err) {
      console.error('Error in triggerLevelUpdate:', err);
      setError('Failed to update level');
    }
  };

  useEffect(() => {
    fetchPlayerLevel();
  }, [user?.id]);

  return {
    playerLevel,
    loading,
    error,
    refreshLevel: fetchPlayerLevel,
    triggerLevelUpdate
  };
};
