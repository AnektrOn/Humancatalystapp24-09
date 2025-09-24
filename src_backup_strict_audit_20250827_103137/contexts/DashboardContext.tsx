// src/contexts/DashboardContext.tsx
import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

// Define types for our context data
type Profile = Database['public']['Tables']['profiles']['Row'];
type Progress = Database['public']['Tables']['user_progress']['Row'];

interface DashboardContextType {
  profile: Profile | null;
  progress: Progress | null;
  videosWatched: number;
  habitsDone: number;
  loading: boolean;
  error: any;
  // Add refresh capability
  refreshData: () => Promise<void>;
  // Add optimistic updates
  updateProgress: (updates: Partial<Progress>) => void;
  // Add activity recording
  recordActivity: (activityType: string, xpAmount?: number, activityData?: Record<string, any>, skillSchool?: string) => Promise<any>;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const DashboardProvider = ({ children }: { children: ReactNode }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [videosWatched, setVideosWatched] = useState<number>(0);
  const [habitsDone, setHabitsDone] = useState<number>(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      
      if (!user) {
        setProfile(null);
        setProgress(null);
        setVideosWatched(0);
        setHabitsDone(0);
        setLoading(false);
        return;
      }

      // Fetch profile, progress, and stats data with better error handling
      const [profileRes, progressRes, videosRes, habitsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('user_progress').select('*').eq('user_id', user.id).single(),
        supabase.rpc('get_videos_watched_count', { user_uuid: user.id }).then(res => res || { data: 0, error: null }),
        supabase.rpc('get_habits_done_count', { user_uuid: user.id }).then(res => res || { data: 0, error: null })
      ]);

      // Handle profile with defensive programming
      if (profileRes.error && profileRes.error.code !== 'PGRST116') {
        console.warn('Profile fetch error:', profileRes.error);
        setProfile(null);
      } else {
        setProfile(profileRes.data || null);
      }

      // Handle progress - create if doesn't exist
      if (progressRes.error && progressRes.error.code === 'PGRST116') {
        // No progress record exists, create one
        const { data: newProgress, error: createError } = await supabase
          .from('user_progress')
          .insert({
            user_id: user.id,
            total_xp: 0,
            daily_streak: 0,
            lessons_completed: [],
            chapters_completed: [],
            courses_completed: [],
            quizzes_completed: [],
            last_activity_date: new Date().toISOString()
          })
          .select()
          .single();

        if (createError) {
          console.error('Error creating progress:', createError);
          setProgress(null);
        } else {
          setProgress(newProgress);
        }
      } else if (progressRes.error) {
        console.warn('Progress fetch error:', progressRes.error);
        setProgress(null);
      } else {
        setProgress(progressRes.data);
      }

      // Handle stats with fallbacks
      setVideosWatched(videosRes.data || 0);
      setHabitsDone(habitsRes.data || 0);

    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Optimistic update function
  const updateProgress = useCallback((updates: Partial<Progress>) => {
    setProgress(prev => prev ? { ...prev, ...updates } : null);
  }, []);

  // Activity recording function using the master function
  const recordActivity = useCallback(async (
    activityType: string, 
    xpAmount: number = 0, 
    activityData: Record<string, any> = {}, 
    skillSchool?: string
  ) => {
    try {
      const { data, error } = await supabase.rpc('record_activity', {
        activity_type: activityType,
        xp_amount: xpAmount,
        activity_data: activityData,
        skill_school: skillSchool
      });

      if (error) {
        console.error('Error recording activity:', error);
        throw error;
      }

      // The real-time subscriptions will handle updating the UI
      console.log('Activity recorded successfully:', data);
      return data;
    } catch (error) {
      console.error('Failed to record activity:', error);
      throw error;
    }
  }, []);

  useEffect(() => {
    fetchData();

    // Set up auth state listener
    const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          fetchData();
        } else if (event === 'SIGNED_OUT') {
          setProfile(null);
          setProgress(null);
          setVideosWatched(0);
          setHabitsDone(0);
          setLoading(false);
        }
      }
    );

    // Set up real-time subscriptions for live data updates
    let progressSubscription: any = null;
    let profileSubscription: any = null;

    const setupRealtimeSubscriptions = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Subscribe to user_progress changes for real-time XP/level updates
      progressSubscription = supabase
        .channel(`user_progress_${user.id}`)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'user_progress',
          filter: `user_id=eq.${user.id}`
        }, (payload) => {
          console.log('Real-time progress update:', payload);
          if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            setProgress(payload.new as Progress);
            // Refresh stats when progress changes
            supabase.rpc('get_videos_watched_count', { user_uuid: user.id })
              .then(res => setVideosWatched(res.data || 0));
            supabase.rpc('get_habits_done_count', { user_uuid: user.id })
              .then(res => setHabitsDone(res.data || 0));
          }
        })
        .subscribe();

      // Subscribe to profiles changes for real-time level/title updates
      profileSubscription = supabase
        .channel(`profiles_${user.id}`)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${user.id}`
        }, (payload) => {
          console.log('Real-time profile update:', payload);
          if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            setProfile(payload.new as Profile);
          }
        })
        .subscribe();
    };

    setupRealtimeSubscriptions();

    return () => {
      authSubscription.unsubscribe();
      if (progressSubscription) {
        supabase.removeChannel(progressSubscription);
      }
      if (profileSubscription) {
        supabase.removeChannel(profileSubscription);
      }
    };
  }, [fetchData]);

  const value = useMemo(() => ({ 
    profile, 
    progress, 
    videosWatched,
    habitsDone,
    loading, 
    error,
    refreshData: fetchData,
    updateProgress,
    recordActivity
  }), [profile, progress, videosWatched, habitsDone, loading, error, fetchData, updateProgress, recordActivity]);

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};