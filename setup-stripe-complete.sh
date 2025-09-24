#!/bin/bash

# 🚀 Complete Stripe Subscription Setup Script
# This script helps you set up the Stripe subscription system

echo "🎯 Beacon Light - Stripe Subscription Setup"
echo "==========================================="
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local file..."
    touch .env.local
fi

echo "📋 Please provide your Stripe credentials:"
echo ""

# Get Stripe Publishable Key
read -p "🔑 Enter your Stripe Publishable Key (pk_test_...): " STRIPE_PK
if [ -z "$STRIPE_PK" ]; then
    echo "❌ Stripe Publishable Key is required!"
    exit 1
fi

# Get Stripe Secret Key
read -p "🔒 Enter your Stripe Secret Key (sk_test_...): " STRIPE_SK
if [ -z "$STRIPE_SK" ]; then
    echo "❌ Stripe Secret Key is required!"
    exit 1
fi

# Get Webhook Secret (optional for now)
read -p "🔗 Enter your Stripe Webhook Secret (whsec_... - optional): " STRIPE_WH

# Get Supabase URL
read -p "🗄️  Enter your Supabase URL (https://...supabase.co): " SUPABASE_URL
if [ -z "$SUPABASE_URL" ]; then
    echo "❌ Supabase URL is required!"
    exit 1
fi

# Get Supabase Anon Key
read -p "🔐 Enter your Supabase Anon Key (eyJ...): " SUPABASE_ANON
if [ -z "$SUPABASE_ANON" ]; then
    echo "❌ Supabase Anon Key is required!"
    exit 1
fi

# Get Supabase Service Role Key
read -p "🛡️  Enter your Supabase Service Role Key (eyJ...): " SUPABASE_SERVICE
if [ -z "$SUPABASE_SERVICE" ]; then
    echo "❌ Supabase Service Role Key is required!"
    exit 1
fi

# Update .env.local
echo ""
echo "📝 Updating .env.local..."

# Remove existing entries
grep -v "VITE_STRIPE_PUBLISHABLE_KEY\|VITE_STRIPE_SECRET_KEY\|VITE_STRIPE_WEBHOOK_SECRET\|VITE_SUPABASE_URL\|VITE_SUPABASE_ANON_KEY\|VITE_SUPABASE_SERVICE_ROLE_KEY" .env.local > .env.local.tmp || true
mv .env.local.tmp .env.local

# Add new entries
cat >> .env.local << EOF

# Stripe Configuration
VITE_STRIPE_PUBLISHABLE_KEY=${STRIPE_PK}
VITE_STRIPE_SECRET_KEY=${STRIPE_SK}
EOF

if [ ! -z "$STRIPE_WH" ]; then
    echo "VITE_STRIPE_WEBHOOK_SECRET=${STRIPE_WH}" >> .env.local
fi

cat >> .env.local << EOF

# Supabase Configuration
VITE_SUPABASE_URL=${SUPABASE_URL}
VITE_SUPABASE_ANON_KEY=${SUPABASE_ANON}
VITE_SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE}
EOF

echo "✅ Environment variables updated!"
echo ""

# Check if Supabase CLI is installed
if command -v supabase &> /dev/null; then
    echo "🚀 Deploying Stripe Edge Functions..."
    
    # Deploy edge functions
    supabase functions deploy stripe-create-customer --no-verify-jwt
    supabase functions deploy stripe-create-checkout-session --no-verify-jwt
    supabase functions deploy stripe-create-subscription --no-verify-jwt
    supabase functions deploy stripe-cancel-subscription --no-verify-jwt
    supabase functions deploy stripe-create-portal-session --no-verify-jwt
    supabase functions deploy stripe-webhook --no-verify-jwt
    
    echo "✅ Edge functions deployed!"
else
    echo "⚠️  Supabase CLI not found. Please install it and run:"
    echo "   npm install -g supabase"
    echo "   Then deploy functions manually:"
    echo "   supabase functions deploy stripe-create-customer --no-verify-jwt"
    echo "   supabase functions deploy stripe-create-checkout-session --no-verify-jwt"
    echo "   supabase functions deploy stripe-create-subscription --no-verify-jwt"
    echo "   supabase functions deploy stripe-cancel-subscription --no-verify-jwt"
    echo "   supabase functions deploy stripe-create-portal-session --no-verify-jwt"
    echo "   supabase functions deploy stripe-webhook --no-verify-jwt"
fi

echo ""
echo "🎯 Next Steps:"
echo "=============="
echo ""
echo "1. 🏪 Create Stripe Products:"
echo "   → Go to https://dashboard.stripe.com/products"
echo "   → Create 'Beacon Light Premium' (€55/month)"
echo "   → Create 'Beacon Light Teacher' (€150/month)"
echo "   → Copy the price IDs (price_...)"
echo ""
echo "2. 📝 Update Price IDs in src/types/subscription.ts:"
echo "   → Replace 'price_1RsBI0RrDZh0IzMXBc0rGV0t' with your Premium price ID"
echo "   → Replace 'price_1RsBIYRrDZh0IzMXeheMXIBE' with your Teacher price ID"
echo ""
echo "3. 🔗 Configure Webhook (if not done):"
echo "   → Go to https://dashboard.stripe.com/webhooks"
echo "   → Add endpoint: ${SUPABASE_URL}/functions/v1/stripe-webhook"
echo "   → Select events: invoice.payment_succeeded, invoice.payment_failed,"
echo "                    customer.subscription.deleted, customer.subscription.updated"
echo "   → Copy webhook secret and update VITE_STRIPE_WEBHOOK_SECRET"
echo ""
echo "4. 🧪 Test the System:"
echo "   → Start development server: npm run dev"
echo "   → Go to /app/subscription-test-complete"
echo "   → Run integration tests"
echo "   → Test upgrade flow with test card: 4242 4242 4242 4242"
echo ""
echo "5. 🚀 Production Deployment:"
echo "   → Replace test keys with live keys"
echo "   → Update webhook endpoint to production URL"
echo "   → Test with real payment methods"
echo ""
echo "🎉 Setup Complete! Your subscription system is ready."
echo ""
echo "📖 Need help? Check:"
echo "   → STRIPE_SETUP_GUIDE.md"
echo "   → STRIPE_PRODUCT_SETUP.md"
echo "   → /app/stripe-test (comprehensive integration test)"
echo ""
