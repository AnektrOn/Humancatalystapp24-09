import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface DashboardWidget {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  size: string;
}

interface DashboardState {
  widgets: DashboardWidget[];
  sidebarOpen: boolean;
  gridVisible: boolean;
  backgroundImageUrl?: string;
}

export const useDashboardState = () => {
  const [dashboardState, setDashboardState] = useState<DashboardState>({
    widgets: [],
    sidebarOpen: true, // Arrow button always visible
    gridVisible: false, // Grid display off by default
    backgroundImageUrl: undefined
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardState();
  }, []);

  const loadDashboardState = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('dashboard_states')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading dashboard state:', error);
        setLoading(false);
        return;
      }

      if (data) {
        setDashboardState({
          widgets: (data.widgets as unknown as DashboardWidget[]) || [],
          sidebarOpen: data.sidebar_open,
          gridVisible: data.grid_visible,
          backgroundImageUrl: data.background_image_url
        });
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading dashboard state:', error);
      setLoading(false);
    }
  };

  const saveDashboardState = async (newState: Partial<DashboardState>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const updatedState = { ...dashboardState, ...newState };
      setDashboardState(updatedState);

      const { error } = await supabase
        .from('dashboard_states')
        .upsert({
          user_id: user.id,
          widgets: updatedState.widgets as any,
          sidebar_open: updatedState.sidebarOpen,
          grid_visible: updatedState.gridVisible,
          background_image_url: updatedState.backgroundImageUrl
        });

      if (error) {
        console.error('Error saving dashboard state:', error);
      }
    } catch (error) {
      console.error('Error saving dashboard state:', error);
    }
  };

  const updateWidgets = (widgets: DashboardWidget[]) => {
    saveDashboardState({ widgets });
  };

  const toggleSidebar = () => {
    saveDashboardState({ sidebarOpen: !dashboardState.sidebarOpen });
  };

  const toggleGrid = () => {
    saveDashboardState({ gridVisible: !dashboardState.gridVisible });
  };

  const setBackgroundImage = (url?: string) => {
    saveDashboardState({ backgroundImageUrl: url });
  };

  return {
    dashboardState,
    loading,
    updateWidgets,
    toggleSidebar,
    toggleGrid,
    setBackgroundImage,
    refreshState: loadDashboardState
  };
};