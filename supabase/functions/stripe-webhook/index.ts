import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'https://esm.sh/stripe@14.0.0'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2023-10-16',
})

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const signature = req.headers.get('stripe-signature')
    const body = await req.text()
    
    if (!signature) {
      throw new Error('No signature found')
    }

    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
    if (!webhookSecret) {
      throw new Error('Webhook secret not configured')
    }

    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    switch (event.type) {
      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object, supabaseClient)
        break
      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object, supabaseClient)
        break
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object, supabaseClient)
        break
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object, supabaseClient)
        break
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (err) {
    console.error('Webhook error:', err)
    return new Response(
      JSON.stringify({ error: err.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})

async function handlePaymentSucceeded(invoice: any, supabase: any) {
  const subscriptionId = invoice.subscription
  
  // Get subscription details to find the user
  const { data: subscription } = await supabase
    .from('user_subscriptions')
    .select('user_id, plan_id')
    .eq('stripe_subscription_id', subscriptionId)
    .single()

  if (!subscription) {
    console.error('Subscription not found for ID:', subscriptionId)
    return
  }

  // Update subscription status
  const { error: subscriptionError } = await supabase
    .from('user_subscriptions')
    .update({
      status: 'active',
      current_period_end: new Date(invoice.period_end * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscriptionId)

  if (subscriptionError) {
    console.error('Error updating subscription status:', subscriptionError)
  }

  // Update user's subscription tier in profiles table
  const tier = getTierFromPlanId(subscription.plan_id)
  const { error: profileError } = await supabase
    .from('profiles')
    .update({
      subscription_tier: tier,
      updated_at: new Date().toISOString(),
    })
    .eq('id', subscription.user_id)

  if (profileError) {
    console.error('Error updating user tier:', profileError)
  }
}

function getTierFromPlanId(planId: string): string {
  switch (planId) {
    case 'free':
      return 'free'
    case 'paid-monthly':
      return 'paid'
    case 'teacher-monthly':
      return 'teacher'
    case 'admin':
      return 'admin'
    default:
      return 'free'
  }
}

async function handlePaymentFailed(invoice: any, supabase: any) {
  const subscriptionId = invoice.subscription
  
  const { error } = await supabase
    .from('user_subscriptions')
    .update({
      status: 'inactive',
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscriptionId)

  if (error) {
    console.error('Error updating subscription status:', error)
  }
}

async function handleSubscriptionDeleted(subscription: any, supabase: any) {
  const subscriptionId = subscription.id
  
  // Get subscription details to find the user
  const { data: subscriptionData } = await supabase
    .from('user_subscriptions')
    .select('user_id')
    .eq('stripe_subscription_id', subscriptionId)
    .single()

  // Update subscription status
  const { error: subscriptionError } = await supabase
    .from('user_subscriptions')
    .update({
      status: 'cancelled',
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscriptionId)

  if (subscriptionError) {
    console.error('Error updating subscription status:', subscriptionError)
  }

  // Reset user's subscription tier to free
  if (subscriptionData?.user_id) {
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        subscription_tier: 'free',
        updated_at: new Date().toISOString(),
      })
      .eq('id', subscriptionData.user_id)

    if (profileError) {
      console.error('Error resetting user tier:', profileError)
    }
  }
}

async function handleSubscriptionUpdated(subscription: any, supabase: any) {
  const subscriptionId = subscription.id
  
  const { error } = await supabase
    .from('user_subscriptions')
    .update({
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscriptionId)

  if (error) {
    console.error('Error updating subscription:', error)
  }
} 