import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { videoStatsService, VideoStats, TimeBasedStats } from '@/services/videoStatsService';

interface VideoAnalyticsContextType {
  videoStats: VideoStats | null;
  timeBasedStats: TimeBasedStats[];
  verifiedStats: VideoStats | null;
  loading: boolean;
  refreshAnalytics: () => Promise<void>;
  refreshTimeBasedStats: (period: 'day' | 'week' | 'month' | 'total') => Promise<void>;
}

const VideoAnalyticsContext = createContext<VideoAnalyticsContextType | undefined>(undefined);

export const useVideoAnalytics = () => {
  const context = useContext(VideoAnalyticsContext);
  if (context === undefined) {
    // Return a fallback context instead of throwing an error
    console.warn('useVideoAnalytics used outside VideoAnalyticsProvider, using fallback');
    return {
      videoStats: null,
      timeBasedStats: [],
      verifiedStats: null,
      loading: false,
      refreshAnalytics: async () => {
        console.warn('refreshAnalytics called outside VideoAnalyticsProvider');
      },
      refreshTimeBasedStats: async () => {
        console.warn('refreshTimeBasedStats called outside VideoAnalyticsProvider');
      },
    };
  }
  return context;
};

interface VideoAnalyticsProviderProps {
  children: ReactNode;
}

export const VideoAnalyticsProvider = ({ children }: VideoAnalyticsProviderProps) => {
  const [videoStats, setVideoStats] = useState<VideoStats | null>(null);
  const [timeBasedStats, setTimeBasedStats] = useState<TimeBasedStats[]>([]);
  const [verifiedStats, setVerifiedStats] = useState<VideoStats | null>(null);
  const [loading, setLoading] = useState(false);

  const loadVideoStats = async () => {
    try {
      setLoading(true);
      const [stats, verifiedOnlyStats] = await Promise.all([
        videoStatsService.getVideoStats(),
        videoStatsService.getVerifiedVideoStats()
      ]);
      setVideoStats(stats);
      setVerifiedStats(verifiedOnlyStats);
    } catch (error) {
      console.error('Error loading video stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTimeBasedStats = async (period: 'day' | 'week' | 'month' | 'total' = 'total') => {
    try {
      const timeStats = await videoStatsService.getTimeBasedStats(period);
      setTimeBasedStats(timeStats);
    } catch (error) {
      console.error('Error loading time-based stats:', error);
    }
  };

  const refreshAnalytics = async () => {
    await loadVideoStats();
  };

  const refreshTimeBasedStats = async (period: 'day' | 'week' | 'month' | 'total') => {
    await loadTimeBasedStats(period);
  };

  useEffect(() => {
    loadVideoStats();
    loadTimeBasedStats();
  }, []);

  const value: VideoAnalyticsContextType = {
    videoStats,
    timeBasedStats,
    verifiedStats,
    loading,
    refreshAnalytics,
    refreshTimeBasedStats,
  };

  return (
    <VideoAnalyticsContext.Provider value={value}>
      {children}
    </VideoAnalyticsContext.Provider>
  );
}; 