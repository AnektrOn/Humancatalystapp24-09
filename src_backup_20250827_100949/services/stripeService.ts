import { supabase } from '@/integrations/supabase/client';
import { 
  SubscriptionPlan, 
  UserSubscription, 
  StripePaymentIntent,
  SubscriptionUpgradeRequest,
  SubscriptionCancelRequest,
  SUBSCRIPTION_PLANS
} from '@/types/subscription';

const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const STRIPE_SECRET_KEY = import.meta.env.VITE_STRIPE_SECRET_KEY;
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const EDGE_FUNCTION_BASE = `${SUPABASE_URL}/functions/v1`;

export const stripeService = {
  /**
   * Initialize Stripe
   */
  async loadStripe() {
    if (typeof window !== 'undefined' && !window.Stripe) {
      const { loadStripe } = await import('@stripe/stripe-js');
      return loadStripe(STRIPE_PUBLISHABLE_KEY);
    }
    return window.Stripe;
  },

  /**
   * Create a customer in Stripe
   */
  async createCustomer(userId: string, email: string, name: string): Promise<string> {
    try {
      const response = await fetch(`${EDGE_FUNCTION_BASE}/stripe-create-customer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          userId,
          email,
          name,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create Stripe customer');
      }

      const data = await response.json();
      return data.customerId;
    } catch (error) {
      console.error('Error creating Stripe customer:', error);
      throw error;
    }
  },

  /**
   * Create a payment intent for subscription
   */
  async createPaymentIntent(
    planId: string, 
    customerId: string, 
    amount: number, 
    currency: string = 'EUR'
  ): Promise<StripePaymentIntent> {
    try {
      const response = await fetch(`${EDGE_FUNCTION_BASE}/stripe-create-payment-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          planId,
          customerId,
          amount,
          currency,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create payment intent');
      }

      const data = await response.json();
      return {
        id: data.id,
        amount: data.amount / 100, // Convert from cents
        currency: data.currency,
        status: data.status,
        clientSecret: data.client_secret,
        paymentMethodTypes: data.payment_method_types,
      };
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  },

  /**
   * Create a subscription in Stripe
   */
  async createSubscription(
    customerId: string, 
    planId: string, 
    interval: 'month' | 'year'
  ): Promise<string> {
    try {
      const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
      
      if (!plan) {
        throw new Error('Plan not found');
      }

      if (!plan.stripePriceId) {
        throw new Error('Plan does not have a Stripe price ID configured');
      }

      const response = await fetch(`${EDGE_FUNCTION_BASE}/stripe-create-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          customerId,
          planId,
          priceId: plan.stripePriceId,
          interval,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create subscription');
      }

      const data = await response.json();
      return data.subscriptionId;
    } catch (error) {
      console.error('Error creating subscription:', error);
      throw error;
    }
  },

  /**
   * Cancel a subscription
   */
  async cancelSubscription(subscriptionId: string): Promise<void> {
    try {
      const response = await fetch(`${EDGE_FUNCTION_BASE}/stripe-cancel-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          subscriptionId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to cancel subscription');
      }
    } catch (error) {
      console.error('Error canceling subscription:', error);
      throw error;
    }
  },

  /**
   * Get subscription details
   */
  async getSubscription(subscriptionId: string): Promise<any> {
    try {
      const response = await fetch(`${EDGE_FUNCTION_BASE}/stripe-subscription/${subscriptionId}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to get subscription');
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting subscription:', error);
      throw error;
    }
  },

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload: string, signature: string): boolean {
    // This should be implemented on the server side
    // For now, we'll return true as a placeholder
    return true;
  },

  /**
   * Handle webhook events
   */
  async handleWebhookEvent(event: any): Promise<void> {
    try {
      switch (event.type) {
        case 'invoice.payment_succeeded':
          await this.handlePaymentSucceeded(event.data.object);
          break;
        case 'invoice.payment_failed':
          await this.handlePaymentFailed(event.data.object);
          break;
        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(event.data.object);
          break;
        case 'customer.subscription.updated':
          await this.handleSubscriptionUpdated(event.data.object);
          break;
        default:
          console.log('Unhandled webhook event:', event.type);
      }
    } catch (error) {
      console.error('Error handling webhook event:', error);
      throw error;
    }
  },

  /**
   * Handle successful payment
   */
  async handlePaymentSucceeded(invoice: any): Promise<void> {
    try {
      const subscriptionId = invoice.subscription;
      
      // Update subscription status in database
      const { error } = await supabase
        .from('user_subscriptions')
        .update({
          status: 'active',
          current_period_end: new Date(invoice.period_end * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('stripe_subscription_id', subscriptionId);

      if (error) {
        console.error('Error updating subscription status:', error);
      }
    } catch (error) {
      console.error('Error handling payment succeeded:', error);
    }
  },

  /**
   * Handle failed payment
   */
  async handlePaymentFailed(invoice: any): Promise<void> {
    try {
      const subscriptionId = invoice.subscription;
      
      // Update subscription status in database
      const { error } = await supabase
        .from('user_subscriptions')
        .update({
          status: 'inactive',
          updated_at: new Date().toISOString(),
        })
        .eq('stripe_subscription_id', subscriptionId);

      if (error) {
        console.error('Error updating subscription status:', error);
      }
    } catch (error) {
      console.error('Error handling payment failed:', error);
    }
  },

  /**
   * Handle subscription deletion
   */
  async handleSubscriptionDeleted(subscription: any): Promise<void> {
    try {
      const subscriptionId = subscription.id;
      
      // Update subscription status in database
      const { error } = await supabase
        .from('user_subscriptions')
        .update({
          status: 'cancelled',
          updated_at: new Date().toISOString(),
        })
        .eq('stripe_subscription_id', subscriptionId);

      if (error) {
        console.error('Error updating subscription status:', error);
      }
    } catch (error) {
      console.error('Error handling subscription deleted:', error);
    }
  },

  /**
   * Handle subscription update
   */
  async handleSubscriptionUpdated(subscription: any): Promise<void> {
    try {
      const subscriptionId = subscription.id;
      
      // Update subscription in database
      const { error } = await supabase
        .from('user_subscriptions')
        .update({
          current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('stripe_subscription_id', subscriptionId);

      if (error) {
        console.error('Error updating subscription:', error);
      }
    } catch (error) {
      console.error('Error handling subscription updated:', error);
    }
  },

  /**
   * Create checkout session for subscription
   */
  async createCheckoutSession(planId: string, userId: string, successUrl: string, cancelUrl: string): Promise<string> {
    try {
      const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
      
      if (!plan) {
        throw new Error('Plan not found');
      }

      const response = await fetch(`${EDGE_FUNCTION_BASE}/stripe-create-checkout-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          planId,
          priceId: plan.stripePriceId,
          userId,
          successUrl,
          cancelUrl,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create checkout session');
      }

      const data = await response.json();
      return data.sessionId;
    } catch (error) {
      console.error('Error creating checkout session:', error);
      throw error;
    }
  },

  /**
   * Create portal session for subscription management
   */
  async createPortalSession(customerId: string, returnUrl: string): Promise<string> {
    try {
      const response = await fetch(`${EDGE_FUNCTION_BASE}/stripe-create-portal-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          customerId,
          returnUrl,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create portal session');
      }

      const data = await response.json();
      return data.url;
    } catch (error) {
      console.error('Error creating portal session:', error);
      throw error;
    }
  },
}; 