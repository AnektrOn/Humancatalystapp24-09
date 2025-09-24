#!/bin/bash

echo "🔧 Stripe Subscription System Setup"
echo "=================================="
echo ""

# Check if .env.local exists
if [ -f ".env.local" ]; then
    echo "📁 Found existing .env.local file"
    echo "   Backing up to .env.local.backup"
    cp .env.local .env.local.backup
else
    echo "📁 Creating new .env.local file"
fi

echo ""
echo "🔑 Please enter your Stripe configuration:"
echo ""

# Get Stripe publishable key
read -p "Enter your Stripe Publishable Key (pk_test_...): " STRIPE_PUBLISHABLE_KEY

# Get Stripe secret key
read -p "Enter your Stripe Secret Key (sk_test_...): " STRIPE_SECRET_KEY

# Get webhook secret
read -p "Enter your Stripe Webhook Secret (whsec_...): " STRIPE_WEBHOOK_SECRET

# Get Supabase URL
read -p "Enter your Supabase URL: " SUPABASE_URL

# Get Supabase anon key
read -p "Enter your Supabase Anon Key: " SUPABASE_ANON_KEY

echo ""
echo "📝 Creating .env.local file..."

# Create .env.local file
cat > .env.local << EOF
# Stripe Configuration
VITE_STRIPE_PUBLISHABLE_KEY=${STRIPE_PUBLISHABLE_KEY}
VITE_STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
VITE_STRIPE_WEBHOOK_SECRET=${STRIPE_WEBHOOK_SECRET}

# Supabase Configuration
VITE_SUPABASE_URL=${SUPABASE_URL}
VITE_SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}
EOF

echo "✅ Environment variables configured!"
echo ""
echo "📋 Next steps:"
echo "1. Update subscription plans in src/types/subscription.ts with your Stripe price IDs"
echo "2. Deploy the edge functions to Supabase"
echo "3. Configure webhook endpoint in Stripe dashboard"
echo "4. Test the integration using the SubscriptionTest component"
echo ""
echo "📖 See STRIPE_SETUP_GUIDE.md for detailed instructions"
echo "" 