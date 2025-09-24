import { supabase } from '../integrations/supabase/client';

// Simple, flat data structures to avoid nested query issues
export interface SkillData {
  id: string;
  name: string;
  display_name: string;
  description: string;
  master_stat_id: string;
  max_value: number;
}

export interface MasterStatData {
  id: string;
  name: string;
  display_name: string;
  description: string;
  color: string;
  icon: string;
}

export interface UserSkillData {
  id: string;
  user_id: string;
  skill_id: string;
  current_value: number;
  total_xp_earned: number;
  last_updated: string;
}

export interface UserMasterStatData {
  id: string;
  user_id: string;
  master_stat_id: string;
  calculated_value: number;
  last_calculated: string;
}

// Combined data for UI
export interface SkillWithProgress {
  skill: SkillData;
  userProgress: UserSkillData | null;
  masterStat: MasterStatData;
}

export interface MasterStatWithProgress {
  masterStat: MasterStatData;
  userProgress: UserMasterStatData | null;
  skills: SkillWithProgress[];
}

export class SkillsServiceRebuilt {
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
   * Get all master stats with simple query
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
   * Get all skills with simple query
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
   * Get user's skill progress with simple query
   */
  static async getUserSkills(userId: string): Promise<UserSkillData[]> {
    try {
      const { data, error } = await supabase
        .from('user_skills')
        .select('*')
        .eq('user_id', userId)
        .order('last_updated', { ascending: false });

      if (error) {
        console.log('⚠️ Skills service unavailable, using fallback data:', error.message);
        return [];
      }

      console.log('✅ Fetched user skills:', (data || []).length);
      return data || [];
    } catch (error) {
      console.log('⚠️ Skills service network error, using fallback data:', error);
      return [];
    }
  }

  /**
   * Get user's master stat progress with simple query
   */
  static async getUserMasterStats(userId: string): Promise<UserMasterStatData[]> {
    try {
      const { data, error } = await supabase
        .from('user_master_stats')
        .select('*')
        .eq('user_id', userId)
        .order('last_calculated', { ascending: false });

      if (error) {
        console.error('❌ Error fetching user master stats:', error);
        throw error;
      }

      console.log('✅ Fetched user master stats:', (data || []).length);
      return data || [];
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
      
      // Fetch all data in parallel with simple queries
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

      const userSkillMap = new Map<string, UserSkillData>();
      userSkills.forEach(userSkill => userSkillMap.set(userSkill.skill_id, userSkill));

      const userMasterStatMap = new Map<string, UserMasterStatData>();
      userMasterStats.forEach(userMasterStat => userMasterStatMap.set(userMasterStat.master_stat_id, userMasterStat));

      // Combine data by master stat
      const result: MasterStatWithProgress[] = masterStats.map(masterStat => {
        // Find all skills for this master stat
        const masterStatSkills = skills
          .filter(skill => skill.master_stat_id === masterStat.id)
          .map(skill => ({
            skill,
            userProgress: userSkillMap.get(skill.id) || null,
            masterStat
          }));

        return {
          masterStat,
          userProgress: userMasterStatMap.get(masterStat.id) || null,
          skills: masterStatSkills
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
   * Award XP using simple database function call
   */
  static async awardActivityXP(
    userId: string,
    activityType: string,
    activityId: string
  ): Promise<boolean> {
    try {
      console.log('🏆 Awarding XP:', { userId, activityType, activityId });

      // First check if skill rewards exist for this activity
      const { data: rewardsCheck, error: rewardsError } = await supabase
        .from('skill_rewards')
        .select('*')
        .eq('activity_type', activityType)
        .eq('activity_id', activityId);
      
      console.log('🔍 Skill rewards found:', rewardsCheck);
      if (rewardsError) {
        console.error('❌ Error checking skill rewards:', rewardsError);
        return false;
      }
      
      if (!rewardsCheck || rewardsCheck.length === 0) {
        console.warn('⚠️ NO SKILL REWARDS FOUND for:', { activityType, activityId });
        console.warn('💡 This means no XP will be awarded. Check your skill_rewards table.');
        return false;
      }

      // Use a simple insert-based approach instead of complex RPC
      const { data, error } = await supabase.rpc('award_activity_skill_xp', {
        user_uuid: userId,
        activity_type: activityType,
        activity_id: activityId
      });

      if (error) {
        console.error('❌ Error awarding XP:', error);
        return false;
      }

      console.log('✅ XP awarded successfully:', data);
      
      // Clear cache to force fresh data on next fetch
      this.clearCache();
      
      return true;
    } catch (error) {
      console.error('💥 Failed to award XP:', error);
      return false;
    }
  }

  /**
   * Initialize user skills if they don't exist
   */
  static async initializeUserSkills(userId: string): Promise<boolean> {
    try {
      console.log('🔧 Initializing user skills for:', userId);

      const skills = await this.getSkills();
      const userSkills = await this.getUserSkills(userId);
      
      // Find skills that need initialization
      const existingSkillIds = new Set(userSkills.map(us => us.skill_id));
      const skillsToInitialize = skills.filter(skill => !existingSkillIds.has(skill.id));

      if (skillsToInitialize.length === 0) {
        console.log('✅ All user skills already initialized');
        return true;
      }

      console.log('🆕 Initializing', skillsToInitialize.length, 'new skills');

      // Insert missing user skills
      const newUserSkills = skillsToInitialize.map(skill => ({
        user_id: userId,
        skill_id: skill.id,
        current_value: 0,
        total_xp_earned: 0
      }));

      const { error } = await supabase
        .from('user_skills')
        .insert(newUserSkills);

      if (error) {
        console.error('❌ Error initializing user skills:', error);
        return false;
      }

      // Also initialize master stats
      await this.initializeMasterStats(userId);

      console.log('✅ User skills initialized successfully');
      this.clearCache();
      return true;

    } catch (error) {
      console.error('💥 Failed to initialize user skills:', error);
      return false;
    }
  }

  /**
   * Initialize user master stats if they don't exist
   */
  static async initializeMasterStats(userId: string): Promise<boolean> {
    try {
      const masterStats = await this.getMasterStats();
      const userMasterStats = await this.getUserMasterStats(userId);
      
      const existingMasterStatIds = new Set(userMasterStats.map(ums => ums.master_stat_id));
      const masterStatsToInitialize = masterStats.filter(ms => !existingMasterStatIds.has(ms.id));

      if (masterStatsToInitialize.length === 0) {
        return true;
      }

      const newUserMasterStats = masterStatsToInitialize.map(masterStat => ({
        user_id: userId,
        master_stat_id: masterStat.id,
        calculated_value: 0
      }));

      const { error } = await supabase
        .from('user_master_stats')
        .insert(newUserMasterStats);

      if (error) {
        console.error('❌ Error initializing master stats:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('💥 Failed to initialize master stats:', error);
      return false;
    }
  }

  /**
   * Get radar chart data (10 skill points = 0.1 chart value, max 100)
   */
  static getRadarChartData(combinedData: MasterStatWithProgress[]): any[] {
    // Your original 20 skills in the same order as Profile.tsx
    const radarData = [
      { subject: 'Neuroscience', skill_name: 'neuroscience_habit', fullName: 'Neuroscience', value: 0 },
      { subject: 'Psychology', skill_name: 'psychology_habit', fullName: 'Psychology', value: 0 },
      { subject: 'Quantum Understanding', skill_name: 'quantum_understanding_habit', fullName: 'Quantum Understanding', value: 0 },
      { subject: 'Reading', skill_name: 'reading_habit', fullName: 'Reading', value: 0 },
      { subject: 'Consistency', skill_name: 'consistency_habit', fullName: 'Consistency', value: 0 },
      { subject: 'Ritual Discipline', skill_name: 'ritual_discipline_habit', fullName: 'Ritual Discipline', value: 0 },
      { subject: 'Habit Tracking', skill_name: 'habit_tracking_habit', fullName: 'Habit Tracking', value: 0 },
      { subject: 'Awareness', skill_name: 'awareness_habit', fullName: 'Awareness', value: 0 },
      { subject: 'Shadow Work', skill_name: 'shadow_work_habit', fullName: 'Shadow Work', value: 0 },
      { subject: 'Meditation Habit', skill_name: 'meditation_habit', fullName: 'Meditation Habit', value: 0 },
      { subject: 'Community Engagement', skill_name: 'community_engagement_habit', fullName: 'Community Engagement', value: 0 },
      { subject: 'Advocacy', skill_name: 'advocacy_habit', fullName: 'Advocacy', value: 0 },
      { subject: 'Peer Coaching', skill_name: 'peer_coaching_habit', fullName: 'Peer Coaching', value: 0 },
      { subject: 'Movement', skill_name: 'movement_habit', fullName: 'Movement', value: 0 },
      { subject: 'Workout Habit', skill_name: 'workout_habit', fullName: 'Workout Habit', value: 0 },
      { subject: 'Nutrition', skill_name: 'nutrition_habit', fullName: 'Nutrition', value: 0 },
      { subject: 'Breathwork', skill_name: 'breathwork_habit', fullName: 'Breathwork', value: 0 },
      { subject: 'Creative Expression', skill_name: 'creative_expression_habit', fullName: 'Creative Expression', value: 0 },
      { subject: 'Adaptation', skill_name: 'adaptation_habit', fullName: 'Adaptation', value: 0 },
      { subject: 'Journaling Habit', skill_name: 'journaling_habit', fullName: 'Journaling Habit', value: 0 }
    ];

    // Create a flat array of all skills with progress
    const allSkillsWithProgress: SkillWithProgress[] = [];
    combinedData.forEach(masterStatData => {
      allSkillsWithProgress.push(...masterStatData.skills);
    });

    // Map user progress to radar data
    radarData.forEach(radarItem => {
      const matchingSkill = allSkillsWithProgress.find(skillData => 
        skillData.skill.name === radarItem.skill_name
      );
      
      if (matchingSkill && matchingSkill.userProgress) {
        // 10 skill points = 0.1 chart value (so 100 skill points = 1.0 chart value)
        // Max chart value is 100 (which would be 10,000 skill points)
        const chartValue = Math.min(matchingSkill.userProgress.current_value / 10, 100);
        radarItem.value = chartValue;
      }
    });

    console.log('📊 Radar chart data prepared:', radarData);
    return radarData;
  }

  /**
   * Get progress bar data for master stats
   */
  static getProgressBarData(combinedData: MasterStatWithProgress[]): any[] {
    return combinedData.map(masterStatData => ({
      name: masterStatData.masterStat.display_name,
      value: masterStatData.userProgress?.calculated_value || 0,
      color: masterStatData.masterStat.color,
      icon: masterStatData.masterStat.icon
    }));
  }
}
