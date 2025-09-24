import { supabase } from '@/integrations/supabase/client';

export const userXPService = {
  /**
   * Get user XP from the database
   */
  async getUserXP(userId: string): Promise<number> {
    try {
      // First, check if there's a user_progress table or similar
      const { data: progress, error: progressError } = await supabase
        .from('user_progress')
        .select('xp_total')
        .eq('user_id', userId)
        .single();

      if (progress && !progressError) {
        return progress.xp_total || 0;
      }

      // If no progress table, check profiles table (but profiles might not have xp_total)
      try {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();

        if (profile && !profileError) {
          // Check if xp_total exists in the profile, otherwise default to 0
          return profile.xp_total || 0;
        }
      } catch (profileError) {
        console.log('Profiles table query failed, defaulting to 0 XP');
      }

      // Default to 0 if no XP found
      return 0;
    } catch (error) {
      console.error('Error fetching user XP:', error);
      return 0;
    }
  },

  /**
   * Update user XP
   */
  async updateUserXP(userId: string, newXP: number): Promise<boolean> {
    try {
      // Try to update user_progress table first
      const { error: progressError } = await supabase
        .from('user_progress')
        .upsert({ user_id: userId, xp_total: newXP, updated_at: new Date().toISOString() });

      if (!progressError) {
        return true;
      }

      // If that fails, try profiles table (but it might not have xp_total column)
      try {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ xp_total: newXP })
          .eq('id', userId);

        if (!profileError) {
          return true;
        }
      } catch (profileError) {
        console.log('Profiles table update failed, XP not saved');
      }

      // If both tables fail, just return false
      return false;
    } catch (error) {
      console.error('Error updating user XP:', error);
      return false;
    }
  },

  /**
   * Add XP to user (increment)
   */
  async addUserXP(userId: string, xpToAdd: number): Promise<boolean> {
    try {
      const currentXP = await this.getUserXP(userId);
      const newXP = currentXP + xpToAdd;
      return await this.updateUserXP(userId, newXP);
    } catch (error) {
      console.error('Error adding user XP:', error);
      return false;
    }
  }
}; 