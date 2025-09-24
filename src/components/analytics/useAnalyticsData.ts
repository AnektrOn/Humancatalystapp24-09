import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUserProgress } from '@/hooks/useUserProgress';

interface AnalyticsData {
  userData: any;
  weeklyData: any;
  videoStats: any;
  timeBasedStats: any[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

interface UseAnalyticsDataOptions {
  includeVideoStats?: boolean;
  includeWeeklyData?: boolean;
  includeUserData?: boolean;
}

export const useAnalyticsData = (options: UseAnalyticsDataOptions = {}): AnalyticsData => {
  const {
    includeVideoStats = false,
    includeWeeklyData = false,
    includeUserData = false
  } = options;

  const { progress } = useUserProgress();
  const [userData, setUserData] = useState<any>(null);
  const [weeklyData, setWeeklyData] = useState<any>(null);
  const [videoStats, setVideoStats] = useState<any>(null);
  const [timeBasedStats, setTimeBasedStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const promises: Promise<any>[] = [];

      if (includeUserData) {
        // Import dynamically to avoid circular dependencies
        const { getAllUserData } = await import('@/utils/simpleDatabase');
        promises.push(getAllUserData().then(data => ({ type: 'userData', data })));
      }

      if (includeWeeklyData) {
        // Import dynamically to avoid circular dependencies
        const { getWeeklyStudyAnalytics } = await import('@/utils/simpleDatabase');
        promises.push(getWeeklyStudyAnalytics().then(data => ({ type: 'weeklyData', data })));
      }

      if (includeVideoStats) {
        // Import dynamically to avoid circular dependencies
        const { videoStatsService } = await import('@/services/videoStatsService');
        promises.push(
          videoStatsService.getVideoStats().then(data => ({ type: 'videoStats', data })),
          videoStatsService.getTimeBasedStats('total').then(data => ({ type: 'timeBasedStats', data }))
        );
      }

      const results = await Promise.all(promises);

      results.forEach(result => {
        switch (result.type) {
          case 'userData':
            setUserData(result.data);
            break;
          case 'weeklyData':
            setWeeklyData(result.data);
            break;
          case 'videoStats':
            setVideoStats(result.data);
            break;
          case 'timeBasedStats':
            setTimeBasedStats(result.data);
            break;
        }
      });

    } catch (err) {
      console.error('Error loading analytics data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [includeVideoStats, includeWeeklyData, includeUserData]);

  const refresh = async () => {
    await loadData();
  };

  return {
    userData,
    weeklyData,
    videoStats,
    timeBasedStats,
    loading,
    error,
    refresh
  };
};

// Specialized hooks for different use cases
export const useDashboardData = () => {
  return useAnalyticsData({
    includeUserData: true,
    includeWeeklyData: true
  });
};

export const useVideoAnalytics = () => {
  return useAnalyticsData({
    includeVideoStats: true
  });
};

export const useFullAnalytics = () => {
  return useAnalyticsData({
    includeUserData: true,
    includeWeeklyData: true,
    includeVideoStats: true
  });
};

export default useAnalyticsData;
