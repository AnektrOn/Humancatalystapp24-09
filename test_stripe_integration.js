// Test Stripe Integration
const testStripeIntegration = async () => {
  const SUPABASE_URL = 'https://isxubfqqyfhycfdaceem.supabase.co';
  const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzeHVicWZxeWh5Y2ZkYWNlZW0iLCJyb2xlIjoiYW5vbiIsImlhdCI6MTczNTQ5NzI5MywiZXhwIjoyMDUxMDczMjkzfQ.Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8Ej8';
  
  const EDGE_FUNCTION_BASE = `${SUPABASE_URL}/functions/v1`;
  
  console.log('Testing Stripe Edge Function...');
  
  try {
    const response = await fetch(`${EDGE_FUNCTION_BASE}/stripe-create-checkout-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ANON_KEY}`,
      },
      body: JSON.stringify({
        planId: 'paid-monthly',
        priceId: 'price_1RsBI0RrDZh0IzMXBc0rGV0t',
        userId: 'test-user-id',
        successUrl: 'http://localhost:8080/success',
        cancelUrl: 'http://localhost:8080/cancel',
      }),
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    const data = await response.text();
    console.log('Response body:', data);
    
    if (!response.ok) {
      console.error('Error:', response.status, response.statusText);
    }
  } catch (error) {
    console.error('Fetch error:', error);
  }
};

// Run the test
testStripeIntegration();
