import React from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { useUserRoles } from '@/hooks/useUserRoles';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const SimpleTest: React.FC = () => {
  const { currentUser } = useUserRoles();
  const { 
    userTier, 
    isLoading,
    error,
    canAccessHabits,
    canAccessDashboard,
    canAccessToolbox,
    canAccessStellarNexus,
    canAccessPosts,
    canCreatePosts,
    maxPostsPerMonth,
    maxDifficultyLevel
  } = useSubscription();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Simple Subscription Test</h1>
      
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>User Info</CardTitle>
        </CardHeader>
        <CardContent>
          <p><strong>User ID:</strong> {currentUser?.id || 'Not logged in'}</p>
          <p><strong>Email:</strong> {currentUser?.email || 'Not available'}</p>
          <p><strong>Current Tier:</strong> {userTier}</p>
        </CardContent>
      </Card>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Access Permissions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p><strong>Dashboard:</strong> {canAccessDashboard ? '✅' : '❌'}</p>
              <p><strong>Habits:</strong> {canAccessHabits ? '✅' : '❌'}</p>
              <p><strong>Toolbox:</strong> {canAccessToolbox ? '✅' : '❌'}</p>
              <p><strong>Stellar Nexus:</strong> {canAccessStellarNexus ? '✅' : '❌'}</p>
            </div>
            <div>
              <p><strong>Posts:</strong> {canAccessPosts ? '✅' : '❌'}</p>
              <p><strong>Create Posts:</strong> {canCreatePosts ? '✅' : '❌'}</p>
              <p><strong>Max Posts/Month:</strong> {maxPostsPerMonth}</p>
              <p><strong>Max Difficulty:</strong> {maxDifficultyLevel}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Expected vs Actual</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p><strong>Expected for Free Users:</strong></p>
            <ul className="list-disc list-inside ml-4">
              <li>Dashboard: ✅</li>
              <li>Habits: ✅</li>
              <li>Toolbox: ❌</li>
              <li>Posts: ✅ (5 per month)</li>
              <li>Create Posts: ✅</li>
            </ul>
            
            <p className="mt-4"><strong>Actual Results:</strong></p>
            <ul className="list-disc list-inside ml-4">
              <li>Dashboard: {canAccessDashboard ? '✅' : '❌'}</li>
              <li>Habits: {canAccessHabits ? '✅' : '❌'}</li>
              <li>Toolbox: {canAccessToolbox ? '✅' : '❌'}</li>
              <li>Posts: {canAccessPosts ? '✅' : '❌'} ({maxPostsPerMonth} per month)</li>
              <li>Create Posts: {canCreatePosts ? '✅' : '❌'}</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SimpleTest;
