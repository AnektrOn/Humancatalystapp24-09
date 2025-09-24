import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Check, X, AlertTriangle, Loader2 } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '@/types/subscription';
import { supabase } from '@/integrations/supabase/client';

export const StripeDiagnostic: React.FC = () => {
  const [diagnostics, setDiagnostics] = useState<any>({});
  const [isRunning, setIsRunning] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const runDiagnostics = async () => {
    setIsRunning(true);
    const results: any = {};

    try {
      // 1. Check environment variables
      results.envVars = {
        hasPublishableKey: !!import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY,
        hasSecretKey: !!import.meta.env.VITE_STRIPE_SECRET_KEY,
        hasWebhookSecret: !!import.meta.env.VITE_STRIPE_WEBHOOK_SECRET,
        hasSupabaseUrl: !!import.meta.env.VITE_SUPABASE_URL,
        hasSupabaseAnonKey: !!import.meta.env.VITE_SUPABASE_ANON_KEY,
        publishableKeyType: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY?.startsWith('pk_test_') ? 'test' : 
                           import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY?.startsWith('pk_live_') ? 'live' : 'unknown'
      };

      // 2. Check subscription plans configuration
      results.subscriptionPlans = {
        totalPlans: SUBSCRIPTION_PLANS.length,
        plansWithPriceIds: SUBSCRIPTION_PLANS.filter(p => p.stripePriceId).length,
        plansWithProductIds: SUBSCRIPTION_PLANS.filter(p => p.stripeProductId).length,
        priceIds: SUBSCRIPTION_PLANS.map(p => ({ id: p.id, priceId: p.stripePriceId, productId: p.stripeProductId }))
      };

      // 3. Check user authentication
      results.userAuth = {
        isAuthenticated: !!user,
        userId: user?.id || null,
        email: user?.email || null
      };

      // 4. Test edge function connectivity
      try {
        const EDGE_FUNCTION_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;
        const response = await fetch(`${EDGE_FUNCTION_BASE}/stripe-create-checkout-session`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            planId: 'paid-monthly',
            priceId: 'test_price_id',
            userId: 'test_user_id',
            successUrl: 'http://localhost:3000/success',
            cancelUrl: 'http://localhost:3000/cancel',
          }),
        });
        
        results.edgeFunction = {
          isAccessible: response.status !== 404,
          status: response.status,
          statusText: response.statusText
        };
      } catch (error) {
        results.edgeFunction = {
          isAccessible: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }

      // 5. Check database tables
      try {
        const { data: subscriptions, error: subError } = await supabase
          .from('user_subscriptions')
          .select('count')
          .limit(1);
        
        results.database = {
          subscriptionsTable: !subError,
          subscriptionsError: subError?.message || null
        };
      } catch (error) {
        results.database = {
          subscriptionsTable: false,
          subscriptionsError: error instanceof Error ? error.message : 'Unknown error'
        };
      }

    } catch (error) {
      results.generalError = error instanceof Error ? error.message : 'Unknown error';
    }

    setDiagnostics(results);
    setIsRunning(false);
  };

  const getStatusIcon = (status: boolean) => {
    return status ? <Check className="w-4 h-4 text-green-500" /> : <X className="w-4 h-4 text-red-500" />;
  };

  const getStatusBadge = (status: boolean, text: string) => {
    return (
      <Badge variant={status ? "default" : "destructive"}>
        {getStatusIcon(status)}
        <span className="ml-1">{text}</span>
      </Badge>
    );
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Stripe Diagnostic Tool</h1>
        <Button onClick={runDiagnostics} disabled={isRunning}>
          {isRunning ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Running...
            </>
          ) : (
            'Run Diagnostics'
          )}
        </Button>
      </div>

      {Object.keys(diagnostics).length > 0 && (
        <div className="space-y-4">
          {/* Environment Variables */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Environment Variables
                {getStatusBadge(
                  diagnostics.envVars?.hasPublishableKey && 
                  diagnostics.envVars?.hasSecretKey && 
                  diagnostics.envVars?.hasWebhookSecret,
                  'Configuration'
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  {getStatusIcon(diagnostics.envVars?.hasPublishableKey)}
                  <span>Publishable Key</span>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(diagnostics.envVars?.hasSecretKey)}
                  <span>Secret Key</span>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(diagnostics.envVars?.hasWebhookSecret)}
                  <span>Webhook Secret</span>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(diagnostics.envVars?.hasSupabaseUrl)}
                  <span>Supabase URL</span>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(diagnostics.envVars?.hasSupabaseAnonKey)}
                  <span>Supabase Anon Key</span>
                </div>
              </div>
              {diagnostics.envVars?.publishableKeyType && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Key Type: <strong>{diagnostics.envVars.publishableKeyType.toUpperCase()}</strong>
                    {diagnostics.envVars.publishableKeyType === 'live' && (
                      <span className="text-red-600 ml-2">⚠️ Using live keys in development!</span>
                    )}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Subscription Plans */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Subscription Plans
                {getStatusBadge(
                  diagnostics.subscriptionPlans?.plansWithPriceIds === diagnostics.subscriptionPlans?.totalPlans - 1,
                  'Configuration'
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p>Total Plans: {diagnostics.subscriptionPlans?.totalPlans}</p>
                <p>Plans with Price IDs: {diagnostics.subscriptionPlans?.plansWithPriceIds}</p>
                <p>Plans with Product IDs: {diagnostics.subscriptionPlans?.plansWithProductIds}</p>
                
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Price IDs:</h4>
                  {diagnostics.subscriptionPlans?.priceIds?.map((plan: any) => (
                    <div key={plan.id} className="text-sm">
                      <strong>{plan.id}:</strong> {plan.priceId || 'Not configured'}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* User Authentication */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                User Authentication
                {getStatusBadge(diagnostics.userAuth?.isAuthenticated, 'Status')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p>Authenticated: {diagnostics.userAuth?.isAuthenticated ? 'Yes' : 'No'}</p>
                {diagnostics.userAuth?.email && (
                  <p>Email: {diagnostics.userAuth.email}</p>
                )}
                {diagnostics.userAuth?.userId && (
                  <p>User ID: {diagnostics.userAuth.userId}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Edge Functions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Edge Functions
                {getStatusBadge(diagnostics.edgeFunction?.isAccessible, 'Accessibility')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p>Accessible: {diagnostics.edgeFunction?.isAccessible ? 'Yes' : 'No'}</p>
                {diagnostics.edgeFunction?.status && (
                  <p>Status: {diagnostics.edgeFunction.status} {diagnostics.edgeFunction.statusText}</p>
                )}
                {diagnostics.edgeFunction?.error && (
                  <Alert variant="destructive">
                    <AlertDescription>{diagnostics.edgeFunction.error}</AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Database */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Database
                {getStatusBadge(diagnostics.database?.subscriptionsTable, 'Tables')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p>Subscriptions Table: {diagnostics.database?.subscriptionsTable ? 'Exists' : 'Missing'}</p>
                {diagnostics.database?.subscriptionsError && (
                  <Alert variant="destructive">
                    <AlertDescription>{diagnostics.database.subscriptionsError}</AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>

          {/* General Errors */}
          {diagnostics.generalError && (
            <Alert variant="destructive">
              <AlertDescription>{diagnostics.generalError}</AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Recommendations */}
      {Object.keys(diagnostics).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {!diagnostics.envVars?.hasWebhookSecret && (
                <p>• Add VITE_STRIPE_WEBHOOK_SECRET to your .env file</p>
              )}
              {diagnostics.envVars?.publishableKeyType === 'live' && (
                <p>• Switch to test keys for development</p>
              )}
              {diagnostics.subscriptionPlans?.plansWithPriceIds < diagnostics.subscriptionPlans?.totalPlans - 1 && (
                <p>• Configure Stripe price IDs for all paid plans</p>
              )}
              {!diagnostics.edgeFunction?.isAccessible && (
                <p>• Deploy Supabase edge functions: supabase functions deploy</p>
              )}
              {!diagnostics.database?.subscriptionsTable && (
                <p>• Run database migrations: supabase db push</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
