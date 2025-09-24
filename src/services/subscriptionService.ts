import { supabase } from '@/integrations/supabase/client';
import { stripeService } from './stripeService';
import { 
  SubscriptionPlan, 
  UserSubscription, 
  SubscriptionTier,
  SubscriptionStatus,
  SUBSCRIPTION_PLANS,
  getContentAccess,
  canAccessContent,
  canUpgradeToTeacher
} from '@/types/subscription';

export const subscriptionService = {
  /**
   * Get all available subscription plans
   */
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return SUBSCRIPTION_PLANS;
  },

  /**
   * Get user's current subscription
   */
  async getUserSubscription(userId: string): Promise<UserSubscription | null> {
    try {
      // Skip database query for anonymous user
      if (userId === '00000000-0000-0000-0000-000000000000' || userId === 'anonymous') {
        return null;
      }

      const { data, error } = await supabase
        .from('user_subscriptions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'active')
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('Error fetching user subscription:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error in getUserSubscription:', error);
      return null;
    }
  },

  /**
   * Get user's subscription tier
   */
  async getUserTier(userId: string): Promise<SubscriptionTier> {
    try {
      // Skip database query for anonymous user
      if (userId === '00000000-0000-0000-0000-000000000000' || userId === 'anonymous') {
        return 'free';
      }

      // First check if user is admin (check both user_roles and profiles)
      const { data: userRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .eq('role', 'admin')
        .single();

      const { data: profile } = await supabase
        .from('profiles')
        .select('subscription_tier, email')
        .eq('id', userId)
        .single();

      // Check if user is admin (either by role or subscription tier or email)
      if (userRole?.role === 'admin' || 
          profile?.subscription_tier === 'admin' || 
          profile?.email === 'humancatalystnote@gmail.com') {
        return 'admin';
      }

      // Check for active subscription
      const subscription = await this.getUserSubscription(userId);
      
      if (subscription) {
        const plan = SUBSCRIPTION_PLANS.find(p => p.id === subscription.planId);
        return plan?.tier || 'free';
      }

      // Check if user can be upgraded to teacher based on XP/reach
      const canUpgrade = await this.checkTeacherUpgradeEligibility(userId);
      if (canUpgrade) {
        return 'teacher';
      }

      // Default to free tier if no subscription found
      // Also check if profile has a specific tier set
      if (profile?.subscription_tier && profile.subscription_tier !== 'free') {
        return profile.subscription_tier as SubscriptionTier;
      }

      // Debug logging
      console.log('getUserTier Debug:', {
        userId,
        profile,
        userRole,
        subscription,
        finalTier: 'free'
      });

      return 'free';
    } catch (error) {
      console.error('Error getting user tier:', error);
      return 'free';
    }
  },

  /**
   * Check if user can access specific content
   */
  async canUserAccessContent(
    userId: string,
    contentType: 'habits' | 'dashboard' | 'toolbox' | 'stellarNexus' | 'posts' | 'createCourses' | 'createGroups' | 'createPosts' | 'createToolbox' | 'adminPanel',
    difficultyLevel?: number,
    postsUsedThisMonth?: number
  ): Promise<boolean> {
    try {
      const tier = await this.getUserTier(userId);
      return canAccessContent(tier, contentType, difficultyLevel, postsUsedThisMonth);
    } catch (error) {
      console.error('Error checking content access:', error);
      return false;
    }
  },

  /**
   * Get user's content access
   */
  async getUserContentAccess(userId: string) {
    try {
      const tier = await this.getUserTier(userId);
      return getContentAccess(tier);
    } catch (error) {
      console.error('Error getting user content access:', error);
      return getContentAccess('free');
    }
  },

  /**
   * Create a new subscription
   */
  async createSubscription(
    userId: string,
    planId: string,
    userEmail: string,
    userName: string
  ): Promise<{ success: boolean; subscriptionId?: string; error?: string }> {
    try {
      const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
      if (!plan) {
        throw new Error('Invalid plan ID');
      }

      // Don't allow creating admin subscription through this method
      if (plan.tier === 'admin') {
        throw new Error('Admin tier cannot be created through subscription');
      }

      // Create customer in Stripe
      const customerId = await stripeService.createCustomer(userId, userEmail, userName);

      // Create subscription in Stripe
      const interval = plan.interval === 'monthly' ? 'month' : 'year';
      const stripeSubscriptionId = await stripeService.createSubscription(
        customerId,
        planId,
        interval
      );

      // Calculate subscription dates
      const now = new Date();
      const endDate = new Date(now);
      if (plan.interval === 'monthly') {
        endDate.setMonth(endDate.getMonth() + 1);
      } else {
        endDate.setFullYear(endDate.getFullYear() + 1);
      }

      // Save subscription to database
      const { data: subscription, error } = await supabase
        .from('user_subscriptions')
        .upsert({
          user_id: userId,
          plan_id: planId,
          status: 'pending',
          current_period_start: now.toISOString(),
          current_period_end: endDate.toISOString(),
          cancel_at_period_end: false,
          stripe_customer_id: customerId,
          stripe_subscription_id: stripeSubscriptionId,
          created_at: now.toISOString(),
          updated_at: now.toISOString(),
        }, {
          onConflict: 'user_id'
        })
        .select()
        .single();

      if (error) {
        console.error('Error saving subscription to database:', error);
        throw error;
      }

      return { success: true, subscriptionId: subscription.id };
    } catch (error) {
      console.error('Error creating subscription:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  },

  /**
   * Cancel user subscription
   */
  async cancelSubscription(userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const subscription = await this.getUserSubscription(userId);
      
      if (!subscription) {
        throw new Error('No active subscription found');
      }

      if (subscription.stripeSubscriptionId) {
        await stripeService.cancelSubscription(subscription.stripeSubscriptionId);
      }

      // Update subscription status in database
      const { error } = await supabase
        .from('user_subscriptions')
        .update({
          status: 'cancelled',
          cancel_at_period_end: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', subscription.id);

      if (error) {
        console.error('Error updating subscription status:', error);
        throw error;
      }

      return { success: true };
    } catch (error) {
      console.error('Error canceling subscription:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  },

  /**
   * Check if user can be upgraded to teacher based on XP/reach
   */
  async checkTeacherUpgradeEligibility(userId: string): Promise<boolean> {
    try {
      // First try to get XP from user_progress table
      const { data: progress } = await supabase
        .from('user_progress')
        .select('xp_total')
        .eq('user_id', userId)
        .single();

      let xp = 0;
      let reach = 0;

      if (progress) {
        xp = progress.xp_total || 0;
      } else {
        // Fallback to profiles table if user_progress doesn't exist
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('xp_total, reach_count')
            .eq('id', userId)
            .single();

          if (profile) {
            xp = profile.xp_total || 0;
            reach = profile.reach_count || 0;
          }
        } catch (profileError) {
          console.log('Profiles table may not have xp_total column, using defaults');
        }
      }

      return canUpgradeToTeacher(xp, reach);
    } catch (error) {
      console.error('Error checking teacher upgrade eligibility:', error);
      return false;
    }
  },

  /**
   * Upgrade user to teacher (automatic or manual)
   */
  async upgradeToTeacher(userId: string, isAutomatic: boolean = false): Promise<{ success: boolean; error?: string }> {
    try {
      // Check if user is eligible
      const isEligible = await this.checkTeacherUpgradeEligibility(userId);
      
      if (!isEligible && isAutomatic) {
        return { success: false, error: 'User not eligible for automatic teacher upgrade' };
      }

      // Update user's subscription tier
      const { error } = await supabase
        .from('profiles')
        .update({ 
          subscription_tier: 'teacher',
          subscription_status: 'active',
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) {
        console.error('Error upgrading to teacher:', error);
        throw error;
      }

      return { success: true };
    } catch (error) {
      console.error('Error in upgradeToTeacher:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  },

  /**
   * Upgrade user to admin (backend only)
   */
  async upgradeToAdmin(userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      // This should only be called from backend/admin
      const { error } = await supabase
        .from('profiles')
        .update({ 
          subscription_tier: 'admin',
          subscription_status: 'active',
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) {
        console.error('Error upgrading to admin:', error);
        throw error;
      }

      return { success: true };
    } catch (error) {
      console.error('Error in upgradeToAdmin:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  },

  /**
   * Get user's posts usage for current month
   */
  async getPostsUsageThisMonth(userId: string): Promise<number> {
    try {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { count, error } = await supabase
        .from('user_post_views')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('viewed_at', startOfMonth.toISOString());

      if (error) {
        console.error('Error getting posts usage:', error);
        return 0;
      }

      return count || 0;
    } catch (error) {
      console.error('Error in getPostsUsageThisMonth:', error);
      return 0;
    }
  },

  /**
   * Record post view for usage tracking
   */
  async recordPostView(userId: string, postId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_post_views')
        .insert({
          user_id: userId,
          post_id: postId,
          viewed_at: new Date().toISOString(),
        });

      if (error) {
        console.error('Error recording post view:', error);
      }
    } catch (error) {
      console.error('Error in recordPostView:', error);
    }
  },

  /**
   * Check if user can view a specific post
   */
  async canUserViewPost(userId: string, postDifficulty: number): Promise<boolean> {
    try {
      const postsUsed = await this.getPostsUsageThisMonth(userId);
      return await this.canUserAccessContent(userId, 'posts', postDifficulty, postsUsed);
    } catch (error) {
      console.error('Error checking post view access:', error);
      return false;
    }
  },

  /**
   * Get subscription statistics
   */
  async getSubscriptionStats(): Promise<{
    totalSubscribers: number;
    activeSubscriptions: number;
    monthlyRevenue: number;
    yearlyRevenue: number;
    freeUsers: number;
    paidUsers: number;
    teachers: number;
    admins: number;
  }> {
    try {
      // Get total subscribers by tier
      const { data: tierStats } = await supabase
        .from('profiles')
        .select('subscription_tier');

      const stats = {
        freeUsers: 0,
        paidUsers: 0,
        teachers: 0,
        admins: 0
      };

      tierStats?.forEach(profile => {
        switch (profile.subscription_tier) {
          case 'free':
            stats.freeUsers++;
            break;
          case 'paid':
            stats.paidUsers++;
            break;
          case 'teacher':
            stats.teachers++;
            break;
          case 'admin':
            stats.admins++;
            break;
        }
      });

      // Calculate revenue
      const paidPlan = SUBSCRIPTION_PLANS.find(p => p.id === 'paid-monthly');
      const teacherPlan = SUBSCRIPTION_PLANS.find(p => p.id === 'teacher-monthly');

      const monthlyRevenue = (stats.paidUsers * (paidPlan?.price || 0)) + 
                           (stats.teachers * (teacherPlan?.price || 0));
      const yearlyRevenue = monthlyRevenue * 12;

      return {
        totalSubscribers: stats.paidUsers + stats.teachers + stats.admins,
        activeSubscriptions: stats.paidUsers + stats.teachers + stats.admins,
        monthlyRevenue,
        yearlyRevenue,
        ...stats
      };
    } catch (error) {
      console.error('Error getting subscription stats:', error);
      return {
        totalSubscribers: 0,
        activeSubscriptions: 0,
        monthlyRevenue: 0,
        yearlyRevenue: 0,
        freeUsers: 0,
        paidUsers: 0,
        teachers: 0,
        admins: 0
      };
    }
  },
}; 