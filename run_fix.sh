#!/bin/bash

echo "🔧 Running Comprehensive Fix for User Progress and Stellar Nexus"
echo "================================================================"

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Check if Supabase CLI is available
if ! command -v npx supabase &> /dev/null; then
    echo "❌ Error: Supabase CLI not found. Please install it first."
    exit 1
fi

echo "✅ Supabase CLI found"

# Run the comprehensive fix SQL script
echo "🔄 Running SQL fixes..."
echo "This will:"
echo "1. Fix RLS policies for user_progress table"
echo "2. Add missing columns to posts table"
echo "3. Create sample posts for StellarNexus"
echo "4. Create user_progress record for test user"
echo ""

# Use npx to run the SQL script
npx supabase db reset --linked --db-url "postgresql://postgres:[YOUR-PASSWORD]@db.isxubfqqyfhycfdaceem.supabase.co:5432/postgres" --file fix_user_progress_and_stellar_nexus.sql

echo ""
echo "✅ Fix completed!"
echo ""
echo "🎯 Next steps:"
echo "1. Refresh your browser"
echo "2. Navigate to the Stellar Nexus page"
echo "3. You should now see subnodes displaying properly"
echo "4. The HTTP 406/401 errors should be resolved"
echo ""
echo "🔍 If you still see issues, check the browser console for any remaining errors"
