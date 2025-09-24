#!/bin/bash

echo "🔗 Stripe Product ID Updater"
echo "============================"
echo ""

# Get Premium Product ID
echo "📝 Enter your Premium Product ID (starts with 'prod_'):"
read PREMIUM_PRODUCT_ID

echo "📝 Enter your Premium Price ID (starts with 'price_'):"
read PREMIUM_PRICE_ID

# Get Teacher Product ID
echo "📝 Enter your Teacher Product ID (starts with 'prod_'):"
read TEACHER_PRODUCT_ID

echo "📝 Enter your Teacher Price ID (starts with 'price_'):"
read TEACHER_PRICE_ID

echo ""
echo "🔄 Updating subscription configuration..."

# Update the subscription.ts file
sed -i.bak "s/stripePriceId: 'price_1ABC123DEF456GHI789JKL'/stripePriceId: '$PREMIUM_PRICE_ID'/g" src/types/subscription.ts
sed -i.bak "s/stripeProductId: 'prod_1ABC123DEF456GHI789JKL'/stripeProductId: '$PREMIUM_PRODUCT_ID'/g" src/types/subscription.ts

sed -i.bak "s/stripePriceId: 'price_1XYZ789ABC123DEF456GHI'/stripePriceId: '$TEACHER_PRICE_ID'/g" src/types/subscription.ts
sed -i.bak "s/stripeProductId: 'prod_1XYZ789ABC123DEF456GHI'/stripeProductId: '$TEACHER_PRODUCT_ID'/g" src/types/subscription.ts

echo "✅ Stripe IDs updated successfully!"
echo ""
echo "📋 Summary:"
echo "Premium Product: $PREMIUM_PRODUCT_ID"
echo "Premium Price: $PREMIUM_PRICE_ID"
echo "Teacher Product: $TEACHER_PRODUCT_ID"
echo "Teacher Price: $TEACHER_PRICE_ID"
echo ""
echo "🚀 Next steps:"
echo "1. Test your landing page"
echo "2. Try the subscription buttons"
echo "3. Check Stripe dashboard for payments"
echo ""
echo "💡 Backup file created: src/types/subscription.ts.bak" 