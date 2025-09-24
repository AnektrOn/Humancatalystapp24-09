import { supabase } from '@/integrations/supabase/client';

export interface XPAwardResult {
  baseXP: number;
  modifiedXP: number;
  multiplier: number;
  eventActive: boolean;
  eventTitle?: string;
}

export interface XPTransaction {
  activity: string;
  baseXP: number;
  finalXP: number;
  modifiers: string[];
  timestamp: Date;
}

/**
 * Enhanced XP Service that applies cosmic event modifiers and other bonuses
 */
export class EnhancedXPService {
  /**
   * Award XP with automatic event modifier application
   */
  static async awardXP(
    baseXP: number,
    activityType: 'lesson' | 'quiz' | 'habit' | 'video_post' | 'achievement',
    schoolLevel?: 'ignition' | 'insight' | 'transformation' | 'godhood'
  ): Promise<XPAwardResult> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Apply event modifiers via database function
      const { data: modifiedXPData, error: modifierError } = await supabase
        .rpc('apply_event_modifiers_to_xp', {
          base_xp: baseXP,
          activity_school: schoolLevel
        });

      if (modifierError) {
        console.error('Error applying event modifiers:', modifierError);
        // Fall back to base XP if modifier fails
      }

      const finalXP = modifiedXPData || baseXP;
      const multiplier = baseXP > 0 ? finalXP / baseXP : 1;

      // Check for active XP boost from user
      const { data: userProgress, error: progressError } = await supabase
        .from('user_progress')
        .select('active_xp_boost_multiplier, xp_boost_expires_at')
        .eq('user_id', user.id)
        .single();

      let personalBoostMultiplier = 1;
      if (userProgress && !progressError) {
        const boostExpiry = userProgress.xp_boost_expires_at;
        if (boostExpiry && new Date(boostExpiry) > new Date()) {
          personalBoostMultiplier = userProgress.active_xp_boost_multiplier || 1;
        }
      }

      // Apply personal boost on top of event modifiers
      const totalXP = Math.round(finalXP * personalBoostMultiplier);
      const totalMultiplier = multiplier * personalBoostMultiplier;

      // Award the XP
      const { error: updateError } = await supabase
        .from('user_progress')
        .update({
          total_xp: supabase.sql`total_xp + ${totalXP}`,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (updateError) {
        console.error('Error updating user XP:', updateError);
        throw updateError;
      }

      // Update weekly XP for rival system
      const { error: weeklyXPError } = await supabase.rpc('add_weekly_xp', {
        user_uuid: user.id,
        xp_amount: totalXP
      });

      if (weeklyXPError) {
        console.error('Error updating weekly XP:', weeklyXPError);
        // Don't throw error - weekly XP is supplementary to main XP system
      }

      // Contribute to global events
      const { error: globalEventsError } = await supabase.rpc('award_xp_with_global_contribution', {
        user_uuid: user.id,
        xp_amount: totalXP,
        activity_type: activityType
      });

      if (globalEventsError) {
        console.error('Error contributing to global events:', globalEventsError);
        // Don't throw error - global events are supplementary
      }

      // Get event info for response
      const { data: eventData } = await supabase.rpc('get_active_cosmic_event');
      const activeEvent = eventData && eventData.length > 0 ? eventData[0] : null;

      return {
        baseXP,
        modifiedXP: totalXP,
        multiplier: totalMultiplier,
        eventActive: activeEvent !== null,
        eventTitle: activeEvent?.title
      };

    } catch (error) {
      console.error('Error in enhanced XP award:', error);
      throw error;
    }
  }

  /**
   * Get XP transaction history for analytics
   */
  static async getXPHistory(days: number = 7): Promise<XPTransaction[]> {
    // This would require additional database tracking
    // For now, return empty array as placeholder
    return [];
  }

  /**
   * Calculate potential XP with current modifiers (preview)
   */
  static async previewXP(
    baseXP: number,
    schoolLevel?: 'ignition' | 'insight' | 'transformation' | 'godhood'
  ): Promise<{
    baseXP: number;
    eventModifiedXP: number;
    personalBoostXP: number;
    finalXP: number;
    activeModifiers: string[];
  }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Get event modifiers
      const { data: eventXP } = await supabase.rpc('apply_event_modifiers_to_xp', {
        base_xp: baseXP,
        activity_school: schoolLevel
      });

      const eventModifiedXP = eventXP || baseXP;

      // Get personal boost
      const { data: userProgress } = await supabase
        .from('user_progress')
        .select('active_xp_boost_multiplier, xp_boost_expires_at')
        .eq('user_id', user.id)
        .single();

      let personalMultiplier = 1;
      if (userProgress?.xp_boost_expires_at && new Date(userProgress.xp_boost_expires_at) > new Date()) {
        personalMultiplier = userProgress.active_xp_boost_multiplier || 1;
      }

      const personalBoostXP = Math.round(eventModifiedXP * personalMultiplier);

      // Get active modifiers info
      const activeModifiers: string[] = [];
      
      const { data: eventData } = await supabase.rpc('get_active_cosmic_event');
      if (eventData && eventData.length > 0) {
        const event = eventData[0];
        if (event.event_modifier_json?.xp_multiplier > 1) {
          activeModifiers.push(`${event.event_modifier_json.xp_multiplier}x Event Bonus`);
        }
      }

      if (personalMultiplier > 1) {
        activeModifiers.push(`${personalMultiplier}x Personal Boost`);
      }

      return {
        baseXP,
        eventModifiedXP,
        personalBoostXP,
        finalXP: personalBoostXP,
        activeModifiers
      };

    } catch (error) {
      console.error('Error previewing XP:', error);
      return {
        baseXP,
        eventModifiedXP: baseXP,
        personalBoostXP: baseXP,
        finalXP: baseXP,
        activeModifiers: []
      };
    }
  }

  /**
   * Get current XP multiplier status
   */
  static async getMultiplierStatus(): Promise<{
    eventMultiplier: number;
    personalMultiplier: number;
    totalMultiplier: number;
    eventActive: boolean;
    boostActive: boolean;
    eventName?: string;
    boostExpiry?: Date;
  }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Get event info
      const { data: eventData } = await supabase.rpc('get_active_cosmic_event');
      const activeEvent = eventData && eventData.length > 0 ? eventData[0] : null;
      const eventMultiplier = activeEvent?.event_modifier_json?.xp_multiplier || 1;

      // Get personal boost
      const { data: userProgress } = await supabase
        .from('user_progress')
        .select('active_xp_boost_multiplier, xp_boost_expires_at')
        .eq('user_id', user.id)
        .single();

      let personalMultiplier = 1;
      let boostExpiry: Date | undefined;
      
      if (userProgress?.xp_boost_expires_at) {
        boostExpiry = new Date(userProgress.xp_boost_expires_at);
        if (boostExpiry > new Date()) {
          personalMultiplier = userProgress.active_xp_boost_multiplier || 1;
        } else {
          boostExpiry = undefined;
        }
      }

      return {
        eventMultiplier,
        personalMultiplier,
        totalMultiplier: eventMultiplier * personalMultiplier,
        eventActive: activeEvent !== null,
        boostActive: personalMultiplier > 1,
        eventName: activeEvent?.title,
        boostExpiry
      };

    } catch (error) {
      console.error('Error getting multiplier status:', error);
      return {
        eventMultiplier: 1,
        personalMultiplier: 1,
        totalMultiplier: 1,
        eventActive: false,
        boostActive: false
      };
    }
  }

  /**
   * Complete lesson with enhanced XP and fragment rewards
   */
  static async completeLessonEnhanced(
    lessonId: string,
    schoolLevel: 'ignition' | 'insight' | 'transformation' | 'godhood',
    baseXP: number = 50
  ): Promise<{
    xpResult: XPAwardResult;
    fragmentsAwarded: any[];
  }> {
    // Award XP with modifiers
    const xpResult = await this.awardXP(baseXP, 'lesson', schoolLevel);

    // Award fragments using existing service
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data: fragmentData } = await supabase.rpc('award_data_fragments', {
        user_uuid: user.id,
        activity_type: 'lesson',
        activity_school: schoolLevel
      });

      return {
        xpResult,
        fragmentsAwarded: fragmentData || []
      };
    } catch (error) {
      console.error('Error awarding fragments:', error);
      return {
        xpResult,
        fragmentsAwarded: []
      };
    }
  }
}
