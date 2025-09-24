import { useState, useEffect, useCallback, useRef } from 'react';

// ========================================
// LOADING STATE SERVICE
// ========================================
// Centralized loading state management to prevent infinite loops
// Provides timeout protection and automatic cleanup

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
  retryCount: number;
  startTime: number;
  timeoutId: NodeJS.Timeout | null;
}

export interface LoadingOptions {
  timeout?: number;
  maxRetries?: number;
  retryDelay?: number;
  enableAutoRetry?: boolean;
  onTimeout?: () => void;
  onError?: (error: string) => void;
  onSuccess?: () => void;
}

export class LoadingStateService {
  private static instances = new Map<string, LoadingStateService>();
  private state: LoadingState;
  private options: Required<LoadingOptions>;
  private listeners = new Set<(state: LoadingState) => void>();
  private isDestroyed = false;

  constructor(
    private key: string,
    options: LoadingOptions = {}
  ) {
    this.options = {
      timeout: 10000,
      maxRetries: 3,
      retryDelay: 1000,
      enableAutoRetry: true,
      onTimeout: () => {},
      onError: () => {},
      onSuccess: () => {},
      ...options
    };

    this.state = {
      isLoading: false,
      error: null,
      retryCount: 0,
      startTime: 0,
      timeoutId: null
    };

    LoadingStateService.instances.set(key, this);
  }

  // Get or create instance
  static getInstance(key: string, options?: LoadingOptions): LoadingStateService {
    if (!LoadingStateService.instances.has(key)) {
      new LoadingStateService(key, options);
    }
    return LoadingStateService.instances.get(key)!;
  }

  // Subscribe to state changes
  subscribe(listener: (state: LoadingState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Get current state
  getState(): LoadingState {
    return { ...this.state };
  }

  // Start loading
  startLoading(): void {
    if (this.isDestroyed) return;

    this.clearTimeout();
    
    this.state = {
      isLoading: true,
      error: null,
      retryCount: 0,
      startTime: Date.now(),
      timeoutId: null
    };

    // Set timeout
    this.state.timeoutId = setTimeout(() => {
      this.handleTimeout();
    }, this.options.timeout);

    this.notifyListeners();
  }

  // Stop loading with success
  stopLoading(): void {
    if (this.isDestroyed) return;

    this.clearTimeout();
    
    this.state = {
      ...this.state,
      isLoading: false,
      error: null,
      retryCount: 0
    };

    this.options.onSuccess();
    this.notifyListeners();
  }

  // Stop loading with error
  stopLoadingWithError(error: string): void {
    if (this.isDestroyed) return;

    this.clearTimeout();
    
    this.state = {
      ...this.state,
      isLoading: false,
      error,
      retryCount: this.state.retryCount + 1
    };

    this.options.onError(error);
    this.notifyListeners();

    // Auto-retry if enabled and under max retries
    if (this.options.enableAutoRetry && this.state.retryCount < this.options.maxRetries) {
      setTimeout(() => {
        if (!this.isDestroyed) {
          this.startLoading();
        }
      }, this.options.retryDelay * Math.pow(2, this.state.retryCount - 1));
    }
  }

  // Clear error
  clearError(): void {
    if (this.isDestroyed) return;

    this.state = {
      ...this.state,
      error: null
    };

    this.notifyListeners();
  }

  // Reset state
  reset(): void {
    if (this.isDestroyed) return;

    this.clearTimeout();
    
    this.state = {
      isLoading: false,
      error: null,
      retryCount: 0,
      startTime: 0,
      timeoutId: null
    };

    this.notifyListeners();
  }

  // Handle timeout
  private handleTimeout(): void {
    if (this.isDestroyed) return;

    this.state = {
      ...this.state,
      isLoading: false,
      error: 'Request timeout',
      retryCount: this.state.retryCount + 1
    };

    this.options.onTimeout();
    this.notifyListeners();

    // Auto-retry if enabled and under max retries
    if (this.options.enableAutoRetry && this.state.retryCount < this.options.maxRetries) {
      setTimeout(() => {
        if (!this.isDestroyed) {
          this.startLoading();
        }
      }, this.options.retryDelay * Math.pow(2, this.state.retryCount - 1));
    }
  }

  // Clear timeout
  private clearTimeout(): void {
    if (this.state.timeoutId) {
      clearTimeout(this.state.timeoutId);
      this.state.timeoutId = null;
    }
  }

  // Notify listeners
  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.getState());
      } catch (error) {
        console.error('Error in loading state listener:', error);
      }
    });
  }

  // Destroy instance
  destroy(): void {
    this.isDestroyed = true;
    this.clearTimeout();
    this.listeners.clear();
    LoadingStateService.instances.delete(this.key);
  }

  // Get loading duration
  getLoadingDuration(): number {
    if (!this.state.isLoading || this.state.startTime === 0) {
      return 0;
    }
    return Date.now() - this.state.startTime;
  }

  // Check if loading is taking too long
  isTakingTooLong(threshold: number = 5000): boolean {
    return this.state.isLoading && this.getLoadingDuration() > threshold;
  }
}

// React hook for using loading state service
export const useLoadingState = (
  key: string,
  options?: LoadingOptions
) => {
  const [state, setState] = useState<LoadingState>({
    isLoading: false,
    error: null,
    retryCount: 0,
    startTime: 0,
    timeoutId: null
  });

  const serviceRef = useRef<LoadingStateService | null>(null);

  useEffect(() => {
    serviceRef.current = LoadingStateService.getInstance(key, options);
    
    const unsubscribe = serviceRef.current.subscribe(setState);
    
    return () => {
      unsubscribe();
    };
  }, [key, options]);

  const startLoading = useCallback(() => {
    serviceRef.current?.startLoading();
  }, []);

  const stopLoading = useCallback(() => {
    serviceRef.current?.stopLoading();
  }, []);

  const stopLoadingWithError = useCallback((error: string) => {
    serviceRef.current?.stopLoadingWithError(error);
  }, []);

  const clearError = useCallback(() => {
    serviceRef.current?.clearError();
  }, []);

  const reset = useCallback(() => {
    serviceRef.current?.reset();
  }, []);

  const retry = useCallback(() => {
    serviceRef.current?.startLoading();
  }, []);

  return {
    ...state,
    startLoading,
    stopLoading,
    stopLoadingWithError,
    clearError,
    reset,
    retry,
    isTakingTooLong: serviceRef.current?.isTakingTooLong() || false,
    loadingDuration: serviceRef.current?.getLoadingDuration() || 0
  };
};

// Hook for profile-specific loading
export const useProfileLoadingState = (userId?: string) => {
  const key = `profile-${userId || 'current'}`;
  return useLoadingState(key, {
    timeout: 10000,
    maxRetries: 3,
    retryDelay: 1000,
    enableAutoRetry: true
  });
};

// Hook for general data loading
export const useDataLoadingState = (dataKey: string) => {
  return useLoadingState(`data-${dataKey}`, {
    timeout: 8000,
    maxRetries: 2,
    retryDelay: 500,
    enableAutoRetry: true
  });
};

// Hook for form submission loading
export const useFormLoadingState = (formKey: string) => {
  return useLoadingState(`form-${formKey}`, {
    timeout: 15000,
    maxRetries: 1,
    retryDelay: 0,
    enableAutoRetry: false
  });
};

// Utility function to create loading state with async operation
export const withLoadingState = async <T>(
  key: string,
  operation: () => Promise<T>,
  options?: LoadingOptions
): Promise<T> => {
  const service = LoadingStateService.getInstance(key, options);
  
  try {
    service.startLoading();
    const result = await operation();
    service.stopLoading();
    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    service.stopLoadingWithError(errorMessage);
    throw error;
  }
};

// Cleanup all instances (useful for testing)
export const cleanupAllLoadingStates = () => {
  LoadingStateService.instances.forEach(instance => instance.destroy());
  LoadingStateService.instances.clear();
};

export default LoadingStateService;
