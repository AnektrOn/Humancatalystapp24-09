import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { UnifiedProfileService, type ProfileData } from '@/services/unifiedProfileService';

// ========================================
// PROFILE LOADING HOOK
// ========================================
// Comprehensive hook for managing profile loading states
// Prevents infinite loading loops and provides robust error handling

export interface ProfileLoadingState {
  profile: ProfileData | null;
  loading: boolean;
  error: string | null;
  retryCount: number;
  lastFetchTime: number;
}

export interface ProfileLoadingOptions {
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
  enableAutoRetry?: boolean;
  enableCaching?: boolean;
}

export const useProfileLoading = (
  userId?: string,
  options: ProfileLoadingOptions = {}
) => {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    timeout = 10000,
    enableAutoRetry = true,
    enableCaching = true
  } = options;

  const [state, setState] = useState<ProfileLoadingState>({
    profile: null,
    loading: true,
    error: null,
    retryCount: 0,
    lastFetchTime: 0
  });

  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);
  const retryCountRef = useRef(0);

  // Cache for profile data
  const profileCache = useRef<Map<string, { data: ProfileData; timestamp: number }>>(new Map());
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  // Cleanup function
  const cleanup = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }
  }, []);

  // Check if profile is cached and still valid
  const getCachedProfile = useCallback((id: string): ProfileData | null => {
    if (!enableCaching) return null;
    
    const cached = profileCache.current.get(id);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }
    
    // Remove expired cache
    if (cached) {
      profileCache.current.delete(id);
    }
    
    return null;
  }, [enableCaching]);

  // Cache profile data
  const cacheProfile = useCallback((id: string, data: ProfileData) => {
    if (!enableCaching) return;
    
    profileCache.current.set(id, {
      data,
      timestamp: Date.now()
    });
  }, [enableCaching]);

  // Fetch profile with comprehensive error handling
  const fetchProfile = useCallback(async (targetUserId: string, isRetry: boolean = false): Promise<void> => {
    console.log('🔄 fetchProfile called:', { targetUserId, isRetry, isMounted: isMountedRef.current });
    if (!isMountedRef.current) return;

    // Check cache first
    const cachedProfile = getCachedProfile(targetUserId);
    if (cachedProfile && !isRetry) {
      setState(prev => ({
        ...prev,
        profile: cachedProfile,
        loading: false,
        error: null,
        lastFetchTime: Date.now()
      }));
      return;
    }

    // Set loading state
    // Update retry count
    if (isRetry) {
      retryCountRef.current += 1;
    } else {
      retryCountRef.current = 0;
    }
    
    setState(prev => ({
      ...prev,
      loading: true,
      error: null,
      retryCount: retryCountRef.current
    }));

    // Create abort controller for this request
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      // Set timeout
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutRef.current = setTimeout(() => {
          reject(new Error('Request timeout'));
        }, timeout);
      });

      // Fetch profile
      const profilePromise = UnifiedProfileService.getProfile(targetUserId);
      
      const profileData = await Promise.race([profilePromise, timeoutPromise]);

      if (!isMountedRef.current) return;

      if (profileData) {
        // Cache the profile
        cacheProfile(targetUserId, profileData);
        
        setState(prev => ({
          ...prev,
          profile: profileData,
          loading: false,
          error: null,
          lastFetchTime: Date.now()
        }));
      } else {
        // Profile not found - try to create it if it's the current user
        const { data: { user } } = await supabase.auth.getUser();
        if (user && user.id === targetUserId) {
          const success = await UnifiedProfileService.initializeUserProfile(user.id, user.email);
          if (success) {
            const newProfile = await UnifiedProfileService.getProfile(targetUserId);
            if (newProfile) {
              cacheProfile(targetUserId, newProfile);
              setState(prev => ({
                ...prev,
                profile: newProfile,
                loading: false,
                error: null,
                lastFetchTime: Date.now()
              }));
              return;
            }
          }
        }
        
        throw new Error('Profile not found');
      }

    } catch (error) {
      if (!isMountedRef.current) return;
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Profile fetch error:', error);

      // Handle different error types
      let shouldRetry = false;
      if (errorMessage.includes('timeout') || errorMessage.includes('network')) {
        shouldRetry = true;
      }

      if (shouldRetry && enableAutoRetry && retryCountRef.current < maxRetries) {
        // Retry with exponential backoff
        const delay = retryDelay * Math.pow(2, retryCountRef.current);
        retryTimeoutRef.current = setTimeout(() => {
          if (isMountedRef.current) {
            fetchProfile(targetUserId, true);
          }
        }, delay);
      } else {
        setState(prev => ({
          ...prev,
          loading: false,
          error: errorMessage,
          lastFetchTime: Date.now()
        }));
      }
    } finally {
      cleanup();
    }
  }, [maxRetries, retryDelay, timeout, enableAutoRetry, getCachedProfile, cacheProfile, cleanup]);

  // Manual retry function
  const retry = useCallback(() => {
    if (userId) {
      fetchProfile(userId, true);
    }
  }, [userId, fetchProfile]);

  // Refresh function (bypasses cache)
  const refresh = useCallback(() => {
    if (userId) {
      // Clear cache for this user
      profileCache.current.delete(userId);
      fetchProfile(userId, false);
    }
  }, [userId, fetchProfile]);

  // Clear error function
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Main effect for fetching profile
  useEffect(() => {
    console.log('🔄 useProfileLoading effect triggered:', { userId, hasFetchProfile: !!fetchProfile });
    if (userId) {
      console.log('📡 Fetching profile for userId:', userId);
      fetchProfile(userId, false);
    } else {
      console.log('❌ No userId provided, setting loading to false');
      setState(prev => ({
        ...prev,
        profile: null,
        loading: false,
        error: null
      }));
    }
  }, [userId, fetchProfile]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      cleanup();
    };
  }, [cleanup]);

  // Auto-refresh on auth state changes
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && userId && session?.user?.id === userId) {
        refresh();
      } else if (event === 'SIGNED_OUT') {
        setState(prev => ({
          ...prev,
          profile: null,
          loading: false,
          error: null
        }));
      }
    });

    return () => subscription.unsubscribe();
  }, [userId, refresh]);

  return {
    ...state,
    retry,
    refresh,
    clearError,
    isRetrying: retryCountRef.current > 0,
    canRetry: retryCountRef.current < maxRetries
  };
};

// Hook for current user profile
export const useCurrentUserProfile = (options?: ProfileLoadingOptions) => {
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();

  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id);
    };

    getCurrentUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setCurrentUserId(session?.user?.id);
    });

    return () => subscription.unsubscribe();
  }, []);

  return useProfileLoading(currentUserId, options);
};

// Hook for profile loading with automatic retry
export const useProfileWithRetry = (userId?: string) => {
  return useProfileLoading(userId, {
    maxRetries: 3,
    retryDelay: 1000,
    timeout: 10000,
    enableAutoRetry: true,
    enableCaching: true
  });
};

// Hook for profile loading without caching (always fresh)
export const useProfileNoCache = (userId?: string) => {
  return useProfileLoading(userId, {
    maxRetries: 2,
    retryDelay: 500,
    timeout: 5000,
    enableAutoRetry: true,
    enableCaching: false
  });
};

export default useProfileLoading;
