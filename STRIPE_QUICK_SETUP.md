# 🚀 Stripe Quick Setup - Get Your Buttons Working!

## ✅ Current Status
- **Stripe Keys**: ✅ Configured (test mode)
- **Stripe Service**: ✅ Working
- **Buttons**: ✅ Fixed to use Stripe
- **Issue**: ❌ Price IDs are placeholders

## 🔧 Quick Fix (5 minutes)

### Step 1: Create Products in Stripe Dashboard

1. **Go to Stripe Dashboard**: https://dashboard.stripe.com/test/products
2. **Make sure you're in TEST MODE** (toggle in top-right)

3. **Create Product 1 - Paid User (€55/month)**:
   - Click "Add Product"
   - **Name**: `Beacon Light Premium`
   - **Description**: `Full consciousness access with Stellar Nexus and advanced tools`
   - **Price**: `€55.00 EUR`
   - **Billing**: `Monthly recurring`
   - **Save** and copy the **Price ID** (starts with `price_`)

4. **Create Product 2 - Teacher (€150/month)**:
   - Click "Add Product"
   - **Name**: `Beacon Light Teacher`
   - **Description**: `Complete awakening platform with creation tools and analytics`
   - **Price**: `€150.00 EUR`
   - **Billing**: `Monthly recurring`
   - **Save** and copy the **Price ID** (starts with `price_`)

### Step 2: Update Price IDs in Code

Edit `src/types/subscription.ts` and replace the placeholder price IDs:

```typescript
// Find these lines around line 140-141:
stripePriceId: 'price_1RutXI2MKT6Humxnh0WBkhCp', // TODO: Create test price in Stripe Dashboard
stripeProductId: 'prod_Sqai6krfAiWSiN' // TODO: Create test product in Stripe Dashboard

// Replace with your actual price ID:
stripePriceId: 'price_YOUR_ACTUAL_PRICE_ID_HERE', // Replace with your actual price ID
stripeProductId: 'prod_YOUR_ACTUAL_PRODUCT_ID_HERE' // Replace with your actual product ID
```

```typescript
// Find these lines around line 174-175:
stripePriceId: 'price_1RutXd2MKT6HumxnPAWpttF5', // TODO: Create test price in Stripe Dashboard
stripeProductId: 'prod_SqajBwhcCkY0XA' // TODO: Create test product in Stripe Dashboard

// Replace with your actual price ID:
stripePriceId: 'price_YOUR_ACTUAL_PRICE_ID_HERE', // Replace with your actual price ID
stripeProductId: 'prod_YOUR_ACTUAL_PRODUCT_ID_HERE' // Replace with your actual product ID
```

### Step 3: Test the Buttons

1. **Start your dev server**: `npm run dev`
2. **Go to**: `http://localhost:5173/`
3. **Click "Choose Plan"** on Paid or Teacher plans
4. **Expected**: Redirects to Stripe checkout page

## 🧪 Test Cards (Stripe Test Mode)

Use these test card numbers:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **3D Secure**: `4000 0025 0000 3155`

**Expiry**: Any future date (e.g., `12/25`)
**CVC**: Any 3 digits (e.g., `123`)

## 🔍 How to Find Your Price IDs

1. **In Stripe Dashboard**:
   - Go to **Products** → Click your product
   - In the **Pricing** section, click on the price
   - Copy the **Price ID** from the URL or details

2. **Example Price ID**: `price_1ABC123DEF456GHI789`

## 🚨 Common Issues & Solutions

### Issue: "Stripe price ID not configured"
**Solution**: You haven't updated the price IDs in `src/types/subscription.ts`

### Issue: "Plan not found"
**Solution**: Check that the plan ID matches exactly in your subscription plans

### Issue: "Stripe failed to load"
**Solution**: Check your `VITE_STRIPE_PUBLISHABLE_KEY` in `.env` file

### Issue: "Network error"
**Solution**: Check your internet connection and Stripe dashboard access

## 📋 Complete Example

Here's what your updated `src/types/subscription.ts` should look like:

```typescript
{
  id: 'paid-monthly',
  name: 'Paid User Monthly',
  tier: 'paid',
  price: 55,
  currency: 'EUR',
  interval: 'monthly',
  // ... other properties
  stripePriceId: 'price_1ABC123DEF456GHI789', // Your actual price ID
  stripeProductId: 'prod_1ABC123DEF456GHI789' // Your actual product ID
},
{
  id: 'teacher-monthly',
  name: 'Teacher/Ambassador Monthly',
  tier: 'teacher',
  price: 150,
  currency: 'EUR',
  interval: 'monthly',
  // ... other properties
  stripePriceId: 'price_1XYZ789ABC123DEF456', // Your actual price ID
  stripeProductId: 'prod_1XYZ789ABC123DEF456' // Your actual product ID
}
```

## ✅ Verification Checklist

- [ ] Created products in Stripe Dashboard (test mode)
- [ ] Copied price IDs from Stripe Dashboard
- [ ] Updated `src/types/subscription.ts` with real price IDs
- [ ] Started dev server (`npm run dev`)
- [ ] Tested "Choose Plan" buttons
- [ ] Verified redirect to Stripe checkout
- [ ] Tested with test card numbers

## 🎯 Expected Result

After completing these steps:
1. **Free Plan**: Works immediately (no Stripe needed)
2. **Paid Plan**: Redirects to Stripe checkout with €55/month
3. **Teacher Plan**: Redirects to Stripe checkout with €150/month
4. **Payment**: Processes successfully with test cards
5. **Success**: User redirected back to dashboard with upgraded access

## 🆘 Need Help?

If you're still having issues:
1. Check the browser console for error messages
2. Verify your Stripe keys are correct in `.env`
3. Make sure you're in Stripe test mode
4. Check that price IDs are exactly as shown in Stripe Dashboard

Your Stripe integration is already set up - you just need to create the products and update the price IDs!
