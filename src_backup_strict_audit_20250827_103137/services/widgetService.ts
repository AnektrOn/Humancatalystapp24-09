import { supabase } from '@/integrations/supabase/client';

export interface DashboardWidget {
  id?: string;
  user_id?: string;
  widget_id: string;
  row: number;
  col: number;
  size: string;
  img?: string; // For dashboard-picture widgets
  created_at?: string;
  updated_at?: string;
}

export class WidgetService {
  // Get all widgets for a user
  static async getUserWidgets(userId: string): Promise<DashboardWidget[]> {
    try {
      const { data, error } = await supabase
        .from('dashboard_widgets')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching user widgets:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getUserWidgets:', error);
      return [];
    }
  }

  // Add a new widget
  static async addWidget(widget: Omit<DashboardWidget, 'id' | 'created_at' | 'updated_at'>): Promise<DashboardWidget | null> {
    try {
      const { data, error } = await supabase
        .from('dashboard_widgets')
        .insert([widget])
        .select()
        .single();

      if (error) {
        console.error('Error adding widget:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in addWidget:', error);
      return null;
    }
  }

  // Update widget position
  static async updateWidgetPosition(widgetId: string, row: number, col: number): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('dashboard_widgets')
        .update({ row, col, updated_at: new Date().toISOString() })
        .eq('id', widgetId);

      if (error) {
        console.error('Error updating widget position:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in updateWidgetPosition:', error);
      return false;
    }
  }

  // Update widget size
  static async updateWidgetSize(widgetId: string, size: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('dashboard_widgets')
        .update({ size, updated_at: new Date().toISOString() })
        .eq('id', widgetId);

      if (error) {
        console.error('Error updating widget size:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in updateWidgetSize:', error);
      return false;
    }
  }

  // Update widget image (for dashboard-picture widgets)
  static async updateWidgetImage(widgetId: string, img: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('dashboard_widgets')
        .update({ img, updated_at: new Date().toISOString() })
        .eq('id', widgetId);

      if (error) {
        console.error('Error updating widget image:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in updateWidgetImage:', error);
      return false;
    }
  }

  // Delete a widget
  static async deleteWidget(widgetId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('dashboard_widgets')
        .delete()
        .eq('id', widgetId);

      if (error) {
        console.error('Error deleting widget:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in deleteWidget:', error);
      return false;
    }
  }

  // Delete all widgets for a user
  static async deleteAllUserWidgets(userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('dashboard_widgets')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error('Error deleting all user widgets:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in deleteAllUserWidgets:', error);
      return false;
    }
  }

  // Check if position is available for widget placement
  static async isPositionAvailable(userId: string, row: number, col: number, size: string, excludeWidgetId?: string): Promise<boolean> {
    try {
      const [w, h] = size.split(':').map(Number);
      
      // Get all widgets for the user
      const widgets = await this.getUserWidgets(userId);
      
      // Check for overlap with existing widgets
      for (const widget of widgets) {
        if (excludeWidgetId && widget.id === excludeWidgetId) continue;
        
        const [widgetW, widgetH] = widget.size.split(':').map(Number);
        
        // Check if rectangles overlap
        const overlap = !(
          col + w <= widget.col ||
          widget.col + widgetW <= col ||
          row + h <= widget.row ||
          widget.row + widgetH <= row
        );
        
        if (overlap) {
          return false;
        }
      }
      
      return true;
    } catch (error) {
      console.error('Error in isPositionAvailable:', error);
      return false;
    }
  }

  // Get widget by ID
  static async getWidgetById(widgetId: string): Promise<DashboardWidget | null> {
    try {
      const { data, error } = await supabase
        .from('dashboard_widgets')
        .select('*')
        .eq('id', widgetId)
        .single();

      if (error) {
        console.error('Error fetching widget:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in getWidgetById:', error);
      return null;
    }
  }

  // Subscribe to widget changes for real-time updates
  static subscribeToWidgetChanges(userId: string, callback: (widgets: DashboardWidget[]) => void) {
    return supabase
      .channel('dashboard_widgets')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'dashboard_widgets',
          filter: `user_id=eq.${userId}`
        },
        () => {
          // Refetch widgets when there's a change
          this.getUserWidgets(userId).then(callback);
        }
      )
      .subscribe();
  }
} 