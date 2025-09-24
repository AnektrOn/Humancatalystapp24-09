import { useState, useEffect, useCallback } from 'react';
import { useUserRoles } from '@/hooks/useUserRoles';
import { subscriptionService } from '@/services/subscriptionService';
import { 
  SubscriptionPlan, 
  UserSubscription, 
  SubscriptionTier,
  SUBSCRIPTION_PLANS,
  getContentAccess
} from '@/types/subscription';

interface UseSubscriptionReturn {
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
}

export const useSubscription = (): UseSubscriptionReturn => {
  const { currentUser } = useUserRoles();
  const [userTier, setUserTier] = useState<SubscriptionTier>('free');
  const [userSubscription, setUserSubscription] = useState<UserSubscription | null>(null);
  const [subscriptionPlans] = useState<SubscriptionPlan[]>(SUBSCRIPTION_PLANS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Content access derived from user tier
  const contentAccess = getContentAccess(userTier);
  
  // Debug logging
  console.log('useSubscription Debug:', {
    userTier,
    contentAccess,
    currentUserId: currentUser?.id
  });

  // Load user subscription on mount and when user changes
  const loadUserSubscription = useCallback(async () => {
    if (!currentUser?.id) {
      setUserTier('free');
      setUserSubscription(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const [tier, subscription] = await Promise.all([
        subscriptionService.getUserTier(currentUser.id),
        subscriptionService.getUserSubscription(currentUser.id)
      ]);

      setUserTier(tier);
      setUserSubscription(subscription);
    } catch (err) {
      console.error('Error loading user subscription:', err);
      setError(err instanceof Error ? err.message : 'Failed to load subscription');
      setUserTier('free');
      setUserSubscription(null);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser?.id]);

  // Refresh subscription data
  const refreshSubscription = useCallback(async () => {
    await loadUserSubscription();
  }, [loadUserSubscription]);

  // Create new subscription
  const createSubscription = useCallback(async (
    planId: string, 
    userEmail: string, 
    userName: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser?.id) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const result = await subscriptionService.createSubscription(
        currentUser.id,
        planId,
        userEmail,
        userName
      );

      if (result.success) {
        // Refresh subscription data after successful creation
        await refreshSubscription();
      }

      return result;
    } catch (err) {
      console.error('Error creating subscription:', err);
      return { 
        success: false, 
        error: err instanceof Error ? err.message : 'Failed to create subscription' 
      };
    }
  }, [currentUser?.id, refreshSubscription]);

  // Cancel subscription
  const cancelSubscription = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser?.id) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const result = await subscriptionService.cancelSubscription(currentUser.id);

      if (result.success) {
        // Refresh subscription data after successful cancellation
        await refreshSubscription();
      }

      return result;
    } catch (err) {
      console.error('Error canceling subscription:', err);
      return { 
        success: false, 
        error: err instanceof Error ? err.message : 'Failed to cancel subscription' 
      };
    }
  }, [currentUser?.id, refreshSubscription]);

  // Upgrade to teacher
  const upgradeToTeacher = useCallback(async (isAutomatic: boolean = false): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser?.id) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const result = await subscriptionService.upgradeToTeacher(currentUser.id, isAutomatic);

      if (result.success) {
        // Refresh subscription data after successful upgrade
        await refreshSubscription();
      }

      return result;
    } catch (err) {
      console.error('Error upgrading to teacher:', err);
      return { 
        success: false, 
        error: err instanceof Error ? err.message : 'Failed to upgrade to teacher' 
      };
    }
  }, [currentUser?.id, refreshSubscription]);

  // Check if user can view a specific post
  const canUserViewPost = useCallback(async (postDifficulty: number): Promise<boolean> => {
    if (!currentUser?.id) return false;

    try {
      return await subscriptionService.canUserViewPost(currentUser.id, postDifficulty);
    } catch (err) {
      console.error('Error checking post view access:', err);
      return false;
    }
  }, [currentUser?.id]);

  // Record post view for usage tracking
  const recordPostView = useCallback(async (postId: string): Promise<void> => {
    if (!currentUser?.id) return;

    try {
      await subscriptionService.recordPostView(currentUser.id, postId);
    } catch (err) {
      console.error('Error recording post view:', err);
    }
  }, [currentUser?.id]);

  // Get posts usage for current month
  const getPostsUsageThisMonth = useCallback(async (): Promise<number> => {
    if (!currentUser?.id) return 0;

    try {
      return await subscriptionService.getPostsUsageThisMonth(currentUser.id);
    } catch (err) {
      console.error('Error getting posts usage:', err);
      return 0;
    }
  }, [currentUser?.id]);

  // Load subscription on mount and when user changes
  useEffect(() => {
    loadUserSubscription();
  }, [loadUserSubscription]);

  return {
    // State
    userTier,
    userSubscription,
    subscriptionPlans,
    isLoading,
    error,
    
    // Content access
    canAccessHabits: contentAccess.canAccessHabits,
    canAccessDashboard: contentAccess.canAccessDashboard,
    canAccessToolbox: contentAccess.canAccessToolbox,
    canAccessStellarNexus: contentAccess.canAccessStellarNexus,
    canAccessPosts: contentAccess.canAccessPosts,
    canCreateCourses: contentAccess.canCreateCourses,
    canCreateGroups: contentAccess.canCreateGroups,
    canCreatePosts: contentAccess.canCreatePosts,
    canCreateToolbox: contentAccess.canCreateToolbox,
    canAccessAdminPanel: contentAccess.canAccessAdminPanel,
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
  };
}; 