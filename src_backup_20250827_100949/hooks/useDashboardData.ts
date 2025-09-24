import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DashboardDataService } from '@/services/dashboardDataService';

export interface DashboardData {
  // User data
  user: any;
  userProfile: any;
  
  // Progress data
  userProgress: any;
  userStreak: number;
  
  // Social data
  posts: any[];
  friends: any[];
  groups: any[];
  
  // Learning data
  courses: any[];
  quizzes: any[];
  achievements: any[];
  
  // System data
  announcements: any[];
  featuredVideos: any[];
  
  // Loading states
  loading: {
    user: boolean;
    progress: boolean;
    social: boolean;
    learning: boolean;
    system: boolean;
  };
  
  // Error states
  errors: {
    user: string | null;
    progress: string | null;
    social: string | null;
    learning: string | null;
    system: string | null;
  };
}

export function useDashboardData() {
  const [data, setData] = useState<DashboardData>({
    user: null,
    userProfile: null,
    userProgress: null,
    userStreak: 0,
    posts: [],
    friends: [],
    groups: [],
    courses: [],
    quizzes: [],
    achievements: [],
    announcements: [],
    featuredVideos: [],
    loading: {
      user: true,
      progress: true,
      social: true,
      learning: true,
      system: true,
    },
    errors: {
      user: null,
      progress: null,
      social: null,
      learning: null,
      system: null,
    },
  });

  // Get current user
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    // Get current user
    const getUser = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) throw error;
        setCurrentUser(user);
        
        if (user) {
          // Load user profile
          loadUserProfile(user.id);
          // Load user progress
          loadUserProgress(user.id);
          // Load social data
          loadSocialData(user.id);
          // Load learning data
          loadLearningData(user.id);
          // Load system data
          loadSystemData();
        }
      } catch (error) {
        console.error('Error getting user:', error);
        setData(prev => ({
          ...prev,
          loading: { ...prev.loading, user: false },
          errors: { ...prev.errors, user: 'Failed to get user' }
        }));
      }
    };

    getUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setCurrentUser(session.user);
          // Reload all data
          loadUserProfile(session.user.id);
          loadUserProgress(session.user.id);
          loadSocialData(session.user.id);
          loadLearningData(session.user.id);
          loadSystemData();
        } else if (event === 'SIGNED_OUT') {
          setCurrentUser(null);
          // Clear all data
          setData({
            user: null,
            userProfile: null,
            userProgress: null,
            userStreak: 0,
            posts: [],
            friends: [],
            groups: [],
            courses: [],
            quizzes: [],
            achievements: [],
            announcements: [],
            featuredVideos: [],
            loading: {
              user: false,
              progress: false,
              social: false,
              learning: false,
              system: false,
            },
            errors: {
              user: null,
              progress: null,
              social: null,
              learning: null,
              system: null,
            },
          });
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Load user profile
  const loadUserProfile = async (userId: string) => {
    try {
      setData(prev => ({
        ...prev,
        loading: { ...prev.loading, user: true },
        errors: { ...prev.errors, user: null }
      }));

      const profile = await DashboardDataService.getUserProfile(userId);
      
      setData(prev => ({
        ...prev,
        userProfile: profile,
        loading: { ...prev.loading, user: false }
      }));
    } catch (error) {
      console.error('Error loading user profile:', error);
      setData(prev => ({
        ...prev,
        loading: { ...prev.loading, user: false },
        errors: { ...prev.errors, user: 'Failed to load user profile' }
      }));
    }
  };

  // Load user progress
  const loadUserProgress = async (userId: string) => {
    try {
      setData(prev => ({
        ...prev,
        loading: { ...prev.loading, progress: true },
        errors: { ...prev.errors, progress: null }
      }));

      const [progress, streak] = await Promise.all([
        DashboardDataService.getUserProgress(userId),
        DashboardDataService.getUserStreak(userId)
      ]);
      
      setData(prev => ({
        ...prev,
        userProgress: progress,
        userStreak: streak,
        loading: { ...prev.loading, progress: false }
      }));
    } catch (error) {
      console.error('Error loading user progress:', error);
      setData(prev => ({
        ...prev,
        loading: { ...prev.loading, progress: false },
        errors: { ...prev.errors, progress: 'Failed to load user progress' }
      }));
    }
  };

  // Load social data
  const loadSocialData = async (userId: string) => {
    try {
      setData(prev => ({
        ...prev,
        loading: { ...prev.loading, social: true },
        errors: { ...prev.errors, social: null }
      }));

      const [posts, friends, groups] = await Promise.all([
        DashboardDataService.getUserPosts(userId, 10),
        DashboardDataService.getUserFriends(userId),
        DashboardDataService.getUserGroups(userId)
      ]);
      
      setData(prev => ({
        ...prev,
        posts,
        friends,
        groups,
        loading: { ...prev.loading, social: false }
      }));
    } catch (error) {
      console.error('Error loading social data:', error);
      setData(prev => ({
        ...prev,
        loading: { ...prev.loading, social: false },
        errors: { ...prev.errors, social: 'Failed to load social data' }
      }));
    }
  };

  // Load learning data
  const loadLearningData = async (userId: string) => {
    try {
      setData(prev => ({
        ...prev,
        loading: { ...prev.loading, learning: true },
        errors: { ...prev.errors, learning: null }
      }));

      const [courses, quizzes, achievements] = await Promise.all([
        DashboardDataService.getUserCourses(userId),
        DashboardDataService.getAvailableQuizzes(5),
        DashboardDataService.getUserAchievements(userId)
      ]);
      
      setData(prev => ({
        ...prev,
        courses,
        quizzes,
        achievements,
        loading: { ...prev.loading, learning: false }
      }));
    } catch (error) {
      console.error('Error loading learning data:', error);
      setData(prev => ({
        ...prev,
        loading: { ...prev.loading, learning: false },
        errors: { ...prev.errors, learning: 'Failed to load learning data' }
      }));
    }
  };

  // Load system data
  const loadSystemData = async () => {
    try {
      setData(prev => ({
        ...prev,
        loading: { ...prev.loading, system: true },
        errors: { ...prev.errors, system: null }
      }));

      const [announcements, videos] = await Promise.all([
        DashboardDataService.getAnnouncements(5),
        DashboardDataService.getFeaturedVideos(3)
      ]);
      
      setData(prev => ({
        ...prev,
        announcements,
        featuredVideos: videos,
        loading: { ...prev.loading, system: false }
      }));
    } catch (error) {
      console.error('Error loading system data:', error);
      setData(prev => ({
        ...prev,
        loading: { ...prev.loading, system: false },
        errors: { ...prev.errors, system: 'Failed to load system data' }
      }));
    }
  };

  // Refresh functions
  const refreshUserData = () => {
    if (currentUser) {
      loadUserProfile(currentUser.id);
    }
  };

  const refreshProgressData = () => {
    if (currentUser) {
      loadUserProgress(currentUser.id);
    }
  };

  const refreshSocialData = () => {
    if (currentUser) {
      loadSocialData(currentUser.id);
    }
  };

  const refreshLearningData = () => {
    if (currentUser) {
      loadLearningData(currentUser.id);
    }
  };

  const refreshSystemData = () => {
    loadSystemData();
  };

  const refreshAllData = () => {
    if (currentUser) {
      loadUserProfile(currentUser.id);
      loadUserProgress(currentUser.id);
      loadSocialData(currentUser.id);
      loadLearningData(currentUser.id);
      loadSystemData();
    }
  };

  // Set up real-time subscriptions
  useEffect(() => {
    if (!currentUser) return;

    const subscriptions: any[] = [];

    // Subscribe to user posts
    const postsSubscription = DashboardDataService.subscribeToUserPosts(
      currentUser.id,
      (posts) => setData(prev => ({ ...prev, posts }))
    );
    subscriptions.push(postsSubscription);

    // Subscribe to user progress
    const progressSubscription = DashboardDataService.subscribeToUserProgress(
      currentUser.id,
      (progress) => setData(prev => ({ ...prev, userProgress: progress }))
    );
    subscriptions.push(progressSubscription);

    return () => {
      subscriptions.forEach(sub => sub.unsubscribe());
    };
  }, [currentUser]);

  return {
    ...data,
    currentUser,
    refreshUserData,
    refreshProgressData,
    refreshSocialData,
    refreshLearningData,
    refreshSystemData,
    refreshAllData,
  };
} 