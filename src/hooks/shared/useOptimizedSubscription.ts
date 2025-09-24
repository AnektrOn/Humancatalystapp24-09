import { useState, useEffect, useCallback, useRef } from 'react';
import { useUserRoles } from '@/hooks/useUserRoles';
import { subscriptionService } from '@/services/subscriptionService';
import { 
  SubscriptionPlan, 
  UserSubscription, 
  SubscriptionTier,
  SUBSCRIPTION_PLANS,
  getContentAccess
} from '@/types/subscription';

interface UseOptimizedSubscriptionReturn {
  // State
  userTier: SubscriptionTier;
  userSubscription: UserSubscription | null;
  subscriptionPlans: SubscriptionPlan[];
  isLoading: boolean;
  error: string | null;
  
  // Content access
  canAccessHabits: boolean;
  canAccessDashboard: boolean;
  canAccessToolbox: boolean;
  canAccessStellarNexus: boolean;
  canAccessPosts: boolean;
  canCreateCourses: boolean;
  canCreateGroups: boolean;
  canCreatePosts: boolean;
  canCreateToolbox: boolean;
  canAccessAdminPanel: boolean;
  maxPostsPerMonth: number;
  maxDifficultyLevel: number;
  
  // Actions
  createSubscription: (planId: string, userEmail: string, userName: string) => Promise<{ success: boolean; error?: string }>;
  cancelSubscription: () => Promise<{ success: boolean; error?: string }>;
  canUserViewPost: (postDifficulty: number) => Promise<boolean>;
  recordPostView: (postId: string) => Promise<void>;
  getPostsUsageThisMonth: () => Promise<number>;
  upgradeToTeacher: (isAutomatic?: boolean) => Promise<{ success: boolean; error?: string }>;
  
  // Utility
  refreshSubscription: () => Promise<void>;
  invalidateCache: () => void;
}

// Cache for subscription data
const subscriptionCache = new Map<string, {
  data: { tier: SubscriptionTier; subscription: UserSubscription | null };
  timestamp: number;
  ttl: number;
}>();

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export const useOptimizedSubscription = (): UseOptimizedSubscriptionReturn => {
  const { currentUser } = useUserRoles();
  const [userTier, setUserTier] = useState<SubscriptionTier>('free');
  const [userSubscription, setUserSubscription] = useState<UserSubscription | null>(null);
  const [subscriptionPlans] = useState<SubscriptionPlan[]>(SUBSCRIPTION_PLANS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastFetchRef = useRef<number>(0);

  // Content access derived from user tier
  const contentAccess = getContentAccess(userTier);
  
  // Debug logging (only in development)
  if (process.env.NODE_ENV === 'development') {
    console.log('useOptimizedSubscription Debug:', {
      userTier,
      contentAccess,
      currentUserId: currentUser?.id,
      cacheSize: subscriptionCache.size
    });
  }

  // Check cache for valid data
  const getCachedData = useCallback((userId: string) => {
    const cached = subscriptionCache.get(userId);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }
    return null;
  }, []);

  // Set cache data
  const setCachedData = useCallback((userId: string, data: { tier: SubscriptionTier; subscription: UserSubscription | null }) => {
    subscriptionCache.set(userId, {
      data,
      timestamp: Date.now(),
      ttl: CACHE_TTL
    });
  }, []);

  // Invalidate cache
  const invalidateCache = useCallback(() => {
    subscriptionCache.clear();
  }, []);

  // Load user subscription with caching
  const loadUserSubscription = useCallback(async (forceRefresh = false) => {
    if (!currentUser?.id) {
      setUserTier('free');
      setUserSubscription(null);
      setIsLoading(false);
      return;
    }

    // Check cache first (unless forcing refresh)
    if (!forceRefresh) {
      const cached = getCachedData(currentUser.id);
      if (cached) {
        setUserTier(cached.tier);
        setUserSubscription(cached.subscription);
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

      const [tier, subscription] = await Promise.all([
        subscriptionService.getUserTier(currentUser.id),
        subscriptionService.getUserSubscription(currentUser.id)
      ]);

      // Check if request was cancelled
      if (abortControllerRef.current.signal.aborted) {
        return;
      }

      setUserTier(tier);
      setUserSubscription(subscription);

      // Cache the result
      setCachedData(currentUser.id, { tier, subscription });

    } catch (err) {
      // Don't set error if request was cancelled
      if (abortControllerRef.current.signal.aborted) {
        return;
      }

      console.error('Error loading user subscription:', err);
      setError(err instanceof Error ? err.message : 'Failed to load subscription');
      setUserTier('free');
      setUserSubscription(null);
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [currentUser?.id, getCachedData, setCachedData]);

  // Refresh subscription data
  const refreshSubscription = useCallback(async () => {
    await loadUserSubscription(true);
  }, [loadUserSubscription]);

  // Create new subscription
  const createSubscription = useCallback(async (
    planId: string, 
    userEmail: string, 
    userName: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await subscriptionService.createSubscription(planId, userEmail, userName);
      if (result.success) {
        // Invalidate cache and refresh
        invalidateCache();
        await refreshSubscription();
      }
      return result;
    } catch (err) {
      console.error('Error creating subscription:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to create subscription' };
    }
  }, [invalidateCache, refreshSubscription]);

  // Cancel subscription
  const cancelSubscription = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await subscriptionService.cancelSubscription();
      if (result.success) {
        // Invalidate cache and refresh
        invalidateCache();
        await refreshSubscription();
      }
      return result;
    } catch (err) {
      console.error('Error cancelling subscription:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to cancel subscription' };
    }
  }, [invalidateCache, refreshSubscription]);

  // Check if user can view post
  const canUserViewPost = useCallback(async (postDifficulty: number): Promise<boolean> => {
    try {
      return await subscriptionService.canUserViewPost(postDifficulty);
    } catch (err) {
      console.error('Error checking post access:', err);
      return false;
    }
  }, []);

  // Record post view
  const recordPostView = useCallback(async (postId: string): Promise<void> => {
    try {
      await subscriptionService.recordPostView(postId);
    } catch (err) {
      console.error('Error recording post view:', err);
    }
  }, []);

  // Get posts usage this month
  const getPostsUsageThisMonth = useCallback(async (): Promise<number> => {
    try {
      return await subscriptionService.getPostsUsageThisMonth();
    } catch (err) {
      console.error('Error getting posts usage:', err);
      return 0;
    }
  }, []);

  // Upgrade to teacher
  const upgradeToTeacher = useCallback(async (isAutomatic = false): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await subscriptionService.upgradeToTeacher(isAutomatic);
      if (result.success) {
        // Invalidate cache and refresh
        invalidateCache();
        await refreshSubscription();
      }
      return result;
    } catch (err) {
      console.error('Error upgrading to teacher:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Failed to upgrade to teacher' };
    }
  }, [invalidateCache, refreshSubscription]);

  // Load subscription on mount and when user changes
  useEffect(() => {
    loadUserSubscription();
  }, [loadUserSubscription]);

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
    userTier,
    userSubscription,
    subscriptionPlans,
    isLoading,
    error,
    
    // Content access
    canAccessHabits: contentAccess.habits,
    canAccessDashboard: contentAccess.dashboard,
    canAccessToolbox: contentAccess.toolbox,
    canAccessStellarNexus: contentAccess.stellarNexus,
    canAccessPosts: contentAccess.posts,
    canCreateCourses: contentAccess.createCourses,
    canCreateGroups: contentAccess.createGroups,
    canCreatePosts: contentAccess.createPosts,
    canCreateToolbox: contentAccess.createToolbox,
    canAccessAdminPanel: contentAccess.adminPanel,
    maxPostsPerMonth: contentAccess.maxPostsPerMonth,
    maxDifficultyLevel: contentAccess.maxDifficultyLevel,
    
    // Actions
    createSubscription,
    cancelSubscription,
    canUserViewPost,
    recordPostView,
    getPostsUsageThisMonth,
    upgradeToTeacher,
    
    // Utility
    refreshSubscription,
    invalidateCache
  };
};

export default useOptimizedSubscription;
