import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import SkillsService, { 
  UserSkill, 
  UserMasterStat, 
  Skill, 
  MasterStat,
  SkillProgressHistory 
} from '@/services/skillsService';

interface UseSkillsReturn {
  // Data
  userSkills: UserSkill[];
  userMasterStats: UserMasterStat[];
  allSkills: Skill[];
  allMasterStats: MasterStat[];
  progressHistory: SkillProgressHistory[];
  
  // Loading states
  loading: boolean;
  loadingSkills: boolean;
  loadingMasterStats: boolean;
  loadingHistory: boolean;
  
  // Actions
  awardSkillXP: (skillName: string, xpAmount: number, activityType: string, activityId?: string) => Promise<void>;
  awardActivityXP: (activityType: string, activityId: string) => Promise<void>;
  refreshSkills: () => Promise<void>;
  refreshMasterStats: () => Promise<void>;
  refreshHistory: () => Promise<void>;
  
  // Utilities
  getSkillValue: (skillName: string) => number;
  getMasterStatValue: (masterStatName: string) => number;
  getSkillsByMasterStat: () => Record<string, UserSkill[]>;
  initializeWithMockData: () => Promise<void>;
}

export const useSkills = (userId?: string): UseSkillsReturn => {
  const [userSkills, setUserSkills] = useState<UserSkill[]>([]);
  const [userMasterStats, setUserMasterStats] = useState<UserMasterStat[]>([]);
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [allMasterStats, setAllMasterStats] = useState<MasterStat[]>([]);
  const [progressHistory, setProgressHistory] = useState<SkillProgressHistory[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [loadingMasterStats, setLoadingMasterStats] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // ========================================
  // FETCH FUNCTIONS
  // ========================================

  const fetchAllSkills = useCallback(async () => {
    try {
      setLoadingSkills(true);
      const skills = await SkillsService.getSkills();
      setAllSkills(skills);
    } catch (error) {
      console.error('Error fetching all skills:', error);
    } finally {
      setLoadingSkills(false);
    }
  }, []);

  const fetchAllMasterStats = useCallback(async () => {
    try {
      const masterStats = await SkillsService.getMasterStats();
      setAllMasterStats(masterStats);
    } catch (error) {
      console.error('Error fetching all master stats:', error);
    }
  }, []);

  const fetchUserSkills = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoadingSkills(true);
      const skills = await SkillsService.getUserSkills(userId);
      setUserSkills(skills);
    } catch (error) {
      console.error('Error fetching user skills:', error);
    } finally {
      setLoadingSkills(false);
    }
  }, [userId]);

  const fetchUserMasterStats = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoadingMasterStats(true);
      const masterStats = await SkillsService.getUserMasterStats(userId);
      setUserMasterStats(masterStats);
    } catch (error) {
      console.error('Error fetching user master stats:', error);
    } finally {
      setLoadingMasterStats(false);
    }
  }, [userId]);

  const fetchProgressHistory = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoadingHistory(true);
      const history = await SkillsService.getSkillProgressHistory(userId);
      setProgressHistory(history);
    } catch (error) {
      console.error('Error fetching progress history:', error);
    } finally {
      setLoadingHistory(false);
    }
  }, [userId]);

  // ========================================
  // REFRESH FUNCTIONS
  // ========================================

  const refreshSkills = useCallback(async () => {
    await fetchUserSkills();
  }, [fetchUserSkills]);

  const refreshMasterStats = useCallback(async () => {
    await fetchUserMasterStats();
  }, [fetchUserMasterStats]);

  const refreshHistory = useCallback(async () => {
    await fetchProgressHistory();
  }, [fetchProgressHistory]);

  // ========================================
  // XP AWARDING FUNCTIONS
  // ========================================

  const awardSkillXP = useCallback(async (
    skillName: string, 
    xpAmount: number, 
    activityType: string, 
    activityId?: string
  ) => {
    if (!userId) {
      throw new Error('User ID is required to award XP');
    }

    try {
      await SkillsService.awardSkillXP(userId, skillName, xpAmount, activityType, activityId);
      
      // Refresh data after awarding XP
      await Promise.all([
        fetchUserSkills(),
        fetchUserMasterStats(),
        fetchProgressHistory()
      ]);
    } catch (error) {
      console.error('Error awarding skill XP:', error);
      throw error;
    }
  }, [userId, fetchUserSkills, fetchUserMasterStats, fetchProgressHistory]);

  const awardActivityXP = useCallback(async (activityType: string, activityId: string) => {
    if (!userId) {
      throw new Error('User ID is required to award activity XP');
    }

    try {
      await SkillsService.awardActivityXP(userId, activityType, activityId);
      
      // Refresh data after awarding XP
      await Promise.all([
        fetchUserSkills(),
        fetchUserMasterStats(),
        fetchProgressHistory()
      ]);
    } catch (error) {
      console.error('Error awarding activity XP:', error);
      throw error;
    }
  }, [userId, fetchUserSkills, fetchUserMasterStats, fetchProgressHistory]);

  // ========================================
  // UTILITY FUNCTIONS
  // ========================================

  const getSkillValue = useCallback((skillName: string): number => {
    const skill = userSkills.find(us => us.skill?.name === skillName);
    return skill?.current_value || 0;
  }, [userSkills]);

  const getMasterStatValue = useCallback((masterStatName: string): number => {
    const masterStat = userMasterStats.find(ums => ums.master_stat?.name === masterStatName);
    return masterStat?.calculated_value || 0;
  }, [userMasterStats]);

  const getSkillsByMasterStat = useCallback((): Record<string, UserSkill[]> => {
    const grouped: Record<string, UserSkill[]> = {};
    
    for (const userSkill of userSkills) {
      const masterStatName = userSkill.skill?.master_stat?.name || 'unknown';
      if (!grouped[masterStatName]) {
        grouped[masterStatName] = [];
      }
      grouped[masterStatName].push(userSkill);
    }
    
    return grouped;
  }, [userSkills]);

  const initializeWithMockData = useCallback(async () => {
    if (!userId) {
      throw new Error('User ID is required to initialize mock data');
    }

    try {
      await SkillsService.initializeUserWithMockData(userId);
      
      // Refresh all data
      await Promise.all([
        fetchUserSkills(),
        fetchUserMasterStats(),
        fetchProgressHistory()
      ]);
    } catch (error) {
      console.error('Error initializing mock data:', error);
      throw error;
    }
  }, [userId, fetchUserSkills, fetchUserMasterStats, fetchProgressHistory]);

  // ========================================
  // INITIALIZATION
  // ========================================

  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      
      try {
        // Fetch static data (skills and master stats definitions)
        await Promise.all([
          fetchAllSkills(),
          fetchAllMasterStats()
        ]);
        
        // Fetch user-specific data if userId is provided
        if (userId) {
          await Promise.all([
            fetchUserSkills(),
            fetchUserMasterStats(),
            fetchProgressHistory()
          ]);
        }
      } catch (error) {
        console.error('Error initializing skills hook:', error);
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, [userId, fetchAllSkills, fetchAllMasterStats, fetchUserSkills, fetchUserMasterStats, fetchProgressHistory]);

  // ========================================
  // RETURN OBJECT
  // ========================================

  return {
    // Data
    userSkills,
    userMasterStats,
    allSkills,
    allMasterStats,
    progressHistory,
    
    // Loading states
    loading,
    loadingSkills,
    loadingMasterStats,
    loadingHistory,
    
    // Actions
    awardSkillXP,
    awardActivityXP,
    refreshSkills,
    refreshMasterStats,
    refreshHistory,
    
    // Utilities
    getSkillValue,
    getMasterStatValue,
    getSkillsByMasterStat,
    initializeWithMockData
  };
};

export default useSkills; 