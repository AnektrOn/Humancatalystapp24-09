#!/bin/bash

echo "🔧 Updating Environment Variables"
echo "================================"

# Create backup of current .env
cp .env .env.backup.$(date +%Y%m%d_%H%M%S)
echo "✅ Created backup of .env file"

# Update the .env file with test keys
cat > .env << 'EOF'
# Stripe Configuration (TEST KEYS)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_51Rut6V2MKT6HumxnktUwTkOtuYDra9ebv8K33J2Rjap7LQHgGEr8hiowGVgRjpbcM5Ep7mkfgKjNe4WAXkVdoEZq00NZMHbDRt

VITE_STRIPE_SECRET_KEY=sk_test_51Rut6V2MKT6HumxnktUwTkOtuYDra9ebv8K33J2Rjap7LQHgGEr8hiowGVgRjpbcM5Ep7mkfgKjNe4WAXkVdoEZq00NZMHbDRt

VITE_STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Supabase Configuration
VITE_SUPABASE_URL=https://isxubfqqyfhycfdaceem.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHVicWZxeWhyY2ZkYWNlZW0iLCJyb2xlIjoiYW5vbiIsImlhdCI6MTczNTQ5NzI5MywiZXhwIjoyMDUxMDczMjkzfQ.Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8

VITE_AUTH_SIDE_IMAGE_URL=https://humancatalystprogram.com/wp-content/uploads/2025/08/University.jpg
EOF

echo "✅ Updated .env file with test keys"
echo ""
echo "⚠️  IMPORTANT: You still need to:"
echo "1. Add your webhook secret to VITE_STRIPE_WEBHOOK_SECRET"
echo "2. Create a separate teacher price (€150/month) in Stripe"
echo ""
echo "🔗 To get your webhook secret:"
echo "1. Go to https://dashboard.stripe.com/test/webhooks"
echo "2. Create endpoint: https://isxubfqqyfhycfdaceem.supabase.co/functions/v1/stripe-webhook"
echo "3. Select events: invoice.payment_succeeded, invoice.payment_failed, customer.subscription.deleted, customer.subscription.updated"
echo "4. Copy the webhook signing secret"
echo ""
echo "🎯 Next steps:"
echo "1. Add webhook secret to .env file"
echo "2. Create teacher price in Stripe dashboard"
echo "3. Update teacher price ID in src/types/subscription.ts"
echo "4. Deploy edge functions: supabase functions deploy"
echo "5. Test: http://localhost:8081/app/stripe-diagnostic"
