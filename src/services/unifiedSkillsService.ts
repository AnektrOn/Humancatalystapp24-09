import { supabase } from '@/integrations/supabase/client';

// ========================================
// UNIFIED SKILLS SERVICE
// ========================================
// Comprehensive skills service that fixes all data mapping issues
// Provides consistent API for skills data with proper error handling

export interface SkillData {
  id: string;
  name: string;
  display_name: string;
  description: string;
  master_stat_id: string;
  max_value: number;
  created_at: string;
  updated_at: string;
}

export interface MasterStatData {
  id: string;
  name: string;
  display_name: string;
  description: string;
  color: string;
  icon: string;
  created_at: string;
  updated_at: string;
}

export interface UserSkillData {
  id: string;
  user_id: string;
  skill_id: string;
  current_value: number;
  total_xp_earned: number;
  last_updated: string;
  created_at: string;
}

export interface UserMasterStatData {
  id: string;
  user_id: string;
  master_stat_id: string;
  calculated_value: number;
  last_calculated: string;
  created_at: string;
}

// Combined data structures for UI
export interface SkillWithProgress {
  skill: SkillData;
  userProgress: UserSkillData | null;
  masterStat: MasterStatData;
  skill_name: string;
  current_level: number;
  total_xp_earned: number;
}

export interface MasterStatWithProgress {
  masterStat: MasterStatData;
  userProgress: UserMasterStatData | null;
  skills: SkillWithProgress[];
  master_stat_name: string;
  current_value: number;
}

// UI-specific data structures
export interface RadarChartData {
  subject: string;
  A: number;
  fullMark: number;
}

export interface ProgressBarData {
  [key: string]: number;
}

export interface SkillsDisplayData {
  userSkills: SkillWithProgress[];
  userMasterStats: MasterStatWithProgress[];
  radarData: RadarChartData[];
  masterStatsData: ProgressBarData;
}

export class UnifiedSkillsService {
  private static cache: {
    skills: SkillData[] | null;
    masterStats: MasterStatData[] | null;
    lastFetch: number;
  } = {
    skills: null,
    masterStats: null,
    lastFetch: 0
  };

  private static CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  /**
   * Clear cache to force fresh data fetch
   */
  static clearCache(): void {
    this.cache = {
      skills: null,
      masterStats: null,
      lastFetch: 0
    };
  }

  /**
   * Get all skills with caching
   */
  static async getSkills(): Promise<SkillData[]> {
    const now = Date.now();
    if (this.cache.skills && (now - this.cache.lastFetch) < this.CACHE_DURATION) {
      return this.cache.skills;
    }

    try {
      const { data, error } = await supabase
        .from('skills')
        .select('*')
        .order('name');

      if (error) {
        console.error('❌ Error fetching skills:', error);
        throw error;
      }

      const skills = data || [];
      this.cache.skills = skills;
      this.cache.lastFetch = now;
      
      console.log('✅ Fetched skills:', skills.length);
      return skills;
    } catch (error) {
      console.error('💥 Failed to fetch skills:', error);
      return [];
    }
  }

  /**
   * Get all master stats with caching
   */
  static async getMasterStats(): Promise<MasterStatData[]> {
    const now = Date.now();
    if (this.cache.masterStats && (now - this.cache.lastFetch) < this.CACHE_DURATION) {
      return this.cache.masterStats;
    }

    try {
      const { data, error } = await supabase
        .from('master_stats')
        .select('*')
        .order('name');

      if (error) {
        console.error('❌ Error fetching master stats:', error);
        throw error;
      }

      const masterStats = data || [];
      this.cache.masterStats = masterStats;
      this.cache.lastFetch = now;
      
      console.log('✅ Fetched master stats:', masterStats.length);
      return masterStats;
    } catch (error) {
      console.error('💥 Failed to fetch master stats:', error);
      return [];
    }
  }

  /**
   * Get user skills with proper data mapping
   */
  static async getUserSkills(userId: string): Promise<SkillWithProgress[]> {
    try {
      // Skip database query for anonymous user
      if (userId === '00000000-0000-0000-0000-000000000000' || userId === 'anonymous') {
        console.log('🔄 Skipping user skills fetch for anonymous user');
        return [];
      }

      console.log('🔄 Fetching user skills for:', userId);

      const { data, error } = await supabase
        .from('user_skills')
        .select(`
          *,
          skills:skill_id (
            *,
            master_stats:master_stat_id (*)
          )
        `)
        .eq('user_id', userId);

      if (error) {
        console.error('❌ Error fetching user skills:', error);
        throw error;
      }

      const userSkills = data || [];
      console.log('📊 Raw user skills data:', userSkills);

      // Map to the expected format
      const mappedSkills: SkillWithProgress[] = userSkills.map((userSkill: any) => {
        const skill = userSkill.skills;
        const masterStat = skill?.master_stats;

        return {
          skill: skill || {} as SkillData,
          userProgress: userSkill,
          masterStat: masterStat || {} as MasterStatData,
          skill_name: skill?.display_name || skill?.name || 'Unknown Skill',
          current_level: userSkill.current_value || 0,
          total_xp_earned: userSkill.total_xp_earned || 0
        };
      });

      console.log('✅ Mapped user skills:', mappedSkills.length);
      return mappedSkills;
    } catch (error) {
      console.error('💥 Failed to fetch user skills:', error);
      return [];
    }
  }

  /**
   * Get user master stats with proper data mapping
   */
  static async getUserMasterStats(userId: string): Promise<MasterStatWithProgress[]> {
    try {
      // Skip database query for anonymous user
      if (userId === '00000000-0000-0000-0000-000000000000' || userId === 'anonymous') {
        console.log('🔄 Skipping user master stats fetch for anonymous user');
        return [];
      }

      console.log('🔄 Fetching user master stats for:', userId);

      const { data, error } = await supabase
        .from('user_master_stats')
        .select(`
          *,
          master_stats:master_stat_id (*)
        `)
        .eq('user_id', userId);

      if (error) {
        console.error('❌ Error fetching user master stats:', error);
        throw error;
      }

      const userMasterStats = data || [];
      console.log('📊 Raw user master stats data:', userMasterStats);

      // Map to the expected format
      const mappedMasterStats: MasterStatWithProgress[] = userMasterStats.map((userMasterStat: any) => {
        const masterStat = userMasterStat.master_stats;

        return {
          masterStat: masterStat || {} as MasterStatData,
          userProgress: userMasterStat,
          skills: [], // Will be populated by getCombinedSkillData
          master_stat_name: masterStat?.display_name || masterStat?.name || 'Unknown Master Stat',
          current_value: userMasterStat.calculated_value || 0
        };
      });

      console.log('✅ Mapped user master stats:', mappedMasterStats.length);
      return mappedMasterStats;
    } catch (error) {
      console.error('💥 Failed to fetch user master stats:', error);
      return [];
    }
  }

  /**
   * Get combined skill data for UI display
   */
  static async getCombinedSkillData(userId: string): Promise<MasterStatWithProgress[]> {
    try {
      console.log('🔄 Fetching combined skill data for user:', userId);
      
      // Fetch all data in parallel
      const [masterStats, skills, userSkills, userMasterStats] = await Promise.all([
        this.getMasterStats(),
        this.getSkills(),
        this.getUserSkills(userId),
        this.getUserMasterStats(userId)
      ]);

      console.log('📊 Data fetched:', {
        masterStats: masterStats.length,
        skills: skills.length,
        userSkills: userSkills.length,
        userMasterStats: userMasterStats.length
      });

      // Create lookup maps for efficient joining
      const skillMap = new Map<string, SkillData>();
      skills.forEach(skill => skillMap.set(skill.id, skill));

      const userSkillMap = new Map<string, SkillWithProgress>();
      userSkills.forEach(userSkill => userSkillMap.set(userSkill.skill.id, userSkill));

      const userMasterStatMap = new Map<string, MasterStatWithProgress>();
      userMasterStats.forEach(userMasterStat => userMasterStatMap.set(userMasterStat.masterStat.id, userMasterStat));

      // Combine data by master stat
      const result: MasterStatWithProgress[] = masterStats.map(masterStat => {
        // Find all skills for this master stat
        const masterStatSkills = skills
          .filter(skill => skill.master_stat_id === masterStat.id)
          .map(skill => {
            const userSkill = userSkillMap.get(skill.id);
            return {
              skill,
              userProgress: userSkill?.userProgress || null,
              masterStat,
              skill_name: skill.display_name || skill.name,
              current_level: userSkill?.current_level || 0,
              total_xp_earned: userSkill?.total_xp_earned || 0
            };
          });

        const userMasterStat = userMasterStatMap.get(masterStat.id);

        return {
          masterStat,
          userProgress: userMasterStat?.userProgress || null,
          skills: masterStatSkills,
          master_stat_name: masterStat.display_name || masterStat.name,
          current_value: userMasterStat?.current_value || 0
        };
      });

      console.log('✅ Combined skill data prepared:', result.length, 'master stats');
      return result;

    } catch (error) {
      console.error('💥 Failed to get combined skill data:', error);
      return [];
    }
  }

  /**
   * Generate radar chart data
   */
  static getRadarChartData(combinedData: MasterStatWithProgress[]): RadarChartData[] {
    try {
      // Get top 6 skills across all master stats
      const allSkills = combinedData
        .flatMap(masterStat => masterStat.skills)
        .sort((a, b) => b.current_level - a.current_level)
        .slice(0, 6);

      return allSkills.map(skill => ({
        subject: skill.skill_name,
        A: skill.current_level,
        fullMark: 100
      }));
    } catch (error) {
      console.error('💥 Failed to generate radar chart data:', error);
      return [];
    }
  }

  /**
   * Generate progress bar data
   */
  static getProgressBarData(combinedData: MasterStatWithProgress[]): ProgressBarData {
    try {
      const progressData: ProgressBarData = {};
      
      combinedData.forEach(masterStat => {
        const key = masterStat.master_stat_name.toLowerCase().replace(/[^a-z0-9]/g, '_');
        progressData[key] = masterStat.current_value;
      });

      return progressData;
    } catch (error) {
      console.error('💥 Failed to generate progress bar data:', error);
      return {};
    }
  }

  /**
   * Get complete skills display data for UI
   */
  static async getSkillsDisplayData(userId: string): Promise<SkillsDisplayData> {
    try {
      console.log('🔄 Getting complete skills display data for:', userId);

      const combinedData = await this.getCombinedSkillData(userId);
      
      // Extract individual components
      const userSkills = combinedData.flatMap(masterStat => masterStat.skills);
      const userMasterStats = combinedData;
      const radarData = this.getRadarChartData(combinedData);
      const masterStatsData = this.getProgressBarData(combinedData);

      const result: SkillsDisplayData = {
        userSkills,
        userMasterStats,
        radarData,
        masterStatsData
      };

      console.log('✅ Skills display data prepared:', {
        userSkills: result.userSkills.length,
        userMasterStats: result.userMasterStats.length,
        radarData: result.radarData.length,
        masterStatsData: Object.keys(result.masterStatsData).length
      });

      return result;
    } catch (error) {
      console.error('💥 Failed to get skills display data:', error);
      return {
        userSkills: [],
        userMasterStats: [],
        radarData: [],
        masterStatsData: {}
      };
    }
  }

  /**
   * Initialize user skills if they don't exist
   */
  static async initializeUserSkills(userId: string): Promise<boolean> {
    try {
      // Skip database query for anonymous user
      if (userId === '00000000-0000-0000-0000-000000000000' || userId === 'anonymous') {
        console.log('🔄 Skipping user skills initialization for anonymous user');
        return true;
      }

      console.log('🔄 Initializing user skills for:', userId);

      // Get all skills
      const skills = await this.getSkills();
      if (skills.length === 0) {
        console.warn('⚠️ No skills found in database');
        return false;
      }

      // Check existing user skills
      const { data: existingSkills, error: checkError } = await supabase
        .from('user_skills')
        .select('skill_id')
        .eq('user_id', userId);

      if (checkError) {
        console.error('❌ Error checking existing user skills:', checkError);
        return false;
      }

      const existingSkillIds = new Set(existingSkills?.map(s => s.skill_id) || []);
      const missingSkills = skills.filter(skill => !existingSkillIds.has(skill.id));

      if (missingSkills.length === 0) {
        console.log('✅ User skills already initialized');
        return true;
      }

      // Create missing user skills
      const userSkillsToInsert = missingSkills.map(skill => ({
        user_id: userId,
        skill_id: skill.id,
        current_value: 0,
        total_xp_earned: 0
      }));

      const { error: insertError } = await supabase
        .from('user_skills')
        .insert(userSkillsToInsert);

      if (insertError) {
        console.error('❌ Error inserting user skills:', insertError);
        return false;
      }

      console.log('✅ Initialized user skills:', missingSkills.length, 'skills');
      return true;
    } catch (error) {
      console.error('💥 Failed to initialize user skills:', error);
      return false;
    }
  }

  /**
   * Award XP to a specific skill
   */
  static async awardSkillXP(
    userId: string,
    skillId: string,
    xpAmount: number
  ): Promise<boolean> {
    try {
      console.log('🔄 Awarding skill XP:', { userId, skillId, xpAmount });

      const { error } = await supabase
        .from('user_skills')
        .update({
          current_value: supabase.sql`current_value + ${xpAmount}`,
          total_xp_earned: supabase.sql`total_xp_earned + ${xpAmount}`,
          last_updated: new Date().toISOString()
        })
        .eq('user_id', userId)
        .eq('skill_id', skillId);

      if (error) {
        console.error('❌ Error awarding skill XP:', error);
        return false;
      }

      console.log('✅ Skill XP awarded successfully');
      return true;
    } catch (error) {
      console.error('💥 Failed to award skill XP:', error);
      return false;
    }
  }

  /**
   * Get skills summary for a user
   */
  static async getSkillsSummary(userId: string): Promise<{
    totalSkills: number;
    totalXP: number;
    averageLevel: number;
    topSkill: string;
    topLevel: number;
  }> {
    try {
      const userSkills = await this.getUserSkills(userId);
      
      if (userSkills.length === 0) {
        return {
          totalSkills: 0,
          totalXP: 0,
          averageLevel: 0,
          topSkill: 'None',
          topLevel: 0
        };
      }

      const totalXP = userSkills.reduce((sum, skill) => sum + skill.total_xp_earned, 0);
      const averageLevel = userSkills.reduce((sum, skill) => sum + skill.current_level, 0) / userSkills.length;
      const topSkill = userSkills.reduce((top, skill) => 
        skill.current_level > top.current_level ? skill : top
      );

      return {
        totalSkills: userSkills.length,
        totalXP,
        averageLevel: Math.round(averageLevel),
        topSkill: topSkill.skill_name,
        topLevel: topSkill.current_level
      };
    } catch (error) {
      console.error('💥 Failed to get skills summary:', error);
      return {
        totalSkills: 0,
        totalXP: 0,
        averageLevel: 0,
        topSkill: 'Error',
        topLevel: 0
      };
    }
  }
}

export default UnifiedSkillsService;
