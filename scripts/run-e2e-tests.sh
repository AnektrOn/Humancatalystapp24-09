#!/bin/bash

# End-to-End Test Runner for Human Catalyst Beacon
# This script runs the complete e2e test suite for the level-up workflow

echo "🚀 Starting Human Catalyst Beacon E2E Tests..."

# Check if development server is running
if ! curl -s http://localhost:5173 > /dev/null; then
    echo "❌ Development server is not running on localhost:5173"
    echo "Please start the development server with: npm run dev"
    exit 1
fi

echo "✅ Development server is running"

# Check if Cypress is installed
if ! command -v npx cypress &> /dev/null; then
    echo "❌ Cypress is not installed"
    echo "Installing Cypress..."
    npm install
fi

echo "✅ Cypress is available"

# Run the tests
echo "🧪 Running Level-Up Workflow Tests..."

# Option 1: Run tests in headless mode (CI/CD)
if [ "$1" = "--headless" ]; then
    echo "🤖 Running in headless mode..."
    npx cypress run --spec "cypress/e2e/level-up-workflow.cy.ts"
else
    # Option 2: Open Cypress GUI (development)
    echo "🖥️  Opening Cypress GUI..."
    npx cypress open
fi

echo "🎉 E2E tests completed!"
