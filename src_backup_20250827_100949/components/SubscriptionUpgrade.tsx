import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { useUserRoles } from '@/hooks/useUserRoles';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Star, Zap, Shield } from 'lucide-react';
import { stripeService } from '@/services/stripeService';

interface SubscriptionUpgradeProps {
  onClose?: () => void;
  showCurrentPlan?: boolean;
}

export const SubscriptionUpgrade: React.FC<SubscriptionUpgradeProps> = ({
  onClose,
  showCurrentPlan = true
}) => {
  const { currentUser } = useUserRoles();
  const { 
    userTier, 
    subscriptionPlans, 
    isLoading, 
    createSubscription,
    upgradeToTeacher 
  } = useSubscription();
  
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpgrade = async (planId: string) => {
    if (!currentUser?.email || !currentUser?.full_name) {
      setError('User information not available');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      if (planId === 'teacher' && userTier !== 'teacher') {
        // Handle teacher upgrade (automatic based on XP/reach)
        const result = await upgradeToTeacher(true);
        if (result.success) {
          alert('Successfully upgraded to Teacher/Ambassador!');
          onClose?.();
        } else {
          setError(result.error || 'Failed to upgrade to teacher');
        }
        return;
      }

      // Handle paid subscription through Stripe
      const plan = subscriptionPlans.find(p => p.id === planId);
      if (!plan || plan.tier === 'free' || plan.tier === 'admin') {
        setError('Invalid plan selected');
        return;
      }

      // Create checkout session
      const successUrl = `${window.location.origin}/dashboard?upgrade=success`;
      const cancelUrl = `${window.location.origin}/dashboard?upgrade=cancelled`;
      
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
          setError(error.message);
        }
      } else {
        setError('Failed to load Stripe');
      }
    } catch (err) {
      console.error('Error during upgrade:', err);
      setError(err instanceof Error ? err.message : 'Failed to process upgrade');
    } finally {
      setIsProcessing(false);
    }
  };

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
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading subscription plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {showCurrentPlan && (
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Current Plan</h2>
          <Badge className={`${getTierColor(userTier)} text-lg px-4 py-2`}>
            {getTierIcon(userTier)}
            <span className="ml-2 capitalize">{userTier} User</span>
          </Badge>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {subscriptionPlans
          .filter(plan => plan.tier !== 'admin') // Don't show admin plan in upgrade
          .map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative ${
                userTier === plan.tier 
                  ? 'ring-2 ring-blue-500 bg-blue-50' 
                  : 'hover:shadow-lg transition-shadow'
              }`}
            >
              {userTier === plan.tier && (
                <div className="absolute -top-2 -right-2">
                  <Badge className="bg-green-500 text-white">Current</Badge>
                </div>
              )}
              
              <CardHeader className="text-center">
                <div className="flex justify-center mb-2">
                  {getTierIcon(plan.tier)}
                </div>
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                <CardDescription>
                  {plan.price === 0 ? (
                    <span className="text-2xl font-bold text-green-600">Free</span>
                  ) : (
                    <span className="text-2xl font-bold">
                      €{plan.price}
                      <span className="text-sm text-gray-500">/{plan.interval}</span>
                    </span>
                  )}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <Check className="w-4 h-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                {userTier !== plan.tier && (
                  <Button
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={isProcessing}
                    className="w-full"
                    variant={plan.tier === 'teacher' ? 'default' : 'outline'}
                  >
                    {isProcessing ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Processing...
                      </div>
                    ) : plan.tier === 'teacher' ? (
                      'Upgrade to Teacher'
                    ) : (
                      'Upgrade Now'
                    )}
                  </Button>
                )}

                {userTier === plan.tier && (
                  <Button disabled className="w-full" variant="outline">
                    Current Plan
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      <div className="text-center text-sm text-gray-600">
        <p>All plans include secure payment processing via Stripe</p>
        <p>Cancel anytime • No hidden fees</p>
      </div>
    </div>
  );
}; 