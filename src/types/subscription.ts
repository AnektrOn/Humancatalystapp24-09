export type SubscriptionTier = 'free' | 'paid' | 'teacher' | 'admin';

export type SubscriptionStatus = 'active' | 'inactive' | 'cancelled' | 'pending' | 'expired';

export interface SubscriptionPlan {
  id: string;
  name: string;
  tier: SubscriptionTier;
  price: number;
  currency: string;
  interval: 'monthly' | 'yearly';
  features: string[];
  accessLevel: {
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
  };
  stripePriceId?: string;
  stripeProductId?: string;
}

export interface UserSubscription {
  id: string;
  userId: string;
  planId: string;
  status: SubscriptionStatus;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface StripePaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed';
  clientSecret: string;
  paymentMethodTypes: string[];
}

export interface SubscriptionUpgradeRequest {
  planId: string;
  userId: string;
  paymentMethodId?: string;
}

export interface SubscriptionCancelRequest {
  subscriptionId: string;
  userId: string;
  cancelAtPeriodEnd: boolean;
}

// Content access levels
export interface ContentAccess {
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
}

// Subscription plans configuration
export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free User',
    tier: 'free',
    price: 0,
    currency: 'EUR',
    interval: 'monthly',
    features: [
      'Access to Habits page',
      'Access to Dashboard',
      'Basic calendar functionality'
    ],
    accessLevel: {
      canAccessHabits: true,
      canAccessDashboard: true,
      canAccessToolbox: false,
      canAccessStellarNexus: false,
      canAccessPosts: false,
      canCreateCourses: false,
      canCreateGroups: false,
      canCreatePosts: false,
      canCreateToolbox: false,
      canAccessAdminPanel: false,
      maxPostsPerMonth: 0,
      maxDifficultyLevel: 0
    }
  },
  {
    id: 'paid-monthly',
    name: 'Paid User Monthly',
    tier: 'paid',
    price: 55,
    currency: 'EUR',
    interval: 'monthly',
    features: [
      'Full access to all content',
      'Access to Stellar Nexus',
      'Unlimited posts viewing',
      'Advanced features',
      'Priority support',
      'Exclusive content'
    ],
    accessLevel: {
      canAccessHabits: true,
      canAccessDashboard: true,
      canAccessToolbox: true,
      canAccessStellarNexus: true,
      canAccessPosts: true,
      canCreateCourses: false,
      canCreateGroups: false,
      canCreatePosts: false,
      canCreateToolbox: false,
      canAccessAdminPanel: false,
      maxPostsPerMonth: -1, // Unlimited
      maxDifficultyLevel: 10
    },
    stripePriceId: 'price_1RutXI2MKT6Humxnh0WBkhCp', // TODO: Create test price in Stripe Dashboard
    stripeProductId: 'prod_Sqai6krfAiWSiN' // TODO: Create test product in Stripe Dashboard
  },
  {
    id: 'teacher-monthly',
    name: 'Teacher/Ambassador Monthly',
    tier: 'teacher',
    price: 150,
    currency: 'EUR',
    interval: 'monthly',
    features: [
      'Everything from Paid User',
      'Create courses',
      'Create groups',
      'Create posts',
      'Create toolbox',
      'Teacher dashboard',
      'Student management',
      'Analytics and insights'
    ],
    accessLevel: {
      canAccessHabits: true,
      canAccessDashboard: true,
      canAccessToolbox: true,
      canAccessStellarNexus: true,
      canAccessPosts: true,
      canCreateCourses: true,
      canCreateGroups: true,
      canCreatePosts: true,
      canCreateToolbox: true,
      canAccessAdminPanel: false,
      maxPostsPerMonth: -1, // Unlimited
      maxDifficultyLevel: 10
    },
    stripePriceId: 'price_1RutXd2MKT6HumxnPAWpttF5', // TODO: Create test price in Stripe Dashboard
    stripeProductId: 'prod_SqajBwhcCkY0XA' // TODO: Create test product in Stripe Dashboard
  },
  {
    id: 'admin',
    name: 'Admin',
    tier: 'admin',
    price: 0,
    currency: 'EUR',
    interval: 'monthly',
    features: [
      'Complete system access',
      'User management',
      'System administration',
      'Analytics and reporting',
      'Content moderation',
      'Backend access'
    ],
    accessLevel: {
      canAccessHabits: true,
      canAccessDashboard: true,
      canAccessToolbox: true,
      canAccessStellarNexus: true,
      canAccessPosts: true,
      canCreateCourses: true,
      canCreateGroups: true,
      canCreatePosts: true,
      canCreateToolbox: true,
      canAccessAdminPanel: true,
      maxPostsPerMonth: -1, // Unlimited
      maxDifficultyLevel: 10
    }
  }
];

// Get content access for a user tier
export function getContentAccess(tier: SubscriptionTier): ContentAccess {
  const plan = SUBSCRIPTION_PLANS.find(p => p.tier === tier) || SUBSCRIPTION_PLANS[0];
  return plan.accessLevel;
}

// Check if user can access specific content
export function canAccessContent(
  userTier: SubscriptionTier,
  contentType: 'habits' | 'dashboard' | 'toolbox' | 'stellarNexus' | 'posts' | 'createCourses' | 'createGroups' | 'createPosts' | 'createToolbox' | 'adminPanel',
  difficultyLevel?: number,
  postsUsedThisMonth?: number
): boolean {
  const access = getContentAccess(userTier);
  
  switch (contentType) {
    case 'habits':
      return access.canAccessHabits;
    case 'dashboard':
      return access.canAccessDashboard;
    case 'toolbox':
      return access.canAccessToolbox;
    case 'stellarNexus':
      return access.canAccessStellarNexus;
    case 'posts':
      if (access.maxPostsPerMonth === -1) return true; // Unlimited
      if (postsUsedThisMonth && postsUsedThisMonth >= access.maxPostsPerMonth) return false;
      if (difficultyLevel && difficultyLevel > access.maxDifficultyLevel) return false;
      return access.canAccessPosts;
    case 'createCourses':
      return access.canCreateCourses;
    case 'createGroups':
      return access.canCreateGroups;
    case 'createPosts':
      return access.canCreatePosts;
    case 'createToolbox':
      return access.canCreateToolbox;
    case 'adminPanel':
      return access.canAccessAdminPanel;
    default:
      return false;
  }
}

// Check if user can be upgraded to teacher based on XP/reach
export function canUpgradeToTeacher(xp: number, reach: number): boolean {
  // Define thresholds for automatic teacher upgrade
  const XP_THRESHOLD = 10000; // High XP threshold
  const REACH_THRESHOLD = 1000; // High reach threshold
  
  return xp >= XP_THRESHOLD || reach >= REACH_THRESHOLD;
} 