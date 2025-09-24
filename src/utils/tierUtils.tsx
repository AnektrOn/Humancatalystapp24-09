import { Star, Zap, Crown, Shield } from 'lucide-react';

/**
 * Get the appropriate icon component for a subscription tier
 * @param tier - The subscription tier ('free', 'paid', 'teacher', 'admin')
 * @returns JSX element representing the tier icon
 */
export const getTierIcon = (tier: string) => {
  switch (tier) {
    case 'free':
      return <Star className="w-5 h-5" />;
    case 'paid':
      return <Zap className="w-5 h-5" />;
    case 'teacher':
      return <Crown className="w-5 h-5" />;
    case 'admin':
      return <Shield className="w-5 h-5" />;
    default:
      return <Star className="w-5 h-5" />;
  }
};

/**
 * Get the appropriate CSS classes for a subscription tier badge
 * @param tier - The subscription tier ('free', 'paid', 'teacher', 'admin')
 * @returns CSS class string for the tier badge
 */
export const getTierColor = (tier: string) => {
  switch (tier) {
    case 'free':
      return 'bg-gray-100 text-gray-800';
    case 'paid':
      return 'bg-blue-100 text-blue-800';
    case 'teacher':
      return 'bg-purple-100 text-purple-800';
    case 'admin':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

/**
 * Get the display name for a subscription tier
 * @param tier - The subscription tier ('free', 'paid', 'teacher', 'admin')
 * @returns Formatted display name
 */
export const getTierDisplayName = (tier: string) => {
  return tier.charAt(0).toUpperCase() + tier.slice(1);
};

/**
 * Get the tier priority for sorting (higher number = higher priority)
 * @param tier - The subscription tier ('free', 'paid', 'teacher', 'admin')
 * @returns Priority number
 */
export const getTierPriority = (tier: string) => {
  switch (tier) {
    case 'free':
      return 1;
    case 'paid':
      return 2;
    case 'teacher':
      return 3;
    case 'admin':
      return 4;
    default:
      return 0;
  }
};
