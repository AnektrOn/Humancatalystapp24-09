import { loadStripe } from '@stripe/stripe-js';
import { SUBSCRIPTION_PLANS } from '../types/subscription';

const EDGE_FUNCTION_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;

export const stripeService = {
  /**
   * Initialize Stripe
   */
  async loadStripe() {
    if (typeof window === 'undefined') return null;
    
    console.log('Loading Stripe with key:', import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY?.substring(0, 20) + '...');
    const stripe = await loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
    console.log('Stripe loaded:', !!stripe);
    return stripe;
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

      // Try Edge Function first
      try {
        console.log('Attempting Edge Function checkout session creation...');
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

        console.log('Edge Function response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('Edge Function success, session ID:', data.sessionId);
          return data.sessionId;
        } else {
          const errorData = await response.text();
          console.warn('Edge Function failed with status:', response.status, 'Error:', errorData);
        }
      } catch (edgeFunctionError) {
        console.warn('Edge Function failed, using fallback:', edgeFunctionError);
      }

      // Fallback: Create checkout session directly with Stripe
      const stripe = await this.loadStripe();
      if (!stripe) {
        throw new Error('Stripe failed to load');
      }

      console.log('Using direct Stripe fallback for price ID:', plan.stripePriceId);
      
      // Check if this is a placeholder price ID
      if (plan.stripePriceId.startsWith('price_test_') && plan.stripePriceId.includes('_test_')) {
        throw new Error(`Test price ID not configured: ${plan.stripePriceId}. Please create test products in Stripe Dashboard or use live price IDs.`);
      }
      
      console.log('Creating Stripe checkout session with price ID:', plan.stripePriceId);
      
      // Use Stripe's redirectToCheckout with line items
      const { error } = await stripe.redirectToCheckout({
        lineItems: [{
          price: plan.stripePriceId,
          quantity: 1,
        }],
        mode: 'subscription',
        successUrl: successUrl,
        cancelUrl: cancelUrl,
        clientReferenceId: userId,
      });

      if (error) {
        console.error('Stripe checkout error:', error);
        throw new Error(`Stripe checkout error: ${error.message}`);
      }

      // If we get here, the redirect should have happened
      return 'redirected';
    } catch (error) {
      console.error('Error creating checkout session:', error);
      throw error;
    }
  },

  /**
   * Redirect to checkout (legacy method for Edge Function sessions)
   */
  async redirectToCheckout(sessionId: string): Promise<{ error?: any }> {
    try {
      // This method is now only used for Edge Function sessions
      // Direct Stripe checkout is handled in createCheckoutSession
      
      const stripeInstance = await this.loadStripe();
      if (!stripeInstance) {
        throw new Error('Stripe failed to load');
      }

      const { error } = await stripeInstance.redirectToCheckout({ sessionId });
      return { error };
    } catch (error) {
      console.error('Error redirecting to checkout:', error);
      return { error };
    }
  },

  /**
   * Handle subscription updated
   */
  async handleSubscriptionUpdated(subscription: any): Promise<void> {
    try {
      // Handle subscription updates
      console.log('Subscription updated:', subscription);
    } catch (error) {
      console.error('Error handling subscription updated:', error);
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

  /**
   * Create customer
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
        throw new Error('Failed to create customer');
      }

      const data = await response.json();
      return data.customerId;
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  },
}; 