/**
 * ========================================
 * FRONTEND VALIDATION & SECURITY UTILITIES
 * ========================================
 * Part 4 of Comprehensive Audit: Client-side Protection
 */

// XP Validation
export const validateXP = (xp: number): boolean => {
  return typeof xp === 'number' && 
         !isNaN(xp) && 
         xp >= 0 && 
         xp <= 10000000; // 10M XP cap
};

// Streak Validation  
export const validateStreak = (streak: number): boolean => {
  return typeof streak === 'number' && 
         !isNaN(streak) && 
         streak >= 0 && 
         streak <= 10000; // 10,000 day max streak
};

// Username Validation
export const validateUsername = (username: string): boolean => {
  if (!username || typeof username !== 'string') return false;
  
  // 3-30 characters, alphanumeric + underscore/hyphen
  const usernameRegex = /^[a-zA-Z0-9_-]{3,30}$/;
  return usernameRegex.test(username);
};

// Email Validation
export const validateEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') return false;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// File Upload Validation
export const validateAvatarFile = (file: File): { valid: boolean; error?: string } => {
  // Check file type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.' };
  }
  
  // Check file size (5MB limit)
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    return { valid: false, error: 'File too large. Maximum size is 5MB.' };
  }
  
  // Check filename (prevent path traversal)
  if (file.name.includes('../') || file.name.includes('..\\')) {
    return { valid: false, error: 'Invalid filename.' };
  }
  
  return { valid: true };
};

// Rate Limiting (Client-side prevention)
class RateLimiter {
  private actions: Map<string, number[]> = new Map();
  
  public isAllowed(actionKey: string, maxActions: number = 10, windowMs: number = 60000): boolean {
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Get existing actions for this key
    let actionTimes = this.actions.get(actionKey) || [];
    
    // Remove old actions outside the window
    actionTimes = actionTimes.filter(time => time > windowStart);
    
    // Check if we're under the limit
    if (actionTimes.length >= maxActions) {
      return false;
    }
    
    // Add current action
    actionTimes.push(now);
    this.actions.set(actionKey, actionTimes);
    
    return true;
  }
  
  public reset(actionKey: string): void {
    this.actions.delete(actionKey);
  }
}

export const rateLimiter = new RateLimiter();

// Sanitization
export const sanitizeInput = (input: string): string => {
  if (!input || typeof input !== 'string') return '';
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove < and > to prevent HTML injection
    .slice(0, 1000); // Limit length
};

// Progress Data Validation
export const validateProgressData = (progress: any): boolean => {
  if (!progress || typeof progress !== 'object') return false;
  
  // Check required fields exist and are valid
  if (!validateXP(progress.total_xp)) return false;
  if (!validateStreak(progress.daily_streak)) return false;
  
  // Check arrays are actually arrays
  const arrayFields = ['lessons_completed', 'chapters_completed', 'courses_completed', 'quizzes_completed'];
  for (const field of arrayFields) {
    if (progress[field] && !Array.isArray(progress[field])) return false;
  }
  
  return true;
};

// Profile Data Validation
export const validateProfileData = (profile: any): boolean => {
  if (!profile || typeof profile !== 'object') return false;
  
  // Check email if present
  if (profile.email && !validateEmail(profile.email)) return false;
  
  // Check display_name if present
  if (profile.display_name && typeof profile.display_name !== 'string') return false;
  if (profile.display_name && profile.display_name.length > 100) return false;
  
  return true;
};

// Debounced action executor (prevents spam)
export const createDebouncedAction = (
  action: () => Promise<void>, 
  delay: number = 1000
) => {
  let timeoutId: NodeJS.Timeout | null = null;
  let isExecuting = false;
  
  return async () => {
    // Clear existing timeout
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    
    // If already executing, ignore
    if (isExecuting) {
      return;
    }
    
    // Set timeout for execution
    timeoutId = setTimeout(async () => {
      try {
        isExecuting = true;
        await action();
      } catch (error) {
        console.error('Debounced action error:', error);
      } finally {
        isExecuting = false;
        timeoutId = null;
      }
    }, delay);
  };
};

// Safe data access with fallbacks
export const safeGet = <T>(
  obj: any, 
  path: string, 
  defaultValue: T
): T => {
  try {
    const keys = path.split('.');
    let current = obj;
    
    for (const key of keys) {
      if (current == null || typeof current !== 'object') {
        return defaultValue;
      }
      current = current[key];
    }
    
    return current != null ? current : defaultValue;
  } catch {
    return defaultValue;
  }
};

// Error boundary helper
export const handleError = (
  error: any, 
  context: string,
  fallback?: () => void
): void => {
  console.error(`Error in ${context}:`, error);
  
  // Report to error tracking service (if configured)
  if (typeof window !== 'undefined' && (window as any).errorTracker) {
    (window as any).errorTracker.captureException(error, { context });
  }
  
  // Execute fallback if provided
  if (fallback) {
    try {
      fallback();
    } catch (fallbackError) {
      console.error('Fallback error:', fallbackError);
    }
  }
};

// Type guards
export const isValidUser = (user: any): user is { id: string; email?: string } => {
  return user && 
         typeof user === 'object' && 
         typeof user.id === 'string' && 
         user.id.length > 0;
};

export const isValidUUID = (id: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
};
