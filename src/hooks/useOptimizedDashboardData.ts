import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface OptimizedDashboardData {
  // Core user data
  user: any;
  userProfile: any;
  
  // Essential progress data only
  userProgress: {
    xp: number;
    level: number;
    streak: number;
    achievements: number;
    coursesCompleted: number;
  } | null;
  
  // Minimal social data
  recentPosts: any[];
  onlineFriends: any[];
  
  // Essential learning data
  activeCourses: any[];
  recentAchievements: any[];
  
  // Loading states
  loading: boolean;
  error: string | null;
}

export function useOptimizedDashboardData() {
  const [data, setData] = useState<OptimizedDashboardData>({
    user: null,
    userProfile: null,
    userProgress: null,
    recentPosts: [],
    onlineFriends: [],
    activeCourses: [],
    recentAchievements: [],
    loading: true,
    error: null,
  });

  const [currentUser, setCurrentUser] = useState<any>(null);

  // OPTIMIZATION: Single batched data fetch instead of multiple calls
  const loadAllData = useCallback(async (userId: string) => {
    try {
      setData(prev => ({ ...prev, loading: true, error: null }));

      // Batch all essential data fetching
      const [
        profileResult,
        progressResult,
        postsResult,
        friendsResult,
        coursesResult,
        achievementsResult
      ] = await Promise.allSettled([
        // User profile
        supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single(),
        
        // User progress (simplified)
        supabase
          .from('user_progress')
          .select('xp, level, streak, achievements_count, courses_completed')
          .eq('user_id', userId)
          .single(),
        
        // Recent posts (limited to 5)
        supabase
          .from('posts')
          .select('*, profiles(name, avatar_url)')
          .order('created_at', { ascending: false })
          .limit(5),
        
        // Online friends (limited to 10)
        supabase
          .from('profiles')
          .select('id, name, avatar_url, last_seen')
          .neq('id', userId)
          .limit(10),
        
        // Active courses (limited to 5)
        supabase
          .from('courses')
          .select('*')
          .limit(5),
        
        // Recent achievements (limited to 5)
        supabase
          .from('user_achievements')
          .select('*, achievements(*)')
          .eq('user_id', userId)
          .order('unlocked_at', { ascending: false })
          .limit(5)
      ]);

      // Process results with fallbacks
      const userProfile = profileResult.status === 'fulfilled' ? profileResult.value.data : null;
      const userProgress = progressResult.status === 'fulfilled' ? progressResult.value.data : null;
      const recentPosts = postsResult.status === 'fulfilled' ? postsResult.value.data || [] : [];
      const onlineFriends = friendsResult.status === 'fulfilled' ? friendsResult.value.data || [] : [];
      const activeCourses = coursesResult.status === 'fulfilled' ? coursesResult.value.data || [] : [];
      const recentAchievements = achievementsResult.status === 'fulfilled' ? achievementsResult.value.data || [] : [];

      setData({
        user: currentUser,
        userProfile,
        userProgress,
        recentPosts,
        onlineFriends,
        activeCourses,
        recentAchievements,
        loading: false,
        error: null,
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setData(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to load dashboard data'
      }));
    }
  }, [currentUser]);

  useEffect(() => {
    // Get current user
    const getUser = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) throw error;
        
        setCurrentUser(user);
        if (user) {
          await loadAllData(user.id);
        }
      } catch (error) {
        console.error('Error getting user:', error);
        setData(prev => ({
          ...prev,
          loading: false,
          error: 'Failed to get user'
        }));
      }
    };

    getUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setCurrentUser(session.user);
          await loadAllData(session.user.id);
        } else if (event === 'SIGNED_OUT') {
          setCurrentUser(null);
          setData({
            user: null,
            userProfile: null,
            userProgress: null,
            recentPosts: [],
            onlineFriends: [],
            activeCourses: [],
            recentAchievements: [],
            loading: false,
            error: null,
          });
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [loadAllData]);

  // OPTIMIZATION: Refresh function for manual updates
  const refreshData = useCallback(() => {
    if (currentUser) {
      loadAllData(currentUser.id);
    }
  }, [currentUser, loadAllData]);

  return {
    ...data,
    refreshData,
  };
} 