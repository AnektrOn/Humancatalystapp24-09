import { useState, useEffect, useCallback, useRef } from 'react';
import { SkillsServiceRebuilt } from '@/services/skillsServiceRebuilt';

interface UserSkill {
  id: string;
  user_id: string;
  skill_id: string;
  skill_name: string;
  current_level: number;
  max_level: number;
  experience_points: number;
  created_at: string;
  updated_at: string;
}

interface UserMasterStat {
  id: string;
  user_id: string;
  master_stat_id: string;
  master_stat_name: string;
  current_value: number;
  max_value: number;
  created_at: string;
  updated_at: string;
}

interface UseOptimizedSkillsReturn {
  // State
  userSkills: UserSkill[];
  userMasterStats: UserMasterStat[];
  radarData: any[];
  masterStatsData: any;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  refreshSkills: () => Promise<void>;
  refreshMasterStats: () => Promise<void>;
  refreshAll: () => Promise<void>;
  invalidateCache: () => void;
}

// Cache for skills data
const skillsCache = new Map<string, {
  data: {
    skills: UserSkill[];
    masterStats: UserMasterStat[];
    radarData: any[];
    masterStatsData: any;
  };
  timestamp: number;
  ttl: number;
}>();

const SKILLS_CACHE_TTL = 10 * 60 * 1000; // 10 minutes

export const useOptimizedSkills = (userId?: string): UseOptimizedSkillsReturn => {
  const [userSkills, setUserSkills] = useState<UserSkill[]>([]);
  const [userMasterStats, setUserMasterStats] = useState<UserMasterStat[]>([]);
  const [radarData, setRadarData] = useState<any[]>([]);
  const [masterStatsData, setMasterStatsData] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastFetchRef = useRef<number>(0);

  // Check cache for valid data
  const getCachedData = useCallback((cacheKey: string) => {
    const cached = skillsCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }
    return null;
  }, []);

  // Set cache data
  const setCachedData = useCallback((cacheKey: string, data: {
    skills: UserSkill[];
    masterStats: UserMasterStat[];
    radarData: any[];
    masterStatsData: any;
  }) => {
    skillsCache.set(cacheKey, {
      data,
      timestamp: Date.now(),
      ttl: SKILLS_CACHE_TTL
    });
  }, []);

  // Invalidate cache
  const invalidateCache = useCallback(() => {
    skillsCache.clear();
  }, []);

  // Generate radar data from skills
  const generateRadarData = useCallback((skills: UserSkill[]) => {
    return skills.slice(0, 6).map(skill => ({
      subject: skill.skill_name || 'Skill',
      A: skill.current_level || 0,
      fullMark: 100,
    }));
  }, []);

  // Generate master stats data object
  const generateMasterStatsData = useCallback((masterStats: UserMasterStat[]) => {
    const statsObj: any = {};
    masterStats.forEach(stat => {
      statsObj[stat.master_stat_name || 'stat'] = stat.current_value || 0;
    });
    return statsObj;
  }, []);

  // Load skills data with caching
  const loadSkillsData = useCallback(async (forceRefresh = false) => {
    if (!userId) {
      setUserSkills([]);
      setUserMasterStats([]);
      setRadarData([]);
      setMasterStatsData({});
      setIsLoading(false);
      return;
    }

    const cacheKey = `skills_${userId}`;

    // Check cache first (unless forcing refresh)
    if (!forceRefresh) {
      const cached = getCachedData(cacheKey);
      if (cached) {
        setUserSkills(cached.skills);
        setUserMasterStats(cached.masterStats);
        setRadarData(cached.radarData);
        setMasterStatsData(cached.masterStatsData);
        setIsLoading(false);
        return;
      }
    }

    // Prevent multiple simultaneous requests
    const now = Date.now();
    if (now - lastFetchRef.current < 1000) { // 1 second debounce
      return;
    }
    lastFetchRef.current = now;

    // Cancel previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    try {
      setIsLoading(true);
      setError(null);

      // Initialize user skills if needed
      await SkillsServiceRebuilt.initializeUserSkills(userId);
      
      const [skillsData, masterStatsData] = await Promise.all([
        SkillsServiceRebuilt.getUserSkills(userId),
        SkillsServiceRebuilt.getUserMasterStats(userId)
      ]);

      // Check if request was cancelled
      if (abortControllerRef.current.signal.aborted) {
        return;
      }

      // Convert to the format expected by UI
      const convertedSkills = skillsData.map((userSkill: any) => ({
        ...userSkill,
        skill: null // Will be populated by getSkillValue function
      }));
      
      const convertedMasterStats = masterStatsData.map((userMasterStat: any) => ({
        ...userMasterStat,
        master_stat: null // Will be populated by getMasterStatValue function
      }));

      // Generate derived data
      const newRadarData = generateRadarData(convertedSkills);
      const newMasterStatsData = generateMasterStatsData(convertedMasterStats);

      // Update state
      setUserSkills(convertedSkills);
      setUserMasterStats(convertedMasterStats);
      setRadarData(newRadarData);
      setMasterStatsData(newMasterStatsData);

      // Cache the result
      setCachedData(cacheKey, {
        skills: convertedSkills,
        masterStats: convertedMasterStats,
        radarData: newRadarData,
        masterStatsData: newMasterStatsData
      });

    } catch (err) {
      // Don't set error if request was cancelled
      if (abortControllerRef.current.signal.aborted) {
        return;
      }

      console.error('Error loading skills data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load skills data');
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [userId, getCachedData, setCachedData, generateRadarData, generateMasterStatsData]);

  // Refresh skills only
  const refreshSkills = useCallback(async () => {
    if (!userId) return;
    
    try {
      setIsLoading(true);
      const skillsData = await SkillsServiceRebuilt.getUserSkills(userId);
      const convertedSkills = skillsData.map((userSkill: any) => ({
        ...userSkill,
        skill: null
      }));
      
      const newRadarData = generateRadarData(convertedSkills);
      
      setUserSkills(convertedSkills);
      setRadarData(newRadarData);
      
      // Update cache
      const cacheKey = `skills_${userId}`;
      const cached = getCachedData(cacheKey);
      if (cached) {
        setCachedData(cacheKey, {
          ...cached,
          skills: convertedSkills,
          radarData: newRadarData
        });
      }
    } catch (err) {
      console.error('Error refreshing skills:', err);
      setError(err instanceof Error ? err.message : 'Failed to refresh skills');
    } finally {
      setIsLoading(false);
    }
  }, [userId, getCachedData, setCachedData, generateRadarData]);

  // Refresh master stats only
  const refreshMasterStats = useCallback(async () => {
    if (!userId) return;
    
    try {
      setIsLoading(true);
      const masterStatsData = await SkillsServiceRebuilt.getUserMasterStats(userId);
      const convertedMasterStats = masterStatsData.map((userMasterStat: any) => ({
        ...userMasterStat,
        master_stat: null
      }));
      
      const newMasterStatsData = generateMasterStatsData(convertedMasterStats);
      
      setUserMasterStats(convertedMasterStats);
      setMasterStatsData(newMasterStatsData);
      
      // Update cache
      const cacheKey = `skills_${userId}`;
      const cached = getCachedData(cacheKey);
      if (cached) {
        setCachedData(cacheKey, {
          ...cached,
          masterStats: convertedMasterStats,
          masterStatsData: newMasterStatsData
        });
      }
    } catch (err) {
      console.error('Error refreshing master stats:', err);
      setError(err instanceof Error ? err.message : 'Failed to refresh master stats');
    } finally {
      setIsLoading(false);
    }
  }, [userId, getCachedData, setCachedData, generateMasterStatsData]);

  // Refresh all data
  const refreshAll = useCallback(async () => {
    await loadSkillsData(true);
  }, [loadSkillsData]);

  // Load data on mount and when userId changes
  useEffect(() => {
    loadSkillsData();
  }, [loadSkillsData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    // State
    userSkills,
    userMasterStats,
    radarData,
    masterStatsData,
    isLoading,
    error,
    
    // Actions
    refreshSkills,
    refreshMasterStats,
    refreshAll,
    invalidateCache
  };
};

export default useOptimizedSkills;
