import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { WidgetService, DashboardWidget } from '@/services/widgetService';

export function useWidgets() {
  const [widgets, setWidgets] = useState<DashboardWidget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Load widgets when user changes
  useEffect(() => {
    const getUser = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) throw error;
        
        setCurrentUser(user);
        if (user) {
          await loadWidgets(user.id);
        }
      } catch (error) {
        console.error('Error getting user:', error);
        setError('Failed to get user');
        setLoading(false);
      }
    };

    getUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setCurrentUser(session.user);
          await loadWidgets(session.user.id);
        } else if (event === 'SIGNED_OUT') {
          setCurrentUser(null);
          setWidgets([]);
          setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Load widgets from database
  const loadWidgets = async (userId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const userWidgets = await WidgetService.getUserWidgets(userId);
      setWidgets(userWidgets);
    } catch (error) {
      console.error('Error loading widgets:', error);
      setError('Failed to load widgets');
    } finally {
      setLoading(false);
    }
  };

  // Add a new widget
  const addWidget = async (widgetId: string, row: number, col: number, size: string) => {
    if (!currentUser) return false;

    try {
      // Check if position is available
      const isAvailable = await WidgetService.isPositionAvailable(currentUser.id, row, col, size);
      if (!isAvailable) {
        console.error('Position not available for widget placement');
        return false;
      }

      // Add widget to database
      const newWidget = await WidgetService.addWidget({
        user_id: currentUser.id,
        widget_id: widgetId,
        row,
        col,
        size
      });

      if (newWidget) {
        setWidgets(prev => [...prev, newWidget]);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error adding widget:', error);
      return false;
    }
  };

  // Move a widget
  const moveWidget = async (widgetId: string, newRow: number, newCol: number) => {
    if (!currentUser) return false;

    try {
      // Find the widget to get its size
      const widget = widgets.find(w => w.id === widgetId);
      if (!widget) return false;

      // Check if new position is available
      const isAvailable = await WidgetService.isPositionAvailable(
        currentUser.id, 
        newRow, 
        newCol, 
        widget.size, 
        widgetId
      );
      
      if (!isAvailable) {
        console.error('New position not available for widget');
        return false;
      }

      // Update widget position in database
      const success = await WidgetService.updateWidgetPosition(widgetId, newRow, newCol);
      
      if (success) {
        setWidgets(prev => prev.map(w => 
          w.id === widgetId ? { ...w, row: newRow, col: newCol } : w
        ));
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error moving widget:', error);
      return false;
    }
  };

  // Resize a widget
  const resizeWidget = async (widgetId: string, newSize: string) => {
    if (!currentUser) return false;

    try {
      // Find the widget to get its position
      const widget = widgets.find(w => w.id === widgetId);
      if (!widget) return false;

      // Check if new size fits at current position
      const isAvailable = await WidgetService.isPositionAvailable(
        currentUser.id, 
        widget.row, 
        widget.col, 
        newSize, 
        widgetId
      );
      
      if (!isAvailable) {
        console.error('New size not available at current position');
        return false;
      }

      // Update widget size in database
      const success = await WidgetService.updateWidgetSize(widgetId, newSize);
      
      if (success) {
        setWidgets(prev => prev.map(w => 
          w.id === widgetId ? { ...w, size: newSize } : w
        ));
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error resizing widget:', error);
      return false;
    }
  };

  // Update widget image (for dashboard-picture widgets)
  const updateWidgetImage = async (widgetId: string, img: string) => {
    try {
      const success = await WidgetService.updateWidgetImage(widgetId, img);
      
      if (success) {
        setWidgets(prev => prev.map(w => 
          w.id === widgetId ? { ...w, img } : w
        ));
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error updating widget image:', error);
      return false;
    }
  };

  // Remove a widget
  const removeWidget = async (widgetId: string) => {
    try {
      const success = await WidgetService.deleteWidget(widgetId);
      
      if (success) {
        setWidgets(prev => prev.filter(w => w.id !== widgetId));
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error removing widget:', error);
      return false;
    }
  };

  // Check if a position is available for widget placement
  const isPositionAvailable = async (row: number, col: number, size: string, excludeWidgetId?: string) => {
    if (!currentUser) return false;
    
    try {
      return await WidgetService.isPositionAvailable(currentUser.id, row, col, size, excludeWidgetId);
    } catch (error) {
      console.error('Error checking position availability:', error);
      return false;
    }
  };

  // Set up real-time subscriptions
  useEffect(() => {
    if (!currentUser) return;

    const subscription = WidgetService.subscribeToWidgetChanges(
      currentUser.id,
      (updatedWidgets) => {
        setWidgets(updatedWidgets);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [currentUser]);

  return {
    widgets,
    loading,
    error,
    currentUser,
    addWidget,
    moveWidget,
    resizeWidget,
    updateWidgetImage,
    removeWidget,
    isPositionAvailable,
    refreshWidgets: () => currentUser ? loadWidgets(currentUser.id) : Promise.resolve(),
  };
} 