import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface DashboardHeaderData {
  lessons_started: number;
  lessons_completed: number;
  study_time_this_week: number;
  xp_to_next: number;
  total_xp: number;
  day_streak: number;
  achievements: number;
  user_name: string;
}

export const DashboardHeader: React.FC = () => {
  const [data, setData] = useState<DashboardHeaderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        console.error('User error:', userError);
        setError('User not authenticated');
        return;
      }

      console.log('Fetching dashboard data for user:', user.id);

      // Use the new RPC function that properly calculates XP to next
      const { data: result, error: rpcError } = await supabase.rpc('get_dashboard_stats', {
        user_uuid: user.id
      });

      console.log('RPC result:', result);
      console.log('RPC error:', rpcError);

      if (rpcError) {
        console.error('RPC error:', rpcError);
        // Fallback to individual queries if RPC fails
        await fetchDashboardDataFallback(user.id);
        return;
      }

      if (!result) {
        console.error('No data returned from RPC');
        setError('No data returned from server');
        return;
      }

      setData(result);
    } catch (err) {
      console.error('Error in fetchDashboardData:', err);
      setError('Failed to load dashboard data');
      
      // Set fallback data on error
      setData({
        lessons_started: 0,
        lessons_completed: 0,
        study_time_this_week: 0,
        xp_to_next: 1000,
        total_xp: 0,
        day_streak: 0,
        achievements: 0,
        user_name: 'Guest', // Set a default user name
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchDashboardDataFallback = async (userId: string) => {
    try {
      // Get profile data
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('total_xp, level, display_name')
        .eq('id', userId)
        .single();

      console.log('Profile data:', profileData);
      console.log('Profile error:', profileError);

      // Get user progress data
      const { data: progressData, error: progressError } = await supabase
        .from('user_progress')
        .select('total_xp, daily_streak, weekly_study_time_minutes, lessons_started, lessons_completed, achievements_count')
        .eq('user_id', userId)
        .single();

      console.log('Progress data:', progressData);
      console.log('Progress error:', progressError);

      // Simple XP to next calculation (fallback)
      let xpToNext = 1000; // Default fallback
      const currentXP = profileData?.total_xp || progressData?.total_xp || 0;
      
      // Simple calculation based on current level
      if (currentXP >= 50000) {
        xpToNext = 28000; // Level 15 to 16
      } else if (currentXP >= 40000) {
        xpToNext = 10000; // Level 11 to 12
      } else if (currentXP >= 30000) {
        xpToNext = 10000; // Level 10 to 11
      } else if (currentXP >= 20000) {
        xpToNext = 10000; // Level 8 to 9
      } else if (currentXP >= 10000) {
        xpToNext = 10000; // Level 5 to 6
      } else {
        xpToNext = 1000; // Default
      }

      // Build dashboard data with fallbacks
      const dashboardData: DashboardHeaderData = {
        lessons_started: progressData?.lessons_started?.length || 0,
        lessons_completed: progressData?.lessons_completed?.length || 0,
        study_time_this_week: progressData?.weekly_study_time_minutes || 0,
        xp_to_next: xpToNext,
        total_xp: currentXP,
        day_streak: progressData?.daily_streak || 0,
        achievements: progressData?.achievements_count || 0,
        user_name: profileData?.display_name || 'Guest', // Use display_name from profile
      };

      setData(dashboardData);
    } catch (err) {
      console.error('Error in fallback fetch:', err);
      setError('Failed to load dashboard data');
    }
  };

  const formatStudyTime = (minutes: number): string => {
    if (minutes === 0) return '0m';
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const formatXP = (xp: number): string => {
    if (xp >= 1000000) {
      return `${(xp / 1000000).toFixed(1)}M`;
    }
    if (xp >= 1000) {
      return `${(xp / 1000).toFixed(1)}K`;
    }
    return xp.toString();
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <div className="text-center p-4 bg-yellow-50 rounded-lg">
          <p className="text-yellow-800">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with Large Stats on Right */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Welcome in, {data.user_name}</h1>
        
        {/* Large Stats - Top Right, Smaller Size */}
        <div className="flex items-end gap-6">
          <div className="text-right">
            <div className="text-[24px] leading-[28px] tracking-[-0.02em] font-semibold text-foreground">
              {formatXP(data.total_xp)}
            </div>
            <div className="text-[10px] text-muted-foreground">Total XP</div>
          </div>
          <div className="text-right">
            <div className="text-[24px] leading-[28px] tracking-[-0.02em] font-semibold text-foreground">
              {data.day_streak}
            </div>
            <div className="text-[10px] text-muted-foreground">Day Streak</div>
          </div>
          <div className="text-right">
            <div className="text-[24px] leading-[28px] tracking-[-0.02em] font-semibold text-foreground">
              {data.achievements}
            </div>
            <div className="text-[10px] text-muted-foreground">Achievements</div>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="text-sm text-red-600 bg-red-50 px-3 py-1 rounded">
          {error}
        </div>
      )}

      {/* Small Stats Grid - Left Aligned */}
      <div className="flex justify-start">
        <div className="grid grid-cols-4 gap-3 max-w-md">
          <div className="bg-white rounded-lg p-3 shadow-sm">
            <div className="text-lg font-semibold text-foreground">{data.lessons_started}</div>
            <div className="text-xs text-muted-foreground">Lessons started</div>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm">
            <div className="text-lg font-semibold text-foreground">{data.lessons_completed}</div>
            <div className="text-xs text-muted-foreground">Lessons completed</div>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm">
            <div className="text-lg font-semibold text-foreground">{formatStudyTime(data.study_time_this_week)}</div>
            <div className="text-xs text-muted-foreground">Study time this week</div>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm">
            <div className="text-lg font-semibold text-foreground">{formatXP(data.xp_to_next)}</div>
            <div className="text-xs text-muted-foreground">XP to next</div>
          </div>
        </div>
      </div>
    </div>
  );
};
