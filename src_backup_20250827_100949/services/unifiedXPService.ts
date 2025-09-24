import { supabase } from '@/integrations/supabase/client';

export interface XPAwardResult {
  success: boolean;
  oldXP: number;
  newXP: number;
  xpAwarded: number;
  userId: string;
  error?: string;
}

export class UnifiedXPService {
  /**
   * Award XP using the unified system (updates both profiles and user_progress)
   */
  static async awardXP(
    userId: string,
    xpAmount: number,
    sourceDescription: string = 'manual'
  ): Promise<XPAwardResult> {
    try {
      if (!userId || xpAmount === 0) {
        return {
          success: false,
          oldXP: 0,
          newXP: 0,
          xpAwarded: 0,
          userId,
          error: 'Invalid parameters'
        };
      }

      // Use the unified XP award function
      const { data, error } = await supabase.rpc('award_xp_unified', {
        user_uuid: userId,
        xp_amount: xpAmount,
        source_description: sourceDescription
      });

      if (error) {
        console.error('Error awarding XP:', error);
        return {
          success: false,
          oldXP: 0,
          newXP: 0,
          xpAwarded: 0,
          userId,
          error: error.message
        };
      }

      return {
        success: data.success,
        oldXP: data.old_xp || 0,
        newXP: data.new_xp || 0,
        xpAwarded: data.xp_awarded || 0,
        userId: data.user_id
      };

    } catch (error) {
      console.error('Error in UnifiedXPService.awardXP:', error);
      return {
        success: false,
        oldXP: 0,
        newXP: 0,
        xpAwarded: 0,
        userId,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get user's current XP from the source of truth (profiles table)
   */
  static async getUserXP(userId: string): Promise<number> {
    try {
      if (!userId) return 0;

      // Use the unified XP getter function
      const { data, error } = await supabase.rpc('get_user_xp', {
        user_uuid: userId
      });

      if (error) {
        console.error('Error getting user XP:', error);
        
        // Fallback: get from profiles table directly
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('total_xp')
          .eq('id', userId)
          .single();

        if (profileError) {
          console.error('Error getting XP from profiles:', profileError);
          return 0;
        }

        return profileData?.total_xp || 0;
      }

      return data || 0;

    } catch (error) {
      console.error('Error in UnifiedXPService.getUserXP:', error);
      return 0;
    }
  }

  /**
   * Award XP for specific activities
   */
  static async awardActivityXP(
    userId: string,
    activityType: 'lesson' | 'quiz' | 'habit' | 'video_post' | 'achievement' | 'course',
    activityId?: string,
    baseXP?: number
  ): Promise<XPAwardResult> {
    try {
      // Determine XP amount based on activity type if not provided
      let xpAmount = baseXP || 0;
      
      if (!baseXP) {
        switch (activityType) {
          case 'lesson':
            xpAmount = 25;
            break;
          case 'quiz':
            xpAmount = 50;
            break;
          case 'habit':
            xpAmount = 10;
            break;
          case 'video_post':
            xpAmount = 100;
            break;
          case 'achievement':
            xpAmount = 200;
            break;
          case 'course':
            xpAmount = 500;
            break;
          default:
            xpAmount = 25;
        }
      }

      const sourceDescription = `${activityType}${activityId ? `_${activityId}` : ''}`;
      
      return await this.awardXP(userId, xpAmount, sourceDescription);

    } catch (error) {
      console.error('Error in UnifiedXPService.awardActivityXP:', error);
      return {
        success: false,
        oldXP: 0,
        newXP: 0,
        xpAwarded: 0,
        userId,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Verify XP synchronization between tables
   */
  static async verifyXPSync(userId: string): Promise<{
    profilesXP: number;
    userProgressXP: number;
    isSynced: boolean;
    difference: number;
  }> {
    try {
      // Get XP from both tables
      const [profilesXP, userProgressXP] = await Promise.all([
        this.getUserXP(userId),
        (async () => {
          const { data, error } = await supabase
            .from('user_progress')
            .select('total_xp')
            .eq('user_id', userId)
            .single();
          
          if (error) return 0;
          return data?.total_xp || 0;
        })()
      ]);

      const difference = Math.abs(profilesXP - userProgressXP);
      const isSynced = difference === 0;

      return {
        profilesXP,
        userProgressXP,
        isSynced,
        difference
      };

    } catch (error) {
      console.error('Error in UnifiedXPService.verifyXPSync:', error);
      return {
        profilesXP: 0,
        userProgressXP: 0,
        isSynced: false,
        difference: 0
      };
    }
  }

  /**
   * Force sync XP between tables (emergency fix)
   */
  static async forceSyncXP(userId: string): Promise<boolean> {
    try {
      // Get current XP from profiles (source of truth)
      const currentXP = await this.getUserXP(userId);

      // Update user_progress to match
      const { error } = await supabase
        .from('user_progress')
        .upsert({
          user_id: userId,
          total_xp: currentXP,
          updated_at: new Date().toISOString()
        });

      if (error) {
        console.error('Error forcing XP sync:', error);
        return false;
      }

      return true;

    } catch (error) {
      console.error('Error in UnifiedXPService.forceSyncXP:', error);
      return false;
    }
  }
}
