import React, { useState, useEffect } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { useUserRoles } from '@/hooks/useUserRoles';
import { stripeService } from '@/services/stripeService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Loader2, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Star, 
  Zap, 
  Crown,
  CreditCard,
  Settings,
  Users,
  BarChart3
} from 'lucide-react';

export const SubscriptionTestComplete: React.FC = () => {
  const { currentUser } = useUserRoles();
  const { 
    userTier, 
    subscriptionPlans, 
    userSubscription,
    isLoading, 
    error,
    canAccessToolbox,
    canAccessStellarNexus,
    canAccessPosts,
    canCreateCourses,
    canCreateGroups,
    canCreatePosts,
    canCreateToolbox,
    canAccessAdminPanel,
    createSubscription,
    cancelSubscription,
    refreshSubscription
  } = useSubscription();
  
  const [testResults, setTestResults] = useState<{[key: string]: any}>({});
  const [isTestingUpgrade, setIsTestingUpgrade] = useState(false);
  const [isTestingCancel, setIsTestingCancel] = useState(false);

  // Test subscription upgrade flow
  const testUpgradeFlow = async (planId: string) => {
    if (!currentUser?.email || !currentUser?.full_name) {
      alert('User information not available');
      return;
    }

    setIsTestingUpgrade(true);
    try {
      const plan = subscriptionPlans.find(p => p.id === planId);
      if (!plan?.stripePriceId) {
        throw new Error('Plan not properly configured');
      }

      // Create checkout session
      const successUrl = `${window.location.origin}/app/subscription-test?success=true&plan=${planId}`;
      const cancelUrl = `${window.location.origin}/app/subscription-test?canceled=true`;
      
      const sessionId = await stripeService.createCheckoutSession(
        planId,
        currentUser.id,
        successUrl,
        cancelUrl
      );

      // Redirect to Stripe checkout
      const stripe = await stripeService.loadStripe();
      if (stripe) {
        const { error } = await stripe.redirectToCheckout({ sessionId });
        if (error) {
          throw error;
        }
      } else {
        throw new Error('Failed to load Stripe');
      }
    } catch (error) {
      console.error('Upgrade test error:', error);
      alert(`Upgrade test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsTestingUpgrade(false);
    }
  };

  // Test subscription cancellation
  const testCancelFlow = async () => {
    setIsTestingCancel(true);
    try {
      const result = await cancelSubscription();
      if (result.success) {
        alert('Subscription canceled successfully!');
        await refreshSubscription();
      } else {
        throw new Error(result.error || 'Cancellation failed');
      }
    } catch (error) {
      console.error('Cancel test error:', error);
      alert(`Cancel test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsTestingCancel(false);
    }
  };

  // Check URL parameters for success/failure states
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const canceled = urlParams.get('canceled');
    const plan = urlParams.get('plan');

    if (success === 'true') {
      alert(`✅ Subscription upgrade successful${plan ? ` to ${plan}` : ''}!`);
      refreshSubscription();
      // Clean URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (canceled === 'true') {
      alert('❌ Subscription upgrade was canceled.');
      // Clean URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [refreshSubscription]);

  const getPlanIcon = (tier: string) => {
    switch (tier) {
      case 'free': return <Star className="w-4 h-4" />;
      case 'paid': return <Zap className="w-4 h-4" />;
      case 'teacher': return <Crown className="w-4 h-4" />;
      default: return <Star className="w-4 h-4" />;
    }
  };

  const getAccessIcon = (hasAccess: boolean) => {
    return hasAccess ? 
      <CheckCircle className="w-4 h-4 text-green-500" /> : 
      <XCircle className="w-4 h-4 text-red-500" />;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>Loading subscription data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Complete Subscription Test Suite</h1>
        <p className="text-gray-600">Test all aspects of the subscription system</p>
      </div>

      <Tabs defaultValue="status" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="status">Status</TabsTrigger>
          <TabsTrigger value="test-upgrade">Test Upgrade</TabsTrigger>
          <TabsTrigger value="access-control">Access Control</TabsTrigger>
          <TabsTrigger value="integration">Integration</TabsTrigger>
        </TabsList>

        {/* Current Status Tab */}
        <TabsContent value="status" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>Current User Status</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>User Tier:</span>
                  <Badge variant="outline" className="flex items-center space-x-1">
                    {getPlanIcon(userTier)}
                    <span className="capitalize">{userTier}</span>
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span>User ID:</span>
                  <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                    {currentUser?.id?.slice(0, 8)}...
                  </code>
                </div>
                <div className="flex justify-between items-center">
                  <span>Email:</span>
                  <span className="text-sm">{currentUser?.email}</span>
                </div>
                {userSubscription && (
                  <>
                    <div className="flex justify-between items-center">
                      <span>Subscription Status:</span>
                      <Badge variant={userSubscription.status === 'active' ? 'default' : 'secondary'}>
                        {userSubscription.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Current Period End:</span>
                      <span className="text-sm">
                        {new Date(userSubscription.currentPeriodEnd).toLocaleDateString()}
                      </span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CreditCard className="w-5 h-5" />
                  <span>Subscription Plans</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {subscriptionPlans.map((plan) => (
                    <div key={plan.id} className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        {getPlanIcon(plan.tier)}
                        <span className="font-medium">{plan.name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm">€{plan.price}</span>
                        {plan.stripePriceId ? (
                          <CheckCircle className="w-3 h-3 text-green-500" />
                        ) : (
                          <XCircle className="w-3 h-3 text-red-500" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Test Upgrade Tab */}
        <TabsContent value="test-upgrade" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Test Subscription Upgrade Flow</CardTitle>
              <CardDescription>
                Test the complete Stripe checkout flow for different plans
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  These tests will redirect you to Stripe checkout. Use test card: 4242 4242 4242 4242
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {subscriptionPlans
                  .filter(plan => plan.tier !== 'free' && plan.tier !== 'admin' && plan.stripePriceId)
                  .map((plan) => (
                    <Card key={plan.id} className={userTier === plan.tier ? 'ring-2 ring-blue-500' : ''}>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center space-x-2">
                          {getPlanIcon(plan.tier)}
                          <span>{plan.name}</span>
                          {userTier === plan.tier && (
                            <Badge variant="outline">Current</Badge>
                          )}
                        </CardTitle>
                        <CardDescription>
                          €{plan.price}/{plan.interval}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button
                          onClick={() => testUpgradeFlow(plan.id)}
                          disabled={isTestingUpgrade || userTier === plan.tier}
                          className="w-full"
                        >
                          {isTestingUpgrade ? (
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          ) : null}
                          {userTier === plan.tier ? 'Current Plan' : `Test Upgrade to ${plan.tier}`}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
              </div>

              {userSubscription && userSubscription.status === 'active' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Test Cancellation</CardTitle>
                    <CardDescription>
                      Test the subscription cancellation flow
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={testCancelFlow}
                      disabled={isTestingCancel}
                      variant="destructive"
                      className="w-full"
                    >
                      {isTestingCancel ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : null}
                      Test Cancel Subscription
                    </Button>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Access Control Tab */}
        <TabsContent value="access-control" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="w-5 h-5" />
                <span>Feature Access Control</span>
              </CardTitle>
              <CardDescription>
                Test that subscription tiers properly control feature access
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold">Content Access</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span>Toolbox</span>
                      {getAccessIcon(canAccessToolbox)}
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Stellar Nexus</span>
                      {getAccessIcon(canAccessStellarNexus)}
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Posts</span>
                      {getAccessIcon(canAccessPosts)}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold">Creation Permissions</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span>Create Courses</span>
                      {getAccessIcon(canCreateCourses)}
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Create Groups</span>
                      {getAccessIcon(canCreateGroups)}
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Create Posts</span>
                      {getAccessIcon(canCreatePosts)}
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Create Toolbox</span>
                      {getAccessIcon(canCreateToolbox)}
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Admin Panel</span>
                      {getAccessIcon(canAccessAdminPanel)}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integration Tab */}
        <TabsContent value="integration" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5" />
                <span>System Integration</span>
              </CardTitle>
              <CardDescription>
                Advanced integration tests and system health
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={() => window.open('/app/stripe-test', '_blank')}
                variant="outline"
                className="w-full"
              >
                Open Full Integration Test Suite
              </Button>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button 
                  variant="outline" 
                  onClick={() => window.open('https://dashboard.stripe.com/', '_blank')}
                >
                  Stripe Dashboard
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => window.open(`${import.meta.env.VITE_SUPABASE_URL}/project/default/editor`, '_blank')}
                >
                  Supabase Editor
                </Button>
                <Button 
                  variant="outline"
                  onClick={refreshSubscription}
                >
                  Refresh Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
};
