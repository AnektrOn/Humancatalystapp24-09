import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Crown, Star, Zap } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { SUBSCRIPTION_PLANS } from '@/types/subscription';

export default function PlanSelection() {
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    // Check for success/cancel parameters
    const success = searchParams.get('success');
    const canceled = searchParams.get('canceled');
    
    if (success === 'true') {
      setSuccessMessage('Payment successful! Redirecting to dashboard...');
      setError(null);
      // Redirect to dashboard after a short delay
      setTimeout(() => {
        navigate('/app/dashboard');
      }, 2000);
    } else if (canceled === 'true') {
      setError('Payment was canceled. You can try again anytime.');
    }
  }, [searchParams, navigate]);

  const plans = [
    {
      id: 'free',
      name: 'Free Explorer',
      icon: Star,
      price: '€0',
      period: 'Forever',
      description: 'Perfect for getting started',
      features: [
        'Access to Habits tracking',
        'Basic Dashboard',
        'Community features',
        'Limited content access',
        'Basic progress tracking'
      ],
      popular: false,
      color: 'text-gray-600'
    },
    {
      id: 'paid-monthly',
      name: 'Student',
      icon: Zap,
      price: '€55',
      period: 'per month',
      description: 'Most popular for serious learners',
      features: [
        'Full access to all content',
        'Advanced Analytics Dashboard',
        'Stellar Nexus premium features',
        'Unlimited posts viewing',
        'Priority support',
        'Exclusive learning paths',
        'Advanced skill tracking',
        'Gamification features'
      ],
      popular: true,
      color: 'text-blue-600'
    },
    {
      id: 'teacher-monthly',
      name: 'Teacher',
      icon: Crown,
      price: '€150',
      period: 'per month',
      description: 'For educators and content creators',
      features: [
        'Everything in Student plan',
        'Create and publish courses',
        'Manage learning groups',
        'Advanced analytics',
        'Content creation tools',
        'Student progress tracking',
        'Revenue sharing opportunities',
        'Priority creator support'
      ],
      popular: false,
      color: 'text-purple-600'
    }
  ];

  const handlePlanSelection = async () => {
    if (!selectedPlan) {
      setError('Please select a plan');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (selectedPlan === 'free') {
        // For free plan, just update the user's subscription tier and go to dashboard
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase
            .from('profiles')
            .update({ subscription_tier: 'free' })
            .eq('id', user.id);
        }
        navigate('/app/dashboard');
      } else {
        // For paid plans, create Stripe checkout session
        await handleCheckout(selectedPlan);
      }
    } catch (err) {
      console.error('Error selecting plan:', err);
      setError('Failed to select plan. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckout = async (planId: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('Authentication required. Please sign in again.');
        navigate('/auth');
        return;
      }

      const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
      if (!plan?.stripePriceId) {
        setError('This plan is not configured with Stripe yet. Please contact support.');
        return;
      }

      // Check if Stripe keys are configured
      if (!import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY) {
        setError('Stripe is not properly configured. Please contact support.');
        return;
      }

      // Get the user's session token with better error handling
      let session;
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Session error:', error);
          // Try to refresh the session
          const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
          if (refreshError) {
            setError('Authentication required. Please sign in again.');
            navigate('/auth');
            return;
          }
          session = refreshData.session;
        } else {
          session = data.session;
        }
      } catch (err) {
        console.error('Session retrieval error:', err);
        setError('Authentication required. Please sign in again.');
        navigate('/auth');
        return;
      }

      if (!session?.access_token) {
        setError('Authentication required. Please sign in again.');
        navigate('/auth');
        return;
      }

      // Create checkout session
      const EDGE_FUNCTION_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;
      const res = await fetch(`${EDGE_FUNCTION_BASE}/stripe-create-checkout-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          planId,
          priceId: plan.stripePriceId,
          userId: user.id,
          successUrl: `${window.location.origin}/plan-selection?success=true`,
          cancelUrl: `${window.location.origin}/plan-selection?canceled=true`,
        }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}: ${res.statusText}`);
      }
      
      if (data?.url) {
        window.location.href = data.url as string;
      } else if (data?.sessionId) {
        // Fallback: if only sessionId exists, use Stripe-hosted path
        window.location.href = `https://checkout.stripe.com/pay/${data.sessionId}`;
      } else {
        throw new Error('No checkout URL or session ID received');
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setError(err instanceof Error ? err.message : 'Failed to start checkout. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-zinc-50 to-amber-100 flex items-center justify-center p-6">
      <div className="max-w-6xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-zinc-900 mb-4">Choose Your Plan</h1>
          <p className="text-lg text-zinc-600">Select the plan that best fits your learning journey</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-center">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-center">
            {successMessage}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {plans.map((plan) => {
            const IconComponent = plan.icon;
            const isSelected = selectedPlan === plan.id;
            
            return (
              <Card 
                key={plan.id}
                className={`relative cursor-pointer transition-all duration-200 ${
                  isSelected 
                    ? 'ring-2 ring-blue-500 shadow-lg scale-105' 
                    : 'hover:shadow-md hover:scale-102'
                } ${plan.popular ? 'border-2 border-blue-500' : ''}`}
                onClick={() => setSelectedPlan(plan.id)}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <CardHeader className="text-center pb-4">
                  <div className="flex justify-center mb-4">
                    <IconComponent className={`h-8 w-8 ${plan.color}`} />
                  </div>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="text-3xl font-bold text-zinc-900">
                    {plan.price}
                    <span className="text-sm font-normal text-zinc-500">/{plan.period}</span>
                  </div>
                  <p className="text-sm text-zinc-600">{plan.description}</p>
                </CardHeader>
                
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-zinc-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button 
                    className={`w-full ${
                      isSelected 
                        ? 'bg-blue-500 hover:bg-blue-600' 
                        : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPlan(plan.id);
                    }}
                  >
                    {isSelected ? 'Selected' : 'Select Plan'}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center">
          <Button 
            onClick={handlePlanSelection}
            disabled={!selectedPlan || isLoading}
            size="lg"
            className="px-8 py-3 text-lg"
          >
            {isLoading ? 'Processing...' : 'Continue with Selected Plan'}
          </Button>
          
          <p className="text-sm text-zinc-500 mt-4">
            You can change your plan at any time in your account settings
          </p>
        </div>
      </div>
    </div>
  );
}
