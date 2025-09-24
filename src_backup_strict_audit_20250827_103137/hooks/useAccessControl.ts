import { useState, useEffect, useCallback } from 'react';
import { UserTier, UserAccessState, FeatureLockInfo, AccessControlConfig } from '@/types/accessControl';
import { defaultAccessControlConfig } from '@/config/accessControlConfig';
import { useUserRole } from '@/hooks/useUserRole';

export const useAccessControl = () => {
  const { isAdmin, isModerator, role } = useUserRole();
  const [userState, setUserState] = useState<UserAccessState>(() => {
    const saved = localStorage.getItem('userAccessState');
    return saved ? JSON.parse(saved) : {
      tier: 'free' as UserTier,
      xp: 0,
      points: 100, // Starting points
      affiliateLinks: 5,
      unlockedFeatures: [],
      creatorLimits: {
        coursesCreated: 0,
        postsCreated: 0,
        habitsCreated: 0,
        groupsCreated: 0,
      },
    };
  });

  const [config, setConfig] = useState<AccessControlConfig>(defaultAccessControlConfig);

  // Save state to localStorage
  useEffect(() => {
    localStorage.setItem('userAccessState', JSON.stringify(userState));
  }, [userState]);

  // Calculate affiliate links based on tier and XP
  const calculateAffiliateLinks = useCallback((tier: UserTier, xp: number) => {
    const tierConfig = config.affiliateLimits[tier];
    const additionalLinks = Math.floor(xp / 100) * tierConfig.xpMultiplier;
    return tierConfig.baseLinks + additionalLinks;
  }, [config]);

  // Update affiliate links when XP changes
  useEffect(() => {
    const newAffiliateLinks = calculateAffiliateLinks(userState.tier, userState.xp);
    if (newAffiliateLinks !== userState.affiliateLinks) {
      setUserState(prev => ({ ...prev, affiliateLinks: newAffiliateLinks }));
    }
  }, [userState.tier, userState.xp, calculateAffiliateLinks, userState.affiliateLinks]);

  // Check if user has access to a feature
  const hasAccess = useCallback((feature: string): boolean => {
    // Admin has access to everything (from database)
    if (isAdmin) return true;
    
    // Moderator has access to most features
    if (isModerator && (feature === 'admin' || feature === 'moderator')) return true;

    // Check if feature is unlocked by tier
    const tierHasAccess = config.tierAccess[userState.tier][feature as keyof typeof config.tierAccess[UserTier]];
    if (tierHasAccess) return true;

    // Check if feature is unlocked by points (for free users)
    if (userState.tier === 'free' && userState.unlockedFeatures.includes(feature)) {
      return true;
    }

    // Check if feature is unlocked by XP (for subscription+ users)
    if (userState.tier !== 'free') {
      const requiredXP = config.xpThresholds[feature as keyof typeof config.xpThresholds];
      if (userState.xp >= requiredXP) return true;
    }

    return false;
  }, [userState, config, isAdmin, isModerator]);

  // Get feature lock information
  const getFeatureLockInfo = useCallback((feature: string): FeatureLockInfo => {
    if (hasAccess(feature)) {
      return {
        isLocked: false,
        unlockMessage: 'Feature is unlocked',
      };
    }

    // Admin can access everything (from database)
    if (isAdmin) {
      return {
        isLocked: false,
        unlockMessage: 'Admin access',
      };
    }

    // Check tier requirements
    const tierAccess = config.tierAccess[userState.tier][feature as keyof typeof config.tierAccess[UserTier]];
    if (!tierAccess) {
      if (userState.tier === 'free') {
        const cost = config.featureUnlockCosts[feature as keyof typeof config.featureUnlockCosts];
        return {
          isLocked: true,
          requiredPoints: cost,
          unlockMessage: `Unlock with ${cost} points or upgrade to subscription`,
        };
      } else {
        const requiredXP = config.xpThresholds[feature as keyof typeof config.xpThresholds];
        return {
          isLocked: true,
          requiredXP,
          unlockMessage: `Requires ${requiredXP} XP to unlock`,
        };
      }
    }

    return {
      isLocked: true,
      unlockMessage: 'Feature not available',
    };
  }, [userState, config, hasAccess, isAdmin]);

  // Unlock feature with points (for free users)
  const unlockFeatureWithPoints = useCallback((feature: string): boolean => {
    if (userState.tier !== 'free') return false;

    const cost = config.featureUnlockCosts[feature as keyof typeof config.featureUnlockCosts];
    if (userState.points >= cost) {
      setUserState(prev => ({
        ...prev,
        points: prev.points - cost,
        unlockedFeatures: [...prev.unlockedFeatures, feature],
      }));
      return true;
    }
    return false;
  }, [userState, config]);

  // Change user tier (for testing)
  const setUserTier = useCallback((tier: UserTier) => {
    setUserState(prev => ({
      ...prev,
      tier,
      affiliateLinks: calculateAffiliateLinks(tier, prev.xp),
    }));
  }, [calculateAffiliateLinks]);

  // Add XP
  const addXP = useCallback((amount: number) => {
    setUserState(prev => ({
      ...prev,
      xp: prev.xp + amount,
    }));
  }, []);

  // Add points
  const addPoints = useCallback((amount: number) => {
    setUserState(prev => ({
      ...prev,
      points: prev.points + amount,
    }));
  }, []);

  // Check creator limits
  const canCreate = useCallback((contentType: 'courses' | 'posts' | 'habits' | 'groups'): boolean => {
    const limits = config.creatorLimits[userState.tier];
    const current = userState.creatorLimits[`${contentType}Created` as keyof typeof userState.creatorLimits];
    
    switch (contentType) {
      case 'courses':
        return current < limits.coursesPerMonth;
      case 'posts':
        return current < limits.postsPerDay;
      case 'habits':
        return current < limits.habitsPerWeek;
      case 'groups':
        return current < limits.groupsPerMonth;
      default:
        return false;
    }
  }, [userState, config]);

  // Record content creation
  const recordCreation = useCallback((contentType: 'courses' | 'posts' | 'habits' | 'groups') => {
    setUserState(prev => ({
      ...prev,
      creatorLimits: {
        ...prev.creatorLimits,
        [`${contentType}Created`]: prev.creatorLimits[`${contentType}Created` as keyof typeof prev.creatorLimits] + 1,
      },
    }));
  }, []);

  // Reset creator limits (should be called daily/weekly/monthly)
  const resetCreatorLimits = useCallback(() => {
    setUserState(prev => ({
      ...prev,
      creatorLimits: {
        coursesCreated: 0,
        postsCreated: 0,
        habitsCreated: 0,
        groupsCreated: 0,
      },
    }));
  }, []);

  // Get commission rate
  const getCommissionRate = useCallback(() => {
    return config.commissionRates[userState.tier];
  }, [userState.tier, config]);

  return {
    userState,
    hasAccess,
    getFeatureLockInfo,
    unlockFeatureWithPoints,
    setUserTier,
    addXP,
    addPoints,
    canCreate,
    recordCreation,
    resetCreatorLimits,
    getCommissionRate,
    config,
    setConfig,
  };
}; 