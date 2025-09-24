# 🔗 Stripe Product Setup Guide

## Step 1: Create Products in Stripe Dashboard

### 1. Go to Stripe Dashboard
- Visit [dashboard.stripe.com](https://dashboard.stripe.com)
- Navigate to **Products** → **Add Product**

### 2. Create Premium Product (€55/month)
```
Product Name: Beacon Light Premium
Description: Full consciousness access with Stellar Nexus and advanced tools
Price: €55.00 EUR
Billing: Monthly recurring
```

### 3. Create Teacher Product (€150/month)
```
Product Name: Beacon Light Teacher
Description: Complete awakening platform with creation tools and analytics
Price: €150.00 EUR
Billing: Monthly recurring
```

## Step 2: Get Your Stripe IDs

### For Each Product, Copy These IDs:
1. **Product ID** (starts with `prod_`)
2. **Price ID** (starts with `price_`)

### How to Find Them:
1. Go to **Products** in Stripe Dashboard
2. Click on your product
3. In the **Pricing** section, click on the price
4. Copy the IDs from the URL or details

## Step 3: Update Your Code

### Replace the Placeholder IDs in `src/types/subscription.ts`:

```typescript
// Premium Tier (€55/month)
{
  id: 'paid-monthly',
  name: 'Paid User Monthly',
  tier: 'paid',
  price: 55,
  currency: 'EUR',
  interval: 'monthly',
  // ... other properties
  stripePriceId: 'price_YOUR_ACTUAL_PRICE_ID_HERE', // ← Replace this
  stripeProductId: 'prod_YOUR_ACTUAL_PRODUCT_ID_HERE' // ← Replace this
},

// Teacher Tier (€150/month)
{
  id: 'teacher-monthly',
  name: 'Teacher/Ambassador Monthly',
  tier: 'teacher',
  price: 150,
  currency: 'EUR',
  interval: 'monthly',
  // ... other properties
  stripePriceId: 'price_YOUR_ACTUAL_PRICE_ID_HERE', // ← Replace this
  stripeProductId: 'prod_YOUR_ACTUAL_PRODUCT_ID_HERE' // ← Replace this
}
```

## Step 4: Test the Integration

### 1. Start Your Development Server
```bash
npm run dev
```

### 2. Go to Your Landing Page
- Navigate to `/` (your landing page)
- Click on subscription tier buttons
- Test the sign-up flow

### 3. Check Stripe Dashboard
- Go to **Payments** to see test transactions
- Verify webhook events are being received

## Step 5: Environment Variables

### Make sure these are set in your `.env.local`:
```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
VITE_SUPABASE_URL=https://...
VITE_SUPABASE_ANON_KEY=eyJ...
```

## Example Stripe IDs Format

### Real Stripe IDs look like this:
- **Product ID**: `prod_1ABC123DEF456GHI789JKL`
- **Price ID**: `price_1ABC123DEF456GHI789JKL`

### Your IDs will be different - copy them exactly from your Stripe dashboard!

## Troubleshooting

### If buttons don't work:
1. Check browser console for errors
2. Verify Stripe keys are correct
3. Ensure Supabase edge functions are deployed
4. Check webhook configuration

### If payments fail:
1. Verify product/price IDs are correct
2. Check Stripe dashboard for error details
3. Ensure webhook endpoint is working
4. Verify customer creation is successful

## Next Steps

After linking your Stripe products:
1. ✅ Test the complete payment flow
2. ✅ Verify webhook handling
3. ✅ Test subscription upgrades/downgrades
4. ✅ Deploy to production
5. ✅ Set up production Stripe keys

## Need Help?

If you encounter issues:
1. Check the browser console for errors
2. Verify all environment variables are set
3. Ensure Supabase edge functions are deployed
4. Check Stripe dashboard for payment status 