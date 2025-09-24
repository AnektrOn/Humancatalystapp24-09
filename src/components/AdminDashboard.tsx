import React, { useState, useEffect } from 'react';
import { useUserRoles } from '@/hooks/useUserRoles';
import { useSubscription } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Crown, Users, Settings, Shield, Database, Activity } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalPosts: number;
  totalSubscriptions: number;
  revenue: number;
  userTiers: {
    free: number;
    paid: number;
    teacher: number;
    admin: number;
  };
}

export const AdminDashboard: React.FC = () => {
  const { currentUser, isAdmin } = useUserRoles();
  const { userTier } = useSubscription();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check if current user is the master admin
  const isMasterAdmin = currentUser?.email === 'humancatalystnote@gmail.com';

  useEffect(() => {
    if (isAdmin && isMasterAdmin) {
      loadAdminStats();
    }
  }, [isAdmin, isMasterAdmin]);

  const loadAdminStats = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Get user statistics
      const { data: users, error: usersError } = await supabase
        .from('profiles')
        .select('id, subscription_tier, is_active, created_at');

      if (usersError) throw usersError;

      // Get post statistics
      const { count: postCount, error: postsError } = await supabase
        .from('posts')
        .select('*', { count: 'exact', head: true });

      if (postsError) throw postsError;

      // Get subscription statistics
      const { data: subscriptions, error: subsError } = await supabase
        .from('user_subscriptions')
        .select('*');

      if (subsError) throw subsError;

      // Calculate statistics
      const totalUsers = users?.length || 0;
      const activeUsers = users?.filter(u => u.is_active).length || 0;
      const totalPosts = postCount || 0;
      const totalSubscriptions = subscriptions?.length || 0;

      // Calculate user tiers
      const userTiers = {
        free: users?.filter(u => u.subscription_tier === 'free').length || 0,
        paid: users?.filter(u => u.subscription_tier === 'paid').length || 0,
        teacher: users?.filter(u => u.subscription_tier === 'teacher').length || 0,
        admin: users?.filter(u => u.subscription_tier === 'admin').length || 0,
      };

      // Calculate revenue (simplified)
      const revenue = (userTiers.paid * 55) + (userTiers.teacher * 150);

      setStats({
        totalUsers,
        activeUsers,
        totalPosts,
        totalSubscriptions,
        revenue,
        userTiers,
      });
    } catch (err) {
      console.error('Error loading admin stats:', err);
      setError(err instanceof Error ? err.message : 'Failed to load admin statistics');
    } finally {
      setIsLoading(false);
    }
  };

  const runSystemMaintenance = async () => {
    try {
      // Run the admin setup script
      const { error } = await supabase.rpc('setup_admin_user');
      
      if (error) {
        throw error;
      }

      alert('System maintenance completed successfully!');
      await loadAdminStats(); // Refresh stats
    } catch (err) {
      console.error('Error running system maintenance:', err);
      alert('Error running system maintenance: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  // Access control
  if (!isAdmin || !isMasterAdmin) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Alert variant="destructive">
          <AlertDescription>
            Access denied. Only the master admin (humancatalystnote@gmail.com) can access this dashboard.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Master Admin Dashboard</h1>
        <p className="text-gray-600">Full system control and management</p>
        <Badge className="mt-2" variant="default">
          <Crown className="w-4 h-4 mr-1" />
          Master Admin: {currentUser?.email}
        </Badge>
      </div>

      {/* System Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="w-5 h-5 mr-2" />
            System Status
          </CardTitle>
          <CardDescription>Current system health and performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats?.totalUsers || 0}</div>
              <div className="text-sm text-gray-600">Total Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats?.activeUsers || 0}</div>
              <div className="text-sm text-gray-600">Active Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stats?.totalPosts || 0}</div>
              <div className="text-sm text-gray-600">Total Posts</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">€{stats?.revenue || 0}</div>
              <div className="text-sm text-gray-600">Monthly Revenue</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="w-5 h-5 mr-2" />
            User Distribution
          </CardTitle>
          <CardDescription>Breakdown of users by subscription tier</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-600">{stats?.userTiers.free || 0}</div>
              <div className="text-sm text-gray-600">Free Users</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats?.userTiers.paid || 0}</div>
              <div className="text-sm text-blue-600">Paid Users</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{stats?.userTiers.teacher || 0}</div>
              <div className="text-sm text-purple-600">Teachers</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{stats?.userTiers.admin || 0}</div>
              <div className="text-sm text-red-600">Admins</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Admin Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="w-5 h-5 mr-2" />
            Admin Actions
          </CardTitle>
          <CardDescription>System management and maintenance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              onClick={runSystemMaintenance}
              className="w-full"
              variant="outline"
            >
              <Database className="w-4 h-4 mr-2" />
              Run System Maintenance
            </Button>
            <Button 
              onClick={loadAdminStats}
              className="w-full"
              variant="outline"
            >
              <Activity className="w-4 h-4 mr-2" />
              Refresh Statistics
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Admin Access Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            Admin Access Levels
          </CardTitle>
          <CardDescription>Your current permissions and capabilities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span>Subscription Tier:</span>
              <Badge variant="default">{userTier}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Content Access:</span>
              <Badge variant="default">All Features</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Post Creation:</span>
              <Badge variant="default">Unlimited</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>User Management:</span>
              <Badge variant="default">Full Control</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>System Settings:</span>
              <Badge variant="default">Complete Access</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}; 