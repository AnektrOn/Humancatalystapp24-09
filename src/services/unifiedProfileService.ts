import { supabase } from '@/integrations/supabase/client';

// ========================================
// UNIFIED PROFILE SERVICE
// ========================================
// This service replaces all inconsistent XP and profile services
// Establishes profiles table as single source of truth
// Provides consistent API for all profile operations

export interface ProfileData {
  id: string;
  first_name: string | null;
  last_name: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  website: string | null;
  level: number | null;
  total_xp: number | null;
  streak_count: number | null;
  subscription_tier: string | null;
  reach_count: number | null;
  last_seen: string | null;
  created_at: string | null;
  updated_at: string | null;
  // Additional fields from database
  is_active: boolean | null;
  last_login_date: string | null;
  points: number | null;
  preferences: any | null;
  role: string | null;
}

export interface XPAwardResult {
  success: boolean;
  old_xp: number;
  new_xp: number;
  xp_awarded: number;
  user_id: string;
  error?: string;
}

export interface ProfileSyncStatus {
  user_id: string;
  display_name: string;
  profiles_xp: number;
  progress_xp: number;
  profiles_level: number;
  progress_level: number;
  sync_status: 'SYNCED' | 'NEEDS_SYNC';
  last_profile_update: string;
  last_progress_update: string;
}

export class UnifiedProfileService {
  /**
   * Get user profile data (always from profiles table)
   */
  static async getProfile(userId: string): Promise<ProfileData | null> {
    try {
      // Skip database query for anonymous user
      if (userId === '00000000-0000-0000-0000-000000000000' || userId === 'anonymous') {
        console.log('🔄 Skipping profile fetch for anonymous user');
        return null;
      }

      console.log('🔄 UnifiedProfileService.getProfile called for userId:', userId);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('❌ Error fetching profile:', error);
        return null;
      }

      if (!data) {
        console.log('❌ No profile data found for userId:', userId);
        return null;
      }

      console.log('✅ Profile data fetched successfully:', {
        id: data.id,
        display_name: data.display_name,
        total_xp: data.total_xp,
        level: data.level
      });

      // Return data as-is since interface now matches database schema
      return data as ProfileData;
    } catch (error) {
      console.error('❌ Error in getProfile:', error);
      return null;
    }
  }

  /**
   * Get user XP (always from profiles table - single source of truth)
   */
  static async getUserXP(userId: string): Promise<number> {
    try {
      const { data, error } = await supabase
        .rpc('get_user_xp', { user_uuid: userId });

      if (error) {
        console.error('Error fetching user XP:', error);
        return 0;
      }

      return data || 0;
    } catch (error) {
      console.error('Error in getUserXP:', error);
      return 0;
    }
  }

  /**
   * Award XP to user (updates profiles table, triggers sync to user_progress)
   */
  static async awardXP(
    userId: string, 
    xpAmount: number, 
    sourceDescription: string = 'Manual award'
  ): Promise<XPAwardResult> {
    try {
      const { data, error } = await supabase
        .rpc('award_user_xp', {
          user_uuid: userId,
          xp_amount: xpAmount,
          source_description: sourceDescription
        });

      if (error) {
        console.error('Error awarding XP:', error);
        return {
          success: false,
          old_xp: 0,
          new_xp: 0,
          xp_awarded: 0,
          user_id: userId,
          error: error.message
        };
      }

      return data as XPAwardResult;
    } catch (error) {
      console.error('Error in awardXP:', error);
      return {
        success: false,
        old_xp: 0,
        new_xp: 0,
        xp_awarded: 0,
        user_id: userId,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Update profile information
   */
  static async updateProfile(
    userId: string, 
    updates: Partial<ProfileData>
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) {
        console.error('Error updating profile:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in updateProfile:', error);
      return false;
    }
  }

  /**
   * Create new profile
   */
  static async createProfile(
    userId: string, 
    profileData: Partial<ProfileData>
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          ...profileData,
          total_xp: 0,
          level: 1,
          streak_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      if (error) {
        console.error('Error creating profile:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in createProfile:', error);
      return false;
    }
  }

  /**
   * Validate profile data consistency
   */
  static async validateProfileData(userId: string): Promise<ProfileSyncStatus | null> {
    try {
      const { data, error } = await supabase
        .rpc('validate_profile_data', { user_uuid: userId });

      if (error) {
        console.error('Error validating profile data:', error);
        return null;
      }

      return data as ProfileSyncStatus;
    } catch (error) {
      console.error('Error in validateProfileData:', error);
      return null;
    }
  }

  /**
   * Sync all profile data (admin function)
   */
  static async syncAllProfileData(): Promise<{ success: boolean; synced_count: number; error_count: number }> {
    try {
      const { data, error } = await supabase
        .rpc('sync_all_profile_data');

      if (error) {
        console.error('Error syncing profile data:', error);
        return { success: false, synced_count: 0, error_count: 0 };
      }

      return data;
    } catch (error) {
      console.error('Error in syncAllProfileData:', error);
      return { success: false, synced_count: 0, error_count: 0 };
    }
  }

  /**
   * Get profile sync status for all users (admin function)
   */
  static async getProfileSyncStatus(): Promise<ProfileSyncStatus[]> {
    try {
      const { data, error } = await supabase
        .from('profile_sync_status')
        .select('*');

      if (error) {
        console.error('Error fetching profile sync status:', error);
        return [];
      }

      return data as ProfileSyncStatus[];
    } catch (error) {
      console.error('Error in getProfileSyncStatus:', error);
      return [];
    }
  }

  /**
   * Initialize user profile if it doesn't exist
   */
  static async initializeUserProfile(userId: string, userEmail?: string): Promise<boolean> {
    try {
      // Check if profile exists
      const existingProfile = await this.getProfile(userId);
      if (existingProfile) {
        return true; // Profile already exists
      }

      // Create new profile
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.id !== userId) {
        console.error('User authentication failed');
        return false;
      }

      const profileData: Partial<ProfileData> = {
        email: userEmail || user.email || '',
        first_name: user.user_metadata?.first_name || '',
        last_name: user.user_metadata?.last_name || '',
        display_name: user.user_metadata?.display_name || user.email || 'User',
        total_xp: 0,
        level: 1,
        streak_count: 0,
        subscription_tier: 'free'
      };

      return await this.createProfile(userId, profileData);
    } catch (error) {
      console.error('Error in initializeUserProfile:', error);
      return false;
    }
  }

  /**
   * Get current user profile
   */
  static async getCurrentUserProfile(): Promise<ProfileData | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return null;
      }

      return await this.getProfile(user.id);
    } catch (error) {
      console.error('Error in getCurrentUserProfile:', error);
      return null;
    }
  }

  /**
   * Update current user profile
   */
  static async updateCurrentUserProfile(updates: Partial<ProfileData>): Promise<boolean> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return false;
      }

      return await this.updateProfile(user.id, updates);
    } catch (error) {
      console.error('Error in updateCurrentUserProfile:', error);
      return false;
    }
  }

  /**
   * Award XP to current user
   */
  static async awardXPToCurrentUser(
    xpAmount: number, 
    sourceDescription: string = 'Activity completion'
  ): Promise<XPAwardResult> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return {
          success: false,
          old_xp: 0,
          new_xp: 0,
          xp_awarded: 0,
          user_id: '',
          error: 'User not authenticated'
        };
      }

      return await this.awardXP(user.id, xpAmount, sourceDescription);
    } catch (error) {
      console.error('Error in awardXPToCurrentUser:', error);
      return {
        success: false,
        old_xp: 0,
        new_xp: 0,
        xp_awarded: 0,
        user_id: '',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}

// ========================================
// LEGACY COMPATIBILITY FUNCTIONS
// ========================================
// These functions maintain compatibility with existing code
// while using the new unified service

export const loadUserXP = async (): Promise<number> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return 0;
    
    return await UnifiedProfileService.getUserXP(user.id);
  } catch (error) {
    console.error('Error in loadUserXP:', error);
    return 0;
  }
};

export const updateUserXP = async (newXP: number): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    const currentXP = await UnifiedProfileService.getUserXP(user.id);
    const xpDifference = newXP - currentXP;
    
    if (xpDifference === 0) return true;
    
    const result = await UnifiedProfileService.awardXP(
      user.id, 
      xpDifference, 
      'Manual XP update'
    );
    
    return result.success;
  } catch (error) {
    console.error('Error in updateUserXP:', error);
    return false;
  }
};

export const addUserXP = async (xpToAdd: number): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    const result = await UnifiedProfileService.awardXP(
      user.id, 
      xpToAdd, 
      'XP addition'
    );
    
    return result.success;
  } catch (error) {
    console.error('Error in addUserXP:', error);
    return false;
  }
};

export default UnifiedProfileService;
