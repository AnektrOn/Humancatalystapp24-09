import { supabase } from '../integrations/supabase/client';

export interface MasterStat {
  id: string;
  name: string;
  display_name: string;
  description: string;
  color: string;
  icon: string;
}

export interface Skill {
  id: string;
  name: string;
  display_name: string;
  description: string;
  master_stat_id: string;
  max_value: number;
}

export interface UserSkill {
  id: string;
  user_id: string;
  skill_id: string;
  current_value: number;
  total_xp_earned: number;
  last_updated: string;
  skill?: Skill;
  master_stat?: MasterStat;
}

export interface UserMasterStat {
  id: string;
  user_id: string;
  master_stat_id: string;
  calculated_value: number;
  last_calculated: string;
  master_stat?: MasterStat;
}

export class SkillsServiceSimple {
  /**
   * Get all master stats
   */
  static async getMasterStats(): Promise<MasterStat[]> {
    const { data, error } = await supabase
      .from('master_stats' as any)
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching master stats:', error);
      throw error;
    }

    return data || [];
  }

  /**
   * Get user's master stats
   */
  static async getUserMasterStats(userId: string): Promise<UserMasterStat[]> {
    const { data, error } = await supabase
      .from('user_master_stats' as any)
      .select(`
        *,
        master_stat:master_stats(*)
      `)
      .eq('user_id', userId);

    if (error) {
      console.error('Error fetching user master stats:', error);
      throw error;
    }

    // Sort in JavaScript since Supabase can't order by nested fields
    return (data || []).sort((a, b) => {
      const nameA = a.master_stat?.name || '';
      const nameB = b.master_stat?.name || '';
      return nameA.localeCompare(nameB);
    });
  }

  /**
   * Get all skills
   */
  static async getSkills(): Promise<Skill[]> {
    const { data, error } = await supabase
      .from('skills' as any)
      .select(`
        *,
        master_stat:master_stats(*)
      `);

    if (error) {
      console.error('Error fetching skills:', error);
      throw error;
    }

    // Sort in JavaScript since Supabase can't order by nested fields
    return (data || []).sort((a, b) => {
      const masterStatA = a.master_stat?.name || '';
      const masterStatB = b.master_stat?.name || '';
      if (masterStatA !== masterStatB) {
        return masterStatA.localeCompare(masterStatB);
      }
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  /**
   * Get user's skills
   */
  static async getUserSkills(userId: string): Promise<UserSkill[]> {
    const { data, error } = await supabase
      .from('user_skills' as any)
      .select(`
        *,
        skill:skills(
          *,
          master_stat:master_stats(*)
        )
      `)
      .eq('user_id', userId);

    if (error) {
      console.error('Error fetching user skills:', error);
      throw error;
    }

    // Sort in JavaScript since Supabase can't order by nested fields
    return (data || []).sort((a, b) => {
      const masterStatA = a.skill?.master_stat?.name || '';
      const masterStatB = b.skill?.master_stat?.name || '';
      if (masterStatA !== masterStatB) {
        return masterStatA.localeCompare(masterStatB);
      }
      return (a.skill?.name || '').localeCompare(b.skill?.name || '');
    });
  }

  /**
   * Award XP for completing an activity (handles multiple skills)
   */
  static async awardActivityXP(
    userId: string,
    activityType: string,
    activityId: string
  ): Promise<void> {
    try {
      console.log('🏆 SKILLS SERVICE: Starting awardActivityXP', { 
        userId, 
        activityType, 
        activityId,
        timestamp: new Date().toISOString()
      });

      const { data, error } = await supabase.rpc('award_activity_skill_xp' as any, {
        user_uuid: userId,
        activity_type: activityType,
        activity_id: activityId
      });

      if (error) {
        console.error('❌ SKILLS SERVICE: Database RPC error:', error);
        console.error('Error details:', {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint
        });
        throw error;
      }

      console.log('✅ SKILLS SERVICE: Database RPC success:', {
        data,
        userId,
        activityType,
        activityId,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('💥 SKILLS SERVICE: Network/other error:', error);
      console.error('Full error object:', error);
      throw error;
    }
  }
} 