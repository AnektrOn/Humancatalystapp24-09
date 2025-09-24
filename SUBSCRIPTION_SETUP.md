# Subscription System Setup Guide

## 🎯 **Overview**

This subscription system implements a 4-tier membership model with Stripe payment processing:

1. **Free Users** (€0/month) - Basic access to Habits and Dashboard
2. **Paid Users** (€55/month) - Full content access, no management features
3. **Teacher/Ambassador** (€150/month or XP-based) - Full access + creation capabilities
4. **Admin** (Free, backend-assigned) - Complete system access

## 🚀 **Quick Setup**

### **1. Environment Variables**

Create a `.env` file in your project root:

```env
# Stripe Configuration
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
REACT_APP_STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here

# Supabase Configuration
REACT_APP_SUPABASE_URL=your_supabase_url_here
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### **2. Stripe Setup**

1. **Create Stripe Account**: Sign up at [stripe.com](https://stripe.com)
2. **Get API Keys**: From Stripe Dashboard → Developers → API Keys
3. **Create Products & Prices**:
   - Product: "Paid User" → Price: €55/month
   - Product: "Teacher/Ambassador" → Price: €150/month
4. **Update Price IDs**: Replace `price_paid_monthly` and `price_teacher_monthly` in `src/types/subscription.ts`

### **3. Database Migration**

Run the subscription migration:

```sql
-- This will be applied when you run your Supabase migrations
-- File: supabase/migrations/20250101000008_create_subscription_tables.sql
```

### **4. Backend API Routes**

You'll need to create these API endpoints for Stripe integration:

```typescript
// /api/stripe/create-customer
// /api/stripe/create-payment-intent
// /api/stripe/create-subscription
// /api/stripe/cancel-subscription
// /api/stripe/create-checkout-session
// /api/stripe/create-portal-session
// /api/stripe/webhook
```

## 📋 **Usage Examples**

### **Protecting Routes**

```tsx
import { ContentRestriction } from '@/components/ContentRestriction';

// Protect a page
<ContentRestriction 
  requiredTier="paid" 
  contentType="stellarNexus"
>
  <StellarNexus />
</ContentRestriction>

// Protect with specific difficulty
<ContentRestriction 
  requiredTier="paid" 
  contentType="posts"
  difficultyLevel={5}
>
  <PostContent />
</ContentRestriction>
```

### **Using Subscription Hook**

```tsx
import { useSubscription } from '@/hooks/useSubscription';

const MyComponent = () => {
  const { 
    userTier, 
    canAccessToolbox, 
    canCreateCourses,
    createSubscription 
  } = useSubscription();

  if (!canAccessToolbox) {
    return <UpgradePrompt />;
  }

  return <Toolbox />;
};
```

### **Upgrade Modal**

```tsx
import { SubscriptionUpgrade } from '@/components/SubscriptionUpgrade';

<SubscriptionUpgrade 
  onClose={() => setShowUpgrade(false)}
  showCurrentPlan={true}
/>
```

## 🔐 **Content Access Matrix**

| Feature | Free | Paid | Teacher | Admin |
|---------|------|------|---------|-------|
| Habits Page | ✅ | ✅ | ✅ | ✅ |
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Toolbox | ❌ | ✅ | ✅ | ✅ |
| Stellar Nexus | ❌ | ✅ | ✅ | ✅ |
| Posts Viewing | ❌ | ✅ | ✅ | ✅ |
| Create Courses | ❌ | ❌ | ✅ | ✅ |
| Create Groups | ❌ | ❌ | ✅ | ✅ |
| Create Posts | ❌ | ❌ | ✅ | ✅ |
| Create Toolbox | ❌ | ❌ | ✅ | ✅ |
| Admin Panel | ❌ | ❌ | ❌ | ✅ |

## 🎓 **Teacher Upgrade System**

Users can be upgraded to Teacher/Ambassador automatically based on:

- **XP Threshold**: 10,000 XP
- **Reach Threshold**: 1,000 reach count

Or manually through admin panel.

## 💳 **Payment Flow**

1. User clicks "Upgrade"
2. Stripe checkout session created
3. User redirected to Stripe payment page
4. Payment processed
5. Webhook updates subscription status
6. User gains access to new features

## 🔧 **Customization**

### **Modifying Plans**

Edit `SUBSCRIPTION_PLANS` in `src/types/subscription.ts`:

```typescript
export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'your-plan',
    name: 'Your Plan',
    tier: 'paid',
    price: 99.99,
    currency: 'EUR',
    interval: 'monthly',
    features: ['Your features'],
    accessLevel: {
      canAccessHabits: true,
      // ... other access levels
    }
  }
];
```

### **Modifying Access Logic**

Update `canAccessContent` function in `src/types/subscription.ts`:

```typescript
export function canAccessContent(
  userTier: SubscriptionTier,
  contentType: string,
  // ... other parameters
): boolean {
  // Your custom logic here
}
```

## 🚨 **Security Notes**

1. **Never expose secret keys** in frontend code
2. **Always verify webhook signatures** on backend
3. **Use RLS policies** for database security
4. **Validate user permissions** on both frontend and backend

## 📞 **Support**

For issues with:
- **Stripe**: Check Stripe documentation and logs
- **Database**: Check Supabase logs and RLS policies
- **Frontend**: Check browser console and React DevTools

## 🔄 **Testing**

1. **Test with Stripe test keys** first
2. **Use test cards** from Stripe documentation
3. **Test webhook handling** with Stripe CLI
4. **Verify subscription status** in database

## 📈 **Analytics**

The system tracks:
- Subscription conversions
- Revenue metrics
- User tier distribution
- Feature usage by tier

Access via `subscriptionService.getSubscriptionStats()`. 