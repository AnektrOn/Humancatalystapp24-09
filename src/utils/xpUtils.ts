import { supabase } from '@/integrations/supabase/client';

/**
 * ROBUST XP LOADING UTILITY
 * This function will NEVER fail and always returns a valid XP value
 * Use this throughout the app for consistent XP loading
 */
export async function loadUserXP(): Promise<number> {
  let userXP = 0; // Default fallback - always safe
  
  try {
    // Step 1: Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError) {
      console.log('Auth error in loadUserXP, using default XP:', authError.message);
      return 0;
    }
    
    if (!user) {
      console.log('No authenticated user in loadUserXP, using default XP (0)');
      return 0;
    }
    
    console.log('Loading XP for authenticated user:', user.id);
    
    // Step 2: Try user_progress table first
    try {
      const { data: userProgress, error: progressError } = await supabase
        .from('user_progress')
        .select('total_xp')
        .eq('user_id', user.id)
        .single();
      
      if (!progressError && userProgress && userProgress.total_xp !== null) {
        userXP = userProgress.total_xp;
        console.log('✅ XP loaded from user_progress:', userXP);
        return userXP;
      } else {
        console.log('No user_progress data, trying profiles table');
        throw new Error('No user_progress data');
      }
    } catch (progressError) {
      // Step 3: Try profiles table as fallback
      try {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('total_xp, xp_total')
          .eq('id', user.id)
          .single();
        
        if (!profileError && profile) {
          // Try both XP field names from your schema
          userXP = profile.total_xp || profile.xp_total || 0;
          console.log('✅ XP loaded from profiles:', userXP);
          console.log('  - total_xp:', profile.total_xp);
          console.log('  - xp_total:', profile.xp_total);
          return userXP;
        } else {
          console.log('No profiles data, using default XP');
          return 0;
        }
      } catch (profileError) {
        console.log('Profiles table error, using default XP:', profileError.message);
        return 0;
      }
    }
  } catch (globalError) {
    console.error('Global XP loading error, using default:', globalError);
    return 0;
  }
}

/**
 * Get school unlock status based on XP
 * This function is safe and will never fail
 */
export function getSchoolUnlockStatus(userXP: number, schoolXPThreshold: number): boolean {
  try {
    return userXP >= schoolXPThreshold;
  } catch (error) {
    console.error('Error calculating school unlock status:', error);
    return false; // Safe fallback
  }
}

/**
 * Get all school unlock statuses
 * Returns a safe object with all school unlock states
 */
export function getAllSchoolUnlockStatuses(userXP: number) {
  const SCHOOL_XP_THRESHOLDS = {
    'Ignition': 0,
    'Insight': 15000,
    'Transformation': 30000,
    'Godhood': 99999
  };
  
  try {
    const unlockStatuses: { [key: string]: boolean } = {};
    
    Object.entries(SCHOOL_XP_THRESHOLDS).forEach(([schoolName, threshold]) => {
      unlockStatuses[schoolName] = getSchoolUnlockStatus(userXP, threshold);
    });
    
    return unlockStatuses;
  } catch (error) {
    console.error('Error calculating school unlock statuses:', error);
    // Return safe fallback - only Ignition unlocked
    return {
      'Ignition': true,
      'Insight': false,
      'Transformation': false,
      'Godhood': false
    };
  }
}
