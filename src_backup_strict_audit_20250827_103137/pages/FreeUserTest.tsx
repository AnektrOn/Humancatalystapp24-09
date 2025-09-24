import React from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { useUserRoles } from '@/hooks/useUserRoles';
import { ContentRestriction } from '@/components/ContentRestriction';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Zap, Crown, Shield, Check, X } from 'lucide-react';

const FreeUserTest: React.FC = () => {
  const { currentUser } = useUserRoles();
  const { 
    userTier, 
    userSubscription, 
    subscriptionPlans,
    isLoading,
    error,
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
    maxDifficultyLevel
  } = useSubscription();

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

  const getTierColor = (tier: string) => {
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

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading subscription data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-red-600">Error Loading Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-500">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Free User Functionality Test</h1>
        <p className="text-muted-foreground">Testing signup and content restrictions for free users</p>
      </div>

      {/* Current User Info */}
      <Card>
        <CardHeader>
          <CardTitle>Current User Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p><strong>User ID:</strong> {currentUser?.id || 'Not logged in'}</p>
              <p><strong>Email:</strong> {currentUser?.email || 'Not available'}</p>
            </div>
            <div>
              <p><strong>Current Tier:</strong></p>
              <Badge className={`${getTierColor(userTier)} flex items-center gap-2 w-fit`}>
                {getTierIcon(userTier)}
                {userTier.charAt(0).toUpperCase() + userTier.slice(1)}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Access Control Test */}
      <Card>
        <CardHeader>
          <CardTitle>Access Control Test</CardTitle>
          <CardDescription>Testing what content is accessible to your current tier</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold">Free User Access:</h4>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {canAccessDashboard ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Dashboard</span>
                </div>
                <div className="flex items-center gap-2">
                  {canAccessHabits ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Habits/Practice</span>
                </div>
                <div className="flex items-center gap-2">
                  {canAccessToolbox ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Toolbox</span>
                </div>
                <div className="flex items-center gap-2">
                  {canAccessStellarNexus ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Stellar Nexus</span>
                </div>
                <div className="flex items-center gap-2">
                  {canAccessPosts ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Posts ({maxPostsPerMonth === -1 ? 'Unlimited' : maxPostsPerMonth} per month)</span>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Creation Permissions:</h4>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {canCreateCourses ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Create Courses</span>
                </div>
                <div className="flex items-center gap-2">
                  {canCreatePosts ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Create Posts</span>
                </div>
                <div className="flex items-center gap-2">
                  {canCreateGroups ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Create Groups</span>
                </div>
                <div className="flex items-center gap-2">
                  {canCreateToolbox ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Create Toolbox</span>
                </div>
                <div className="flex items-center gap-2">
                  {canAccessAdminPanel ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Admin Panel</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Restriction Tests */}
      <Card>
        <CardHeader>
          <CardTitle>Content Restriction Component Tests</CardTitle>
          <CardDescription>Testing the ContentRestriction component with different tiers</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ContentRestriction requiredTier="free" contentType="dashboard">
            <div className="p-4 bg-green-100 border border-green-300 rounded">
              ✅ <strong>Free users can access this content</strong> - Dashboard access
            </div>
          </ContentRestriction>

          <ContentRestriction requiredTier="free" contentType="habits">
            <div className="p-4 bg-green-100 border border-green-300 rounded">
              ✅ <strong>Free users can access this content</strong> - Habits access
            </div>
          </ContentRestriction>

          <ContentRestriction requiredTier="paid" contentType="toolbox">
            <div className="p-4 bg-blue-100 border border-blue-300 rounded">
              ✅ <strong>Paid users can access this content</strong> - Toolbox access
            </div>
          </ContentRestriction>

          <ContentRestriction requiredTier="paid" contentType="stellarNexus">
            <div className="p-4 bg-blue-100 border border-blue-300 rounded">
              ✅ <strong>Paid users can access this content</strong> - Stellar Nexus access
            </div>
          </ContentRestriction>

          <ContentRestriction requiredTier="teacher" contentType="createCourses">
            <div className="p-4 bg-purple-100 border border-purple-300 rounded">
              ✅ <strong>Teachers can access this content</strong> - Course creation
            </div>
          </ContentRestriction>

          <ContentRestriction requiredTier="admin" contentType="adminPanel">
            <div className="p-4 bg-red-100 border border-red-300 rounded">
              ✅ <strong>Admins can access this content</strong> - Admin panel
            </div>
          </ContentRestriction>
        </CardContent>
      </Card>

      {/* Subscription Plans */}
      <Card>
        <CardHeader>
          <CardTitle>Available Subscription Plans</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {subscriptionPlans.map((plan) => (
              <div key={plan.id} className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  {getTierIcon(plan.tier)}
                  <h3 className="font-semibold">{plan.name}</h3>
                </div>
                <p className="text-2xl font-bold mb-2">
                  {plan.price === 0 ? 'Free' : `€${plan.price}`}
                  <span className="text-sm text-muted-foreground">/{plan.interval}</span>
                </p>
                <ul className="text-sm space-y-1">
                  {plan.features.slice(0, 3).map((feature, index) => (
                    <li key={index} className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-green-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
                {plan.features.length > 3 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    +{plan.features.length - 3} more features
                  </p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Test Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Test Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
                         <div>
               <h4 className="font-semibold mb-2">For Free Users:</h4>
               <ul className="list-disc list-inside space-y-1 text-sm">
                 <li>You should only see Dashboard and Habits in the navigation</li>
                 <li>No community features should be accessible</li>
                 <li>Toolbox and other premium features should show upgrade prompts</li>
                 <li>Content restrictions should prevent access to paid features</li>
               </ul>
             </div>
                         <div>
               <h4 className="font-semibold mb-2">Expected Behavior:</h4>
               <ul className="list-disc list-inside space-y-1 text-sm">
                 <li>Free tier users can access Dashboard and Habits only</li>
                 <li>No community features should be accessible</li>
                 <li>Toolbox and other premium features should be restricted with upgrade prompts</li>
                 <li>Navigation should only show accessible features</li>
                 <li>Direct URL access should be blocked with upgrade prompts</li>
               </ul>
             </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FreeUserTest;
