// src/hooks/useDashboardDataRefactored.ts
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

// Define the shape of all data needed for the dashboard
export interface DashboardDataRefactored {
  profile: Database['public']['Tables']['profiles']['Row'] | null;
  progress: Database['public']['Tables']['user_progress']['Row'] | null;
  fragments: Database['public']['Tables']['user_fragments']['Row'][] | null;
  loading: boolean;
  error: any;
}

export const useDashboardDataRefactored = () => {
  const [data, setData] = useState<DashboardDataRefactored>({
    profile: null,
    progress: null,
    fragments: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const fetchData = async () => {
      setData({ profile: null, progress: null, fragments: null, loading: true, error: null });

      try {
        // Get the current user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError) {
          throw userError;
        }

        if (!user) {
          setData(prev => ({ ...prev, loading: false }));
          return;
        }

        // Fetch all dashboard data in parallel
        const [profileRes, progressRes, fragmentsRes] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', user.id).single(),
          supabase.from('user_progress').select('*').eq('user_id', user.id).single(),
          supabase.from('user_fragments').select('*').eq('user_id', user.id)
        ]);
        
        // Check for errors
        if (profileRes.error || progressRes.error || fragmentsRes.error) {
          throw profileRes.error || progressRes.error || fragmentsRes.error;
        }

        setData({
          profile: profileRes.data,
          progress: progressRes.data,
          fragments: fragmentsRes.data,
          loading: false,
          error: null,
        });

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setData({ 
          profile: null, 
          progress: null, 
          fragments: null, 
          loading: false, 
          error: error 
        });
      }
    };

    fetchData();

    // Set up real-time subscriptions for user data changes
    const setupSubscriptions = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const profileChannel = supabase
          .channel('profile-changes')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'profiles',
              filter: `id=eq.${user.id}`
            },
            () => {
              fetchData(); // Refetch data when profile changes
            }
          )
          .subscribe();

        const progressChannel = supabase
          .channel('progress-changes')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'user_progress',
              filter: `user_id=eq.${user.id}`
            },
            () => {
              fetchData(); // Refetch data when progress changes
            }
          )
          .subscribe();

        const fragmentsChannel = supabase
          .channel('fragments-changes')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'user_fragments',
              filter: `user_id=eq.${user.id}`
            },
            () => {
              fetchData(); // Refetch data when fragments change
            }
          )
          .subscribe();

        // Cleanup function
        return () => {
          profileChannel.unsubscribe();
          progressChannel.unsubscribe();
          fragmentsChannel.unsubscribe();
        };
      }
    };

    const cleanup = setupSubscriptions();
    
    return () => {
      cleanup?.then(cleanupFn => cleanupFn && cleanupFn());
    };

  }, []);

  return data;
};
