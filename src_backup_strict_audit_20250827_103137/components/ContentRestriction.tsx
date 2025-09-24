import React from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { SubscriptionUpgrade } from './SubscriptionUpgrade';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lock, Crown, Zap, Star, Shield } from 'lucide-react';

interface ContentRestrictionProps {
  children: React.ReactNode;
  requiredTier: 'free' | 'paid' | 'teacher' | 'admin';
  contentType: 'habits' | 'dashboard' | 'toolbox' | 'stellarNexus' | 'posts' | 'createCourses' | 'createGroups' | 'createPosts' | 'createToolbox' | 'adminPanel';
  fallback?: React.ReactNode;
  showUpgradeModal?: boolean;
  difficultyLevel?: number;
  postsUsedThisMonth?: number;
}

export const ContentRestriction: React.FC<ContentRestrictionProps> = ({
  children,
  requiredTier,
  contentType,
  fallback,
  showUpgradeModal = true,
  difficultyLevel,
  postsUsedThisMonth
}) => {
  const { 
    userTier, 
    canUserAccessContent,
    canAccessHabits,
    canAccessDashboard,
    canAccessToolbox,
    canAccessStellarNexus,
    canAccessPosts,
    canCreateCourses,
    canCreateGroups,
    canCreatePosts,
    canCreateToolbox,
    canAccessAdminPanel,
    maxPostsPerMonth,
    maxDifficultyLevel,
    getPostsUsageThisMonth
  } = useSubscription();

  const [showUpgrade, setShowUpgrade] = React.useState(false);
  const [currentPostsUsed, setCurrentPostsUsed] = React.useState<number | undefined>(postsUsedThisMonth);

  // Check if user has access
  const hasAccess = React.useMemo(() => {
    const tierOrder = { free: 0, paid: 1, teacher: 2, admin: 3 };
    const userTierLevel = tierOrder[userTier as keyof typeof tierOrder];
    const requiredTierLevel = tierOrder[requiredTier];

    // Check tier level
    if (userTierLevel < requiredTierLevel) {
      return false;
    }

    // Check specific content access
    let result = false;
    switch (contentType) {
      case 'habits':
        result = canAccessHabits;
        break;
      case 'dashboard':
        result = canAccessDashboard;
        break;
      case 'toolbox':
        result = canAccessToolbox;
        break;
      case 'stellarNexus':
        result = canAccessStellarNexus;
        break;
      case 'posts':
        if (!canAccessPosts) result = false;
        else if (maxPostsPerMonth === -1) result = true; // Unlimited
        else if (currentPostsUsed && currentPostsUsed >= maxPostsPerMonth) result = false;
        else if (difficultyLevel && difficultyLevel > maxDifficultyLevel) result = false;
        else result = true;
        break;
      case 'createCourses':
        result = canCreateCourses;
        break;
      case 'createGroups':
        result = canCreateGroups;
        break;
      case 'createPosts':
        result = canCreatePosts;
        break;
      case 'createToolbox':
        result = canCreateToolbox;
        break;
      case 'adminPanel':
        result = canAccessAdminPanel;
        break;
      default:
        result = false;
    }

    // Debug logging
    console.log('ContentRestriction Debug:', {
      contentType,
      userTier,
      requiredTier,
      userTierLevel,
      requiredTierLevel,
      canAccessHabits,
      canAccessDashboard,
      canAccessToolbox,
      canAccessStellarNexus,
      canAccessPosts,
      canCreatePosts,
      maxPostsPerMonth,
      currentPostsUsed,
      difficultyLevel,
      maxDifficultyLevel,
      result
    });

    return result;
  }, [
    userTier,
    requiredTier,
    contentType,
    canAccessHabits,
    canAccessDashboard,
    canAccessToolbox,
    canAccessStellarNexus,
    canAccessPosts,
    canCreateCourses,
    canCreateGroups,
    canCreatePosts,
    canCreateToolbox,
    canAccessAdminPanel,
    maxPostsPerMonth,
    maxDifficultyLevel,
    currentPostsUsed,
    difficultyLevel
  ]);

  // Load current posts usage if needed
  React.useEffect(() => {
    if (contentType === 'posts' && !currentPostsUsed) {
      getPostsUsageThisMonth().then(setCurrentPostsUsed);
    }
  }, [contentType, currentPostsUsed, getPostsUsageThisMonth]);

  const getTierIcon = (tier: string) => {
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

  const getTierName = (tier: string) => {
    switch (tier) {
      case 'free':
        return 'Free User';
      case 'paid':
        return 'Paid User';
      case 'teacher':
        return 'Teacher/Ambassador';
      case 'admin':
        return 'Admin';
      default:
        return 'Free User';
    }
  };

  const getContentTypeName = (type: string) => {
    switch (type) {
      case 'habits':
        return 'Habits Page';
      case 'dashboard':
        return 'Dashboard';
      case 'toolbox':
        return 'Toolbox';
      case 'stellarNexus':
        return 'Stellar Nexus';
      case 'posts':
        return 'Posts';
      case 'createCourses':
        return 'Create Courses';
      case 'createGroups':
        return 'Create Groups';
      case 'createPosts':
        return 'Create Posts';
      case 'createToolbox':
        return 'Create Toolbox';
      case 'adminPanel':
        return 'Admin Panel';
      default:
        return 'Content';
    }
  };

  const getRestrictionMessage = () => {
    if (contentType === 'posts') {
      if (currentPostsUsed && maxPostsPerMonth !== -1 && currentPostsUsed >= maxPostsPerMonth) {
        return `You've reached your monthly limit of ${maxPostsPerMonth} posts. Upgrade to access unlimited posts.`;
      }
      if (difficultyLevel && difficultyLevel > maxDifficultyLevel) {
        return `This content requires a higher tier. Your current tier allows up to difficulty level ${maxDifficultyLevel}.`;
      }
    }

    return `This feature requires ${getTierName(requiredTier)} or higher.`;
  };

  if (hasAccess) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (showUpgradeModal && showUpgrade) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Upgrade Your Plan</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowUpgrade(false)}
              >
                ✕
              </Button>
            </div>
            <SubscriptionUpgrade onClose={() => setShowUpgrade(false)} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className="border-2 border-dashed border-gray-300 bg-gray-50">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-gray-200 rounded-full">
            <Lock className="w-8 h-8 text-gray-600" />
          </div>
        </div>
        <CardTitle className="text-xl text-gray-800">
          {getContentTypeName(contentType)} Locked
        </CardTitle>
        <CardDescription className="text-gray-600">
          {getRestrictionMessage()}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <span className="text-sm text-gray-600">Current:</span>
          <Badge variant="outline" className="flex items-center space-x-1">
            {getTierIcon(userTier)}
            <span>{getTierName(userTier)}</span>
          </Badge>
        </div>
        
        <div className="flex items-center justify-center space-x-2">
          <span className="text-sm text-gray-600">Required:</span>
          <Badge className="flex items-center space-x-1">
            {getTierIcon(requiredTier)}
            <span>{getTierName(requiredTier)}</span>
          </Badge>
        </div>

        {contentType === 'posts' && currentPostsUsed !== undefined && maxPostsPerMonth !== -1 && (
          <div className="text-sm text-gray-600">
            Posts used this month: {currentPostsUsed}/{maxPostsPerMonth}
          </div>
        )}

        {showUpgradeModal && (
          <Button 
            onClick={() => setShowUpgrade(true)}
            className="w-full"
          >
            Upgrade Now
          </Button>
        )}
      </CardContent>
    </Card>
  );
}; 