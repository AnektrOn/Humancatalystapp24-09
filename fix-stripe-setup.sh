#!/bin/bash

echo "🔧 Fixing Stripe Setup Issues"
echo "=============================="

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please create one first."
    exit 1
fi

echo "📋 Current Issues Found:"
echo "1. Using live Stripe keys (should use test keys for development)"
echo "2. Missing VITE_STRIPE_WEBHOOK_SECRET"
echo "3. Stripe price IDs may not match actual products"

echo ""
echo "🚀 Let's fix these issues:"

# Create backup
cp .env .env.backup.$(date +%Y%m%d_%H%M%S)
echo "✅ Created backup of current .env file"

echo ""
echo "📝 Please update your .env file with the following:"
echo ""
echo "# Stripe Configuration (USE TEST KEYS FOR DEVELOPMENT)"
echo "VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_test_publishable_key_here"
echo "VITE_STRIPE_SECRET_KEY=sk_test_your_test_secret_key_here"
echo "VITE_STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here"
echo ""
echo "# Supabase Configuration (keep your existing values)"
echo "VITE_SUPABASE_URL=your_supabase_url"
echo "VITE_SUPABASE_ANON_KEY=your_supabase_anon_key"
echo ""
echo "VITE_AUTH_SIDE_IMAGE_URL=your_image_url"

echo ""
echo "🔗 Next Steps:"
echo "1. Go to https://dashboard.stripe.com/test/apikeys"
echo "2. Copy your test publishable and secret keys"
echo "3. Replace the placeholder values in .env"
echo "4. Create webhook endpoint in Stripe dashboard"
echo "5. Copy webhook secret and add to .env"
echo ""
echo "📊 To get your webhook secret:"
echo "1. Go to https://dashboard.stripe.com/test/webhooks"
echo "2. Create endpoint: https://your-project.supabase.co/functions/v1/stripe-webhook"
echo "3. Select events: invoice.payment_succeeded, invoice.payment_failed, customer.subscription.deleted, customer.subscription.updated"
echo "4. Copy the webhook signing secret"

echo ""
echo "🎯 After updating .env, run:"
echo "npm run dev"
echo ""
echo "✅ Then test the pricing page at: http://localhost:5173/pricing"
