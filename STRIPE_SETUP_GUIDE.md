# Stripe Setup Guide

## Current Issue
The "Something went wrong" error occurs because we're using **test Stripe keys** with **placeholder price IDs** that don't exist in Stripe.

## Solution Options

### Option 1: Use Test Mode (Recommended for Development)

#### Step 1: Create Test Products in Stripe Dashboard
1. Go to [Stripe Dashboard](https://dashboard.stripe.com/test/products)
2. Make sure you're in **Test Mode** (toggle in top-right)
3. Create two products:

**Product 1: Beacon Light Premium**
- Name: `Beacon Light Premium`
- Price: `€55/month`
- Billing: `Recurring`
- Interval: `Monthly`
- Copy the **Price ID** (starts with `price_`)

**Product 2: Beacon Light Teacher**
- Name: `Beacon Light Teacher`
- Price: `€150/month`
- Billing: `Recurring`
- Interval: `Monthly`
- Copy the **Price ID** (starts with `price_`)

#### Step 2: Update Price IDs
Edit `src/types/subscription.ts` and replace the placeholder price IDs:

```typescript
// Paid User (€55/month)
stripePriceId: 'price_YOUR_ACTUAL_TEST_PRICE_ID_HERE', // Replace with test price ID
stripeProductId: 'prod_YOUR_ACTUAL_TEST_PRODUCT_ID_HERE' // Replace with test product ID

// Teacher (€150/month)
stripePriceId: 'price_YOUR_ACTUAL_TEST_PRICE_ID_HERE', // Replace with test price ID
stripeProductId: 'prod_YOUR_ACTUAL_TEST_PRODUCT_ID_HERE' // Replace with test product ID
```

### Option 2: Use Live Mode (Production)

#### Step 1: Switch to Live Keys
1. Go to [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
2. Switch to **Live Mode**
3. Copy your **Live Publishable Key** and **Live Secret Key**

#### Step 2: Update Environment Variables
Edit `.env` file:

```bash
# Stripe Configuration (LIVE KEYS FOR PRODUCTION)
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_YOUR_LIVE_PUBLISHABLE_KEY
VITE_STRIPE_SECRET_KEY=sk_live_YOUR_LIVE_SECRET_KEY
```

#### Step 3: Use Live Price IDs
Edit `src/types/subscription.ts` and use the live price IDs:

```typescript
// Paid User (€55/month)
stripePriceId: 'price_1RsBI0RrDZh0IzMXBc0rGV0t', // Your live price ID
stripeProductId: 'prod_SnmrGmPkmdCfi3' // Your live product ID

// Teacher (€150/month)
stripePriceId: 'price_1RsBIYRrDZh0IzMXeheMXIBE', // Your live price ID
stripeProductId: 'prod_1XYZ789ABC123DEF456GHI' // Your live product ID
```

## Testing

### Test Cards (Test Mode Only)
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **3D Secure**: `4000 0025 0000 3155`

### Debug Page
Visit `http://localhost:8080/stripe-debug` to test the integration.

## Current Status
- ✅ **Test keys** configured in `.env`
- ❌ **Test price IDs** need to be created in Stripe Dashboard
- ❌ **Edge Function** not properly deployed

## Next Steps
1. **Choose Option 1 or 2** above
2. **Create products** in Stripe Dashboard
3. **Update price IDs** in `src/types/subscription.ts`
4. **Test payment flow** using debug page
5. **Deploy Edge Function** (optional, fallback works)

## Troubleshooting

### "Something went wrong" Error
- **Cause**: Price ID doesn't exist in Stripe
- **Solution**: Create products in Stripe Dashboard or use correct price IDs

### "Invalid JWT" Error
- **Cause**: Edge Function not properly deployed
- **Solution**: Fallback system handles this automatically

### "Stripe failed to load" Error
- **Cause**: Invalid publishable key
- **Solution**: Check environment variables and Stripe key format 