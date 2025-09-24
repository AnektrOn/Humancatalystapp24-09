# 🔧 Stripe Setup Fix Guide

## 🚨 Current Issues Identified

1. **Using Live Keys in Development** - You're using `pk_live_` and `sk_live_` keys which should only be used in production
2. **Missing Webhook Secret** - `VITE_STRIPE_WEBHOOK_SECRET` is not configured
3. **Stripe Price IDs** - The current price IDs may not match your actual Stripe products
4. **Success/Cancel URL Handling** - Fixed in the pricing page update

## 🚀 Step-by-Step Fix

### 1. Update Environment Variables

**IMPORTANT**: Update your `.env` file with the following:

```env
# Stripe Configuration (USE TEST KEYS FOR DEVELOPMENT)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_test_publishable_key_here
VITE_STRIPE_SECRET_KEY=sk_test_your_test_secret_key_here
VITE_STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Supabase Configuration (keep your existing values)
VITE_SUPABASE_URL=https://isxubfqqyfhycfdaceem.supabase.co
VITE_SUPABASE_ANON_KEY=your_existing_anon_key

VITE_AUTH_SIDE_IMAGE_URL=https://humancatalystprogram.com/wp-content/uploads/2025/08/University.jpg
```

### 2. Get Your Test Stripe Keys

1. Go to [Stripe Dashboard Test Mode](https://dashboard.stripe.com/test/apikeys)
2. Copy your **Publishable key** (starts with `pk_test_`)
3. Copy your **Secret key** (starts with `sk_test_`)
4. Replace the placeholder values in your `.env` file

### 3. Create Stripe Products and Prices

1. Go to [Stripe Dashboard Test Mode](https://dashboard.stripe.com/test/products)
2. Create two products:

#### Product 1: Paid User (€55/month)
- **Product Name**: "Paid User"
- **Description**: "Full access to all content and features"
- **Price**: €55.00 EUR
- **Billing**: Monthly recurring
- **Save the Price ID** (starts with `price_`)

#### Product 2: Teacher/Ambassador (€150/month)
- **Product Name**: "Teacher/Ambassador"
- **Description**: "Full access plus creation capabilities"
- **Price**: €150.00 EUR
- **Billing**: Monthly recurring
- **Save the Price ID** (starts with `price_`)

### 4. Update Subscription Plans

Update the price IDs in `src/types/subscription.ts`:

```typescript
// Replace these with your actual Stripe price IDs
stripePriceId: 'price_YOUR_ACTUAL_PAID_USER_PRICE_ID',
stripeProductId: 'prod_YOUR_ACTUAL_PAID_USER_PRODUCT_ID'

stripePriceId: 'price_YOUR_ACTUAL_TEACHER_PRICE_ID',
stripeProductId: 'prod_YOUR_ACTUAL_TEACHER_PRODUCT_ID'
```

### 5. Set Up Webhook Endpoint

1. Go to [Stripe Dashboard Test Mode](https://dashboard.stripe.com/test/webhooks)
2. Click "Add endpoint"
3. **Endpoint URL**: `https://isxubfqqyfhycfdaceem.supabase.co/functions/v1/stripe-webhook`
4. **Events to send**:
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `customer.subscription.deleted`
   - `customer.subscription.updated`
5. Click "Add endpoint"
6. **Copy the webhook signing secret** (starts with `whsec_`)
7. Add it to your `.env` file as `VITE_STRIPE_WEBHOOK_SECRET`

### 6. Deploy Edge Functions

Make sure your Supabase edge functions are deployed:

```bash
# Deploy all functions
supabase functions deploy

# Or deploy specific functions
supabase functions deploy stripe-create-checkout-session
supabase functions deploy stripe-webhook
supabase functions deploy stripe-create-portal-session
supabase functions deploy stripe-cancel-subscription
```

### 7. Test the Integration

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Go to your pricing page: `http://localhost:5173/pricing`

3. Test the checkout flow:
   - Click on a paid plan
   - Complete the Stripe checkout (use test card: 4242 4242 4242 4242)
   - Verify you're redirected back to the pricing page with success

## 🧪 Test Cards

Use these test cards in Stripe checkout:

- **Success**: 4242 4242 4242 4242
- **Decline**: 4000 0000 0000 0002
- **Requires Authentication**: 4000 0025 0000 3155

## 🔍 Troubleshooting

### Common Issues:

1. **"Stripe is not properly configured"**
   - Check that `VITE_STRIPE_PUBLISHABLE_KEY` is set in `.env`
   - Make sure you're using test keys, not live keys

2. **"This plan is not configured with Stripe yet"**
   - Verify the `stripePriceId` in `src/types/subscription.ts` matches your Stripe price ID
   - Check that the price ID exists in your Stripe dashboard

3. **Webhook errors**
   - Ensure the webhook endpoint URL is correct
   - Verify the webhook secret is properly set
   - Check Supabase function logs for errors

4. **Checkout session creation fails**
   - Verify your Supabase edge functions are deployed
   - Check that `VITE_SUPABASE_ANON_KEY` is correct
   - Ensure the user is authenticated before checkout

### Debug Steps:

1. Check browser console for errors
2. Check Supabase function logs: `supabase functions logs`
3. Verify environment variables are loaded: `console.log(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)`
4. Test edge function directly with curl or Postman

## ✅ Success Indicators

- ✅ Pricing page loads without errors
- ✅ Clicking "Choose Plan" redirects to Stripe checkout
- ✅ Stripe checkout completes successfully
- ✅ User is redirected back to pricing page with success message
- ✅ User subscription is updated in database
- ✅ Webhook events are received and processed

## 🚀 Next Steps

After fixing the Stripe setup:

1. Test the complete subscription flow
2. Verify user access levels are updated correctly
3. Test subscription cancellation
4. Set up production Stripe keys when ready to deploy
5. Configure production webhook endpoint

---

**Need Help?** Check the Supabase function logs and browser console for specific error messages.
