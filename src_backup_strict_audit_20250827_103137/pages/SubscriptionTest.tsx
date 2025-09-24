import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { useUserRoles } from '@/hooks/useUserRoles';
import { SubscriptionUpgrade } from '@/components/SubscriptionUpgrade';
import { ContentRestriction } from '@/components/ContentRestriction';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Zap, Crown, Shield } from 'lucide-react';

const SubscriptionTest: React.FC = () => {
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
        <h1 className="text-3xl font-bold mb-2">Subscription System Test</h1>
        <p className="text-gray-600">Testing the 4-tier subscription system</p>
      </div>

      {/* Current User Info */}
      <Card>
        <CardHeader>
          <CardTitle>Current User</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p><strong>Email:</strong> {currentUser?.email}</p>
            <p><strong>User ID:</strong> {currentUser?.id}</p>
            <div className="flex items-center space-x-2">
              <span><strong>Current Tier:</strong></span>
              <Badge className={`${getTierColor(userTier)} flex items-center space-x-1`}>
                {getTierIcon(userTier)}
                <span className="ml-1 capitalize">{userTier}</span>
              </Badge>
            </div>
            {userSubscription && (
              <p><strong>Subscription Status:</strong> {userSubscription.status}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Access Permissions */}
      <Card>
        <CardHeader>
          <CardTitle>Access Permissions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span>Habits:</span>
                <Badge variant={canAccessHabits ? "default" : "secondary"}>
                  {canAccessHabits ? "✅" : "❌"}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span>Dashboard:</span>
                <Badge variant={canAccessDashboard ? "default" : "secondary"}>
                  {canAccessDashboard ? "✅" : "❌"}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span>Toolbox:</span>
                <Badge variant={canAccessToolbox ? "default" : "secondary"}>
                  {canAccessToolbox ? "✅" : "❌"}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span>Stellar Nexus:</span>
                <Badge variant={canAccessStellarNexus ? "default" : "secondary"}>
                  {canAccessStellarNexus ? "✅" : "❌"}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span>Posts:</span>
                <Badge variant={canAccessPosts ? "default" : "secondary"}>
                  {canAccessPosts ? "✅" : "❌"}
                </Badge>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span>Create Courses:</span>
                <Badge variant={canCreateCourses ? "default" : "secondary"}>
                  {canCreateCourses ? "✅" : "❌"}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span>Create Groups:</span>
                <Badge variant={canCreateGroups ? "default" : "secondary"}>
                  {canCreateGroups ? "✅" : "❌"}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span>Create Posts:</span>
                <Badge variant={canCreatePosts ? "default" : "secondary"}>
                  {canCreatePosts ? "✅" : "❌"}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span>Create Toolbox:</span>
                <Badge variant={canCreateToolbox ? "default" : "secondary"}>
                  {canCreateToolbox ? "✅" : "❌"}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span>Admin Panel:</span>
                <Badge variant={canAccessAdminPanel ? "default" : "secondary"}>
                  {canAccessAdminPanel ? "✅" : "❌"}
                </Badge>
              </div>
            </div>
          </div>
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p><strong>Posts per month:</strong> {maxPostsPerMonth === -1 ? "Unlimited" : maxPostsPerMonth}</p>
            <p><strong>Max difficulty level:</strong> {maxDifficultyLevel}</p>
          </div>
        </CardContent>
      </Card>

      {/* Test Content Restrictions */}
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {subscriptionPlans.map((plan) => (
              <div key={plan.id} className="border rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  {getTierIcon(plan.tier)}
                  <h3 className="font-semibold">{plan.name}</h3>
                </div>
                <p className="text-2xl font-bold mb-2">
                  €{plan.price}/{plan.interval}
                </p>
                <ul className="text-sm space-y-1">
                  {plan.features.slice(0, 3).map((feature, index) => (
                    <li key={index}>• {feature}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SubscriptionTest; 