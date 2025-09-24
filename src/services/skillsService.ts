import { supabase } from '@/integrations/supabase/client';

// ========================================
// TYPES
// ========================================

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
  // Included when joining master_stats in select
  master_stat?: MasterStat;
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

export interface SkillReward {
  id: string;
  activity_type: string;
  activity_id: string;
  skill_id: string;
  xp_reward: number;
  skill_value_increase: number;
  skill?: Skill;
}

export interface SkillProgressHistory {
  id: string;
  user_id: string;
  skill_id: string;
  activity_type: string;
  activity_id?: string;
  previous_value: number;
  new_value: number;
  xp_earned: number;
  created_at: string;
  skill?: Skill;
}

// ========================================
// SKILLS SERVICE
// ========================================

export class SkillsService {
  // ========================================
  // MASTER STATS
  // ========================================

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

    return (data as any as MasterStat[]) || [];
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
    return ((data as any as UserMasterStat[]) || []).sort((a, b) => {
      const nameA = a.master_stat?.name || '';
      const nameB = b.master_stat?.name || '';
      return nameA.localeCompare(nameB);
    });
  }

  // ========================================
  // INDIVIDUAL SKILLS
  // ========================================

  /**
   * Get all skills with their master stats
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
    return ((data as any as Skill[]) || []).sort((a, b) => {
      const masterStatA = a.master_stat?.name || '';
      const masterStatB = b.master_stat?.name || '';
      if (masterStatA !== masterStatB) {
        return masterStatA.localeCompare(masterStatB);
      }
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  /**
   * Get user's skills with current values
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
    return ((data as any as UserSkill[]) || []).sort((a, b) => {
      const masterStatA = a.skill?.master_stat?.name || '';
      const masterStatB = b.skill?.master_stat?.name || '';
      if (masterStatA !== masterStatB) {
        return masterStatA.localeCompare(masterStatB);
      }
      return (a.skill?.name || '').localeCompare(b.skill?.name || '');
    });
  }

  /**
   * Get or create user skill record
   */
  static async getUserSkill(userId: string, skillName: string): Promise<UserSkill | null> {
    // First get the skill
    const { data: skillData, error: skillError } = await supabase
      .from('skills' as any)
      .select('*')
      .eq('name', skillName)
      .single();

    if (skillError || !skillData) {
      console.error('Error fetching skill:', skillError);
      return null;
    }

    // Then get or create user skill
    const { data, error } = await supabase
      .from('user_skills' as any)
      .select(`
        *,
        skill:skills(
          *,
          master_stat:master_stats(*)
        )
      `)
      .eq('user_id', userId)
      .eq('skill_id', (skillData as any).id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching user skill:', error);
      throw error;
    }

    if (!data) {
      // Create new user skill record
      const { data: newData, error: insertError } = await supabase
        .from('user_skills' as any)
        .insert({
          user_id: userId,
          skill_id: (skillData as any).id,
          current_value: 0,
          total_xp_earned: 0
        })
        .select(`
          *,
          skill:skills(
            *,
            master_stat:master_stats(*)
          )
        `)
        .single();

      if (insertError) {
        console.error('Error creating user skill:', insertError);
        throw insertError;
      }

      return newData as any as UserSkill;
    }

    return data as any as UserSkill;
  }

  // ========================================
  // SKILL REWARDS
  // ========================================

  /**
   * Get skill rewards for an activity
   */
  static async getSkillRewards(activityType: string, activityId: string): Promise<SkillReward[]> {
    const { data, error } = await supabase
      .from('skill_rewards' as any)
      .select(`
        *,
        skill:skills(
          *,
          master_stat:master_stats(*)
        )
      `)
      .eq('activity_type', activityType)
      .eq('activity_id', activityId);

    if (error) {
      console.error('Error fetching skill rewards:', error);
      throw error;
    }

    return (data as any as SkillReward[]) || [];
  }

  // ========================================
  // XP AWARDING
  // ========================================

  /**
   * Award XP to a specific skill using the database function
   */
  static async awardSkillXP(
    userId: string,
    skillName: string,
    xpAmount: number,
    activityType: string,
    activityId?: string
  ): Promise<void> {
    try {
      console.log('Calling award_skill_xp RPC with:', {
        user_uuid: userId,
        skill_name: skillName,
        xp_amount: xpAmount,
        activity_type: activityType,
        activity_id: activityId
      });

      const { data, error } = await supabase.rpc('award_skill_xp' as any, {
        user_uuid: userId,
        skill_name: skillName,
        xp_amount: xpAmount,
        activity_type: activityType,
        activity_id: activityId
      });

      if (error) {
        console.error('Error awarding skill XP:', error);
        throw error;
      }

      console.log('Successfully awarded skill XP:', data);
    } catch (error) {
      console.error('Network error awarding skill XP:', error);
      throw error;
    }
  }

  /**
   * Award XP for completing an activity (handles multiple skills)
   */
  static async awardActivityXP(
    userId: string,
    activityType: string,
    activityId: string
  ): Promise<void> {
    // Get all rewards for this activity
    const rewards = await this.getSkillRewards(activityType, activityId);

    // Award XP to each skill
    for (const reward of rewards) {
      await this.awardSkillXP(
        userId,
        reward.skill!.name,
        reward.xp_reward,
        activityType,
        activityId
      );
    }
  }

  // ========================================
  // PROGRESS HISTORY
  // ========================================

  /**
   * Get user's skill progress history
   */
  static async getSkillProgressHistory(
    userId: string,
    limit: number = 50
  ): Promise<SkillProgressHistory[]> {
    const { data, error } = await supabase
      .from('skill_progress_history' as any)
      .select(`
        *,
        skill:skills(
          *,
          master_stat:master_stats(*)
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching skill progress history:', error);
      throw error;
    }

    return (data as any as SkillProgressHistory[]) || [];
  }

  // ========================================
  // UTILITY FUNCTIONS
  // ========================================

  /**
   * Get skills grouped by master stat
   */
  static async getSkillsByMasterStat(): Promise<Record<string, Skill[]>> {
    const skills = await this.getSkills();
    const grouped: Record<string, Skill[]> = {};

    for (const skill of skills) {
      const masterStatName = skill.master_stat?.name || 'unknown';
      if (!grouped[masterStatName]) {
        grouped[masterStatName] = [];
      }
      grouped[masterStatName].push(skill);
    }

    return grouped;
  }

  /**
   * Get user skills grouped by master stat
   */
  static async getUserSkillsByMasterStat(userId: string): Promise<Record<string, UserSkill[]>> {
    const userSkills = await this.getUserSkills(userId);
    const grouped: Record<string, UserSkill[]> = {};

    for (const userSkill of userSkills) {
      const masterStatName = userSkill.skill?.master_stat?.name || 'unknown';
      if (!grouped[masterStatName]) {
        grouped[masterStatName] = [];
      }
      grouped[masterStatName].push(userSkill);
    }

    return grouped;
  }

  /**
   * Calculate master stat value from user skills
   */
  static calculateMasterStatValue(userSkills: UserSkill[], masterStatName: string): number {
    const relevantSkills = userSkills.filter(
      us => us.skill?.master_stat?.name === masterStatName
    );

    if (relevantSkills.length === 0) return 0;

    const total = relevantSkills.reduce((sum, us) => sum + us.current_value, 0);
    return Math.round(total / relevantSkills.length);
  }

  // ========================================
  // MOCK DATA FOR DEVELOPMENT
  // ========================================

  /**
   * Initialize user with mock skill data (for development)
   */
  static async initializeUserWithMockData(userId: string): Promise<void> {
    const mockData = {
      movement: 80,
      workout_habit: 65,
      nutrition: 90,
      breathwork: 55,
      creative_expression: 70,
      adaptation: 60,
      journaling_habit: 50,
      neuroscience: 85,
      psychology: 75,
      quantum_understanding: 40,
      reading: 95,
      consistency: 60,
      ritual_discipline: 45,
      habit_tracking: 88,
      awareness: 77,
      shadow_work: 66,
      meditation_habit: 58,
      community_engagement: 82,
      advocacy: 73,
      peer_coaching: 68
    };

    // Award XP for each skill to set initial values
    for (const [skillName, value] of Object.entries(mockData)) {
      await this.awardSkillXP(
        userId,
        skillName,
        value,
        'initialization',
        'mock-data'
      );
    }
  }
}

// ========================================
// EXPORT DEFAULT INSTANCE
// ========================================

export default SkillsService; 