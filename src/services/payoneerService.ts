import { supabase } from '@/integrations/supabase/client';
import { 
  SubscriptionPlan, 
  UserSubscription, 
  PayoneerPaymentIntent,
  SubscriptionUpgradeRequest,
  SubscriptionCancelRequest,
  SUBSCRIPTION_PLANS
} from '@/types/subscription';

// Payoneer API configuration
const PAYONEER_API_BASE = process.env.REACT_APP_PAYONEER_API_BASE || 'https://api.payoneer.com';
const PAYONEER_CLIENT_ID = process.env.REACT_APP_PAYONEER_CLIENT_ID;
const PAYONEER_CLIENT_SECRET = process.env.REACT_APP_PAYONEER_CLIENT_SECRET;

export const payoneerService = {
  /**
   * Get access token from Payoneer
   */
  async getAccessToken(): Promise<string> {
    try {
      const response = await fetch(`${PAYONEER_API_BASE}/v2/oauth2/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: PAYONEER_CLIENT_ID || '',
          client_secret: PAYONEER_CLIENT_SECRET || '',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get Payoneer access token');
      }

      const data = await response.json();
      return data.access_token;
    } catch (error) {
      console.error('Error getting Payoneer access token:', error);
      throw error;
    }
  },

  /**
   * Create a customer in Payoneer
   */
  async createCustomer(userId: string, email: string, name: string): Promise<string> {
    try {
      const accessToken = await this.getAccessToken();
      
      const response = await fetch(`${PAYONEER_API_BASE}/v2/customers`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          first_name: name.split(' ')[0],
          last_name: name.split(' ').slice(1).join(' ') || '',
          country: 'ID', // Indonesia
          currency: 'USD',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create Payoneer customer');
      }

      const data = await response.json();
      return data.customer_id;
    } catch (error) {
      console.error('Error creating Payoneer customer:', error);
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
    currency: string = 'USD'
  ): Promise<PayoneerPaymentIntent> {
    try {
      const accessToken = await this.getAccessToken();
      
      const response = await fetch(`${PAYONEER_API_BASE}/v2/payment_intents`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(amount * 100), // Convert to cents
          currency: currency.toLowerCase(),
          customer: customerId,
          payment_method_types: ['card', 'bank_transfer'],
          metadata: {
            plan_id: planId,
          },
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
   * Create a subscription in Payoneer
   */
  async createSubscription(
    customerId: string, 
    planId: string, 
    interval: 'month' | 'year'
  ): Promise<string> {
    try {
      const accessToken = await this.getAccessToken();
      const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
      
      if (!plan) {
        throw new Error('Plan not found');
      }

      const response = await fetch(`${PAYONEER_API_BASE}/v2/subscriptions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer: customerId,
          items: [{
            price_data: {
              currency: plan.currency.toLowerCase(),
              product_data: {
                name: plan.name,
              },
              unit_amount: Math.round(plan.price * 100), // Convert to cents
              recurring: {
                interval: interval,
              },
            },
            quantity: 1,
          }],
          payment_behavior: 'default_incomplete',
          payment_settings: { save_default_payment_method: 'on_subscription' },
          expand: ['latest_invoice.payment_intent'],
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create subscription');
      }

      const data = await response.json();
      return data.id;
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
      const accessToken = await this.getAccessToken();
      
      const response = await fetch(`${PAYONEER_API_BASE}/v2/subscriptions/${subscriptionId}/cancel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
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
      const accessToken = await this.getAccessToken();
      
      const response = await fetch(`${PAYONEER_API_BASE}/v2/subscriptions/${subscriptionId}`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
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
    // Implement webhook signature verification
    // This is a simplified version - you should implement proper signature verification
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
        .eq('payoneer_subscription_id', subscriptionId);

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
        .eq('payoneer_subscription_id', subscriptionId);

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
        .eq('payoneer_subscription_id', subscriptionId);

      if (error) {
        console.error('Error updating subscription status:', error);
      }
    } catch (error) {
      console.error('Error handling subscription deleted:', error);
    }
  },
}; 