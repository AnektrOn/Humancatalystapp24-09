import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSubscription } from '@/hooks/useSubscription';
import { useUserRoles } from '@/hooks/useUserRoles';
import { SubscriptionUpgrade } from '@/components/SubscriptionUpgrade';
import { ContentRestriction } from '@/components/ContentRestriction';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, X } from 'lucide-react';
import { getTierIcon, getTierColor, getTierDisplayName } from '@/utils/tierUtils';

type TestMode = 'free-user' | 'subscription' | 'complete' | 'basic';

const SubscriptionTestUnified: React.FC = () => {
  const [searchParams] = useSearchParams();
  const mode = (searchParams.get('mode') as TestMode) || 'subscription';
  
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
    maxDifficultyLevel,
    upgradeToTeacher
  } = useSubscription();

  const [showUpgrade, setShowUpgrade] = useState(false);

  const getModeTitle = () => {
    switch (mode) {
      case 'free-user':
        return 'Free User Functionality Test';
      case 'subscription':
        return 'Subscription System Test';
      case 'complete':
        return 'Complete Subscription Test';
      case 'basic':
        return 'Basic Subscription Test';
      default:
        return 'Subscription Test';
    }
  };

  const getModeDescription = () => {
    switch (mode) {
      case 'free-user':
        return 'Testing signup and content restrictions for free users';
      case 'subscription':
        return 'Testing the 4-tier subscription system';
      case 'complete':
        return 'Comprehensive subscription system testing';
      case 'basic':
        return 'Basic subscription functionality test';
      default:
        return 'Testing subscription system';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading subscription data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-600">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">{getModeTitle()}</h1>
        <p className="text-gray-600">{getModeDescription()}</p>
        
        {/* Mode Selector */}
        <div className="flex justify-center mt-4 space-x-2">
          <Button
            variant={mode === 'free-user' ? 'default' : 'outline'}
            size="sm"
            onClick={() => window.location.href = '/app/subscription-test-unified?mode=free-user'}
          >
            Free User Test
          </Button>
          <Button
            variant={mode === 'subscription' ? 'default' : 'outline'}
            size="sm"
            onClick={() => window.location.href = '/app/subscription-test-unified?mode=subscription'}
          >
            Subscription Test
          </Button>
          <Button
            variant={mode === 'complete' ? 'default' : 'outline'}
            size="sm"
            onClick={() => window.location.href = '/app/subscription-test-unified?mode=complete'}
          >
            Complete Test
          </Button>
          <Button
            variant={mode === 'basic' ? 'default' : 'outline'}
            size="sm"
            onClick={() => window.location.href = '/app/subscription-test-unified?mode=basic'}
          >
            Basic Test
          </Button>
        </div>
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
                {getTierDisplayName(userTier)}
              </Badge>
            </div>
          </div>
          {userSubscription && (
            <div className="mt-4">
              <p><strong>Subscription Status:</strong> {userSubscription.status}</p>
            </div>
          )}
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
                  <span>Habits</span>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Paid User Access:</h4>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {canAccessToolbox ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Toolbox</span>
                </div>
                <div className="flex items-center gap-2">
                  {canAccessPosts ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Posts</span>
                </div>
                <div className="flex items-center gap-2">
                  {canAccessStellarNexus ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />}
                  <span>Stellar Nexus</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p><strong>Posts per month:</strong> {maxPostsPerMonth === -1 ? "Unlimited" : maxPostsPerMonth}</p>
            <p><strong>Max difficulty level:</strong> {maxDifficultyLevel}</p>
          </div>
        </CardContent>
      </Card>

      {/* Content Restriction Tests */}
      <Card>
        <CardHeader>
          <CardTitle>Content Restriction Tests</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ContentRestriction requiredTier="free" contentType="habits">
            <div className="p-4 bg-green-100 border border-green-300 rounded">
              ✅ Free users can access this content
            </div>
          </ContentRestriction>

          <ContentRestriction requiredTier="paid" contentType="toolbox">
            <div className="p-4 bg-blue-100 border border-blue-300 rounded">
              ✅ Paid users can access this content
            </div>
          </ContentRestriction>

          <ContentRestriction requiredTier="teacher" contentType="createCourses">
            <div className="p-4 bg-purple-100 border border-purple-300 rounded">
              ✅ Teachers can access this content
            </div>
          </ContentRestriction>

          <ContentRestriction requiredTier="admin" contentType="adminPanel">
            <div className="p-4 bg-red-100 border border-red-300 rounded">
              ✅ Admins can access this content
            </div>
          </ContentRestriction>
        </CardContent>
      </Card>

      {/* Upgrade Options */}
      <Card>
        <CardHeader>
          <CardTitle>Upgrade Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-4">
            <Button 
              onClick={() => setShowUpgrade(true)}
              variant="outline"
            >
              Show Upgrade Modal
            </Button>
            
            {userTier !== 'teacher' && (
              <Button 
                onClick={async () => {
                  const result = await upgradeToTeacher(true);
                  if (result.success) {
                    alert('Successfully upgraded to Teacher!');
                    window.location.reload();
                  } else {
                    alert(`Failed to upgrade: ${result.error}`);
                  }
                }}
                variant="default"
              >
                Try Teacher Upgrade (XP-based)
              </Button>
            )}
          </div>

          {showUpgrade && (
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
          )}
        </CardContent>
      </Card>

      {/* Available Plans */}
      <Card>
        <CardHeader>
          <CardTitle>Available Plans</CardTitle>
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

      {/* Test Instructions - Only for Free User Mode */}
      {mode === 'free-user' && (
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
      )}
    </div>
  );
};

export default SubscriptionTestUnified;
