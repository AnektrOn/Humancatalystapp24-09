import React, { useState, useEffect } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { useUserRoles } from '@/hooks/useUserRoles';
import { stripeService } from '@/services/stripeService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle, XCircle, AlertTriangle, Star, Zap, Crown } from 'lucide-react';

interface TestResult {
  name: string;
  status: 'pending' | 'running' | 'success' | 'error';
  message?: string;
  details?: any;
}

export const StripeIntegrationTest: React.FC = () => {
  const { currentUser } = useUserRoles();
  const { 
    userTier, 
    subscriptionPlans, 
    isLoading, 
    error,
    refreshSubscription
  } = useSubscription();
  
  const [tests, setTests] = useState<TestResult[]>([
    { name: 'Environment Variables', status: 'pending' },
    { name: 'Stripe Client Loading', status: 'pending' },
    { name: 'Subscription Plans Configuration', status: 'pending' },
    { name: 'Customer Creation', status: 'pending' },
    { name: 'Checkout Session Creation', status: 'pending' },
    { name: 'Webhook Endpoints', status: 'pending' },
    { name: 'Database Schema', status: 'pending' },
    { name: 'Access Control', status: 'pending' }
  ]);
  
  const [isRunning, setIsRunning] = useState(false);
  const [currentTestIndex, setCurrentTestIndex] = useState(-1);

  const updateTest = (index: number, updates: Partial<TestResult>) => {
    setTests(prev => prev.map((test, i) => 
      i === index ? { ...test, ...updates } : test
    ));
  };

  const runAllTests = async () => {
    if (!currentUser?.id || !currentUser?.email) {
      alert('User not authenticated or missing email');
      return;
    }

    setIsRunning(true);
    setCurrentTestIndex(0);

    // Reset all tests
    setTests(prev => prev.map(test => ({ ...test, status: 'pending' as const })));

    try {
      // Test 1: Environment Variables
      await runTest(0, async () => {
        const hasPublishableKey = !!import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
        const hasSupabaseUrl = !!import.meta.env.VITE_SUPABASE_URL;
        const hasSupabaseKey = !!import.meta.env.VITE_SUPABASE_ANON_KEY;
        
        if (!hasPublishableKey || !hasSupabaseUrl || !hasSupabaseKey) {
          throw new Error(`Missing environment variables: ${[
            !hasPublishableKey && 'VITE_STRIPE_PUBLISHABLE_KEY',
            !hasSupabaseUrl && 'VITE_SUPABASE_URL',
            !hasSupabaseKey && 'VITE_SUPABASE_ANON_KEY'
          ].filter(Boolean).join(', ')}`);
        }
        
        return { hasPublishableKey, hasSupabaseUrl, hasSupabaseKey };
      });

      // Test 2: Stripe Client Loading
      await runTest(1, async () => {
        const stripe = await stripeService.loadStripe();
        if (!stripe) {
          throw new Error('Failed to load Stripe client');
        }
        return { loaded: true };
      });

      // Test 3: Subscription Plans Configuration
      await runTest(2, async () => {
        const plans = subscriptionPlans;
        const paidPlan = plans.find(p => p.id === 'paid-monthly');
        const teacherPlan = plans.find(p => p.id === 'teacher-monthly');
        
        const issues = [];
        if (!paidPlan?.stripePriceId) issues.push('Paid plan missing Stripe price ID');
        if (!teacherPlan?.stripePriceId) issues.push('Teacher plan missing Stripe price ID');
        
        if (issues.length > 0) {
          throw new Error(issues.join('; '));
        }
        
        return { 
          plansCount: plans.length,
          paidPlanId: paidPlan?.stripePriceId,
          teacherPlanId: teacherPlan?.stripePriceId
        };
      });

      // Test 4: Customer Creation (Edge Function Test)
      await runTest(3, async () => {
        try {
          const customerId = await stripeService.createCustomer(
            currentUser.id,
            currentUser.email,
            currentUser.full_name || currentUser.email
          );
          return { customerId };
        } catch (err) {
          throw new Error(`Customer creation failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
        }
      });

      // Test 5: Checkout Session Creation
      await runTest(4, async () => {
        const paidPlan = subscriptionPlans.find(p => p.id === 'paid-monthly');
        if (!paidPlan?.stripePriceId) {
          throw new Error('Paid plan not configured');
        }

        try {
          const sessionId = await stripeService.createCheckoutSession(
            'paid-monthly',
            currentUser.id,
            `${window.location.origin}/test-success`,
            `${window.location.origin}/test-cancel`
          );
          return { sessionId };
        } catch (err) {
          throw new Error(`Checkout session creation failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
        }
      });

      // Test 6: Webhook Endpoints
      await runTest(5, async () => {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        if (!supabaseUrl) {
          throw new Error('Supabase URL not configured');
        }

        const webhookUrl = `${supabaseUrl}/functions/v1/stripe-webhook`;
        try {
          const response = await fetch(webhookUrl, { method: 'OPTIONS' });
          if (!response.ok) {
            throw new Error(`Webhook endpoint not accessible: ${response.status}`);
          }
          return { webhookUrl, accessible: true };
        } catch (err) {
          throw new Error(`Webhook endpoint test failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
        }
      });

      // Test 7: Database Schema
      await runTest(6, async () => {
        try {
          const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
          const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
          
          const subscription = await fetch(`${supabaseUrl}/rest/v1/user_subscriptions?select=*&limit=1`, {
            headers: {
              'apikey': supabaseKey,
              'Authorization': `Bearer ${supabaseKey}`
            }
          });
          
          if (!subscription.ok) {
            throw new Error('user_subscriptions table not accessible');
          }
          
          return { schemaAccessible: true };
        } catch (err) {
          throw new Error(`Database schema test failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
        }
      });

      // Test 8: Access Control
      await runTest(7, async () => {
        await refreshSubscription();
        const hasCorrectTier = userTier !== undefined;
        
        if (!hasCorrectTier) {
          throw new Error('User tier not properly detected');
        }
        
        return { userTier, accessControlWorking: true };
      });

    } catch (error) {
      console.error('Test suite error:', error);
    } finally {
      setIsRunning(false);
      setCurrentTestIndex(-1);
    }
  };

  const runTest = async (index: number, testFunction: () => Promise<any>) => {
    setCurrentTestIndex(index);
    updateTest(index, { status: 'running' });
    
    try {
      const result = await testFunction();
      updateTest(index, { 
        status: 'success', 
        message: 'Test passed',
        details: result
      });
    } catch (error) {
      updateTest(index, { 
        status: 'error', 
        message: error instanceof Error ? error.message : 'Test failed',
        details: error
      });
    }
  };

  const getTestIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'pending':
        return <div className="w-4 h-4 rounded-full bg-gray-300" />;
      case 'running':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const getOverallStatus = () => {
    const successCount = tests.filter(t => t.status === 'success').length;
    const errorCount = tests.filter(t => t.status === 'error').length;
    const totalTests = tests.length;
    
    if (errorCount > 0) return 'error';
    if (successCount === totalTests) return 'success';
    if (isRunning) return 'running';
    return 'pending';
  };

  const getPlanIcon = (tier: string) => {
    switch (tier) {
      case 'free': return <Star className="w-4 h-4" />;
      case 'paid': return <Zap className="w-4 h-4" />;
      case 'teacher': return <Crown className="w-4 h-4" />;
      default: return <Star className="w-4 h-4" />;
    }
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

  const overallStatus = getOverallStatus();

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Stripe Integration Health Check</h1>
        <p className="text-gray-600">Comprehensive test of subscription system components</p>
      </div>

      {/* Overall Status */}
      <Card className={`border-2 ${
        overallStatus === 'success' ? 'border-green-500 bg-green-50' :
        overallStatus === 'error' ? 'border-red-500 bg-red-50' :
        overallStatus === 'running' ? 'border-blue-500 bg-blue-50' :
        'border-gray-300'
      }`}>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {overallStatus === 'success' && <CheckCircle className="w-6 h-6 text-green-500" />}
            {overallStatus === 'error' && <XCircle className="w-6 h-6 text-red-500" />}
            {overallStatus === 'running' && <Loader2 className="w-6 h-6 animate-spin text-blue-500" />}
            {overallStatus === 'pending' && <AlertTriangle className="w-6 h-6 text-gray-500" />}
            <span>System Status</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {tests.filter(t => t.status === 'success').length}
              </div>
              <div className="text-sm text-gray-600">Tests Passed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {tests.filter(t => t.status === 'error').length}
              </div>
              <div className="text-sm text-gray-600">Tests Failed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {tests.filter(t => t.status === 'running').length}
              </div>
              <div className="text-sm text-gray-600">Running</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">
                {tests.filter(t => t.status === 'pending').length}
              </div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current User Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Current User Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Available Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {subscriptionPlans.map((plan) => (
                <div key={plan.id} className="flex justify-between items-center text-sm">
                  <span className="flex items-center space-x-2">
                    {getPlanIcon(plan.tier)}
                    <span>{plan.name}</span>
                  </span>
                  <div className="flex items-center space-x-2">
                    <span>€{plan.price}</span>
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

      {/* Test Results */}
      <Card>
        <CardHeader>
          <CardTitle>Test Results</CardTitle>
          <CardDescription>
            Detailed test results for each system component
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tests.map((test, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  {getTestIcon(test.status)}
                  <span className="font-medium">{test.name}</span>
                  {index === currentTestIndex && (
                    <Badge variant="outline" className="text-xs">Running</Badge>
                  )}
                </div>
                <div className="text-right">
                  <div className={`text-sm ${
                    test.status === 'success' ? 'text-green-600' :
                    test.status === 'error' ? 'text-red-600' :
                    'text-gray-600'
                  }`}>
                    {test.message || 'Pending'}
                  </div>
                  {test.details && (
                    <details className="text-xs text-gray-500 mt-1">
                      <summary className="cursor-pointer">Details</summary>
                      <pre className="mt-1 text-left bg-gray-100 p-2 rounded text-xs overflow-auto max-w-md">
                        {JSON.stringify(test.details, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex space-x-4">
        <Button 
          onClick={runAllTests} 
          disabled={isRunning || !currentUser?.id}
          className="flex-1"
        >
          {isRunning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Running Tests... ({tests.filter(t => t.status === 'success').length}/{tests.length})
            </>
          ) : (
            'Run All Tests'
          )}
        </Button>
        
        <Button 
          onClick={refreshSubscription} 
          variant="outline"
          disabled={isRunning}
        >
          Refresh Data
        </Button>
      </div>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              onClick={() => window.open('/app/subscription-test', '_blank')}
            >
              Open Subscription Test
            </Button>
            <Button 
              variant="outline"
              onClick={() => window.open('https://dashboard.stripe.com/', '_blank')}
            >
              Open Stripe Dashboard
            </Button>
            <Button 
              variant="outline"
              onClick={() => window.open(`${import.meta.env.VITE_SUPABASE_URL}/project/default/editor`, '_blank')}
            >
              Open Supabase Editor
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
