#!/bin/bash

# Setup script for E2E testing environment
echo "🔧 Setting up E2E testing environment for Human Catalyst Beacon..."

# Check if we're in the correct directory
if [ ! -f "package.json" ]; then
    echo "❌ Please run this script from the project root directory"
    exit 1
fi

# Install dependencies if needed
echo "📦 Installing dependencies..."
npm install

# Create cypress directory structure if it doesn't exist
mkdir -p cypress/e2e
mkdir -p cypress/support
mkdir -p cypress/fixtures
mkdir -p scripts

echo "✅ Directory structure created"

# Make scripts executable
chmod +x scripts/*.sh

echo "✅ Scripts made executable"

# Verify Cypress installation
echo "🧪 Verifying Cypress installation..."
if npx cypress verify; then
    echo "✅ Cypress is properly installed and verified"
else
    echo "❌ Cypress verification failed"
    exit 1
fi

# Check if development server is running
echo "🌐 Checking development server..."
if curl -s http://localhost:5173 > /dev/null; then
    echo "✅ Development server is running on localhost:5173"
else
    echo "⚠️  Development server is not running"
    echo "💡 Start it with: npm run dev"
fi

# Check Supabase connectivity
echo "🗄️  Checking Supabase connectivity..."
SUPABASE_URL="https://isxubfqqyfhycfdaceem.supabase.co"
if curl -s "$SUPABASE_URL/rest/v1/" > /dev/null; then
    echo "✅ Supabase is accessible"
else
    echo "❌ Cannot connect to Supabase"
    echo "Please check your internet connection and Supabase configuration"
fi

echo ""
echo "🎉 E2E testing environment setup complete!"
echo ""
echo "Next steps:"
echo "1. Start development server: npm run dev"
echo "2. Run tests: npm run test:e2e:open"
echo "3. Or use headless mode: npm run test:e2e"
echo ""
echo "📖 For detailed instructions, see: cypress/README.md"
