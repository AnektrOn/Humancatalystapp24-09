#!/bin/bash

# Course Database Setup Script
# This script sets up the course database schema and inserts the course data

echo "🚀 Setting up Course Database..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "❌ Error: .env file not found. Please make sure your environment is configured."
    exit 1
fi

echo "📋 Step 1: Creating database schema..."
echo "Running: create_course_database_schema.sql"

# Note: You'll need to run this in your Supabase SQL editor or via CLI
echo "⚠️  Please run the following SQL in your Supabase SQL editor:"
echo "   - Open create_course_database_schema.sql"
echo "   - Copy and paste the contents into your Supabase SQL editor"
echo "   - Execute the script"
echo ""

echo "📋 Step 2: Inserting course data..."
echo "Running: insert_course_data.sql"

# Note: You'll need to run this in your Supabase SQL editor or via CLI
echo "⚠️  Please run the following SQL in your Supabase SQL editor:"
echo "   - Open insert_course_data.sql"
echo "   - Copy and paste the contents into your Supabase SQL editor"
echo "   - Execute the script"
echo ""

echo "📋 Step 3: Verifying database setup..."
echo "Running: verify_course_database.sql"

# Note: You'll need to run this in your Supabase SQL editor or via CLI
echo "⚠️  Please run the following SQL in your Supabase SQL editor:"
echo "   - Open verify_course_database.sql"
echo "   - Copy and paste the contents into your Supabase SQL editor"
echo "   - Execute the script to verify everything is working"
echo ""

echo "✅ Database setup instructions completed!"
echo ""
echo "🎯 Next steps:"
echo "1. Run the SQL scripts in your Supabase SQL editor"
echo "2. Test the course functionality in your app"
echo "3. Navigate to /app/courses to see the courses list"
echo "4. Click on a course to view its details"
echo ""

echo "📚 Course Information:"
echo "- Course ID: 1"
echo "- Title: Disaster Capitalism and the Global Shock Doctrine"
echo "- School: School of Foundational Knowledge"
echo "- Chapters: 3"
echo "- Lessons: 12"
echo ""

echo "🔗 Useful URLs:"
echo "- Courses List: http://localhost:8080/app/courses"
echo "- Course Detail: http://localhost:8080/app/courses/1"
echo ""
