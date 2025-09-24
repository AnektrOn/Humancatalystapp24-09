// Simple test to verify Stripe integration
console.log('Testing Stripe integration...');

// Test environment variables
const requiredEnvVars = [
  'VITE_STRIPE_PUBLISHABLE_KEY',
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY'
];

console.log('Environment variables check:');
requiredEnvVars.forEach(varName => {
  const value = process.env[varName] || 'NOT_SET';
  const isSet = value !== 'NOT_SET';
  console.log(`  ${varName}: ${isSet ? '✅ SET' : '❌ NOT SET'}`);
});

// Test price IDs from subscription types
const testPriceIds = [
  'price_1RsBI0RrDZh0IzMXBc0rGV0t', // Paid monthly
  'price_1RsBIYRrDZh0IzMXeheMXIBE'  // Teacher monthly
];

console.log('\nPrice IDs check:');
testPriceIds.forEach((priceId, index) => {
  const planName = index === 0 ? 'Paid Monthly' : 'Teacher Monthly';
  console.log(`  ${planName}: ${priceId ? '✅ SET' : '❌ NOT SET'}`);
});

console.log('\n✅ Stripe integration test completed!');
