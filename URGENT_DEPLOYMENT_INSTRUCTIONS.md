# 🚨 URGENT: Critical RLS Policy Fix Required

## The Problem
Your application is currently broken because new users cannot create `user_progress` records due to overly restrictive Row Level Security (RLS) policies.

**Error:** `new row violates row-level security policy for table "user_progress"`

## Immediate Fix Required

**STEP 1: Fix RLS Policies (CRITICAL)**
Go to your Supabase SQL Editor and run the contents of:
```
FIX_RLS_IMMEDIATE_USER_PROGRESS.sql
```

This will fix the RLS policies that are blocking user progress creation.

**STEP 2: Deploy Master Activity Function (RECOMMENDED)**
After fixing the RLS issue, run the contents of:
```
supabase/migrations/20250116000001_master_activity_function.sql
```

This creates the centralized activity recording system.

## What These Fixes Do

### RLS Policy Fix:
- ✅ Allows authenticated users to INSERT their own `user_progress` records
- ✅ Allows authenticated users to SELECT their own progress data  
- ✅ Allows authenticated users to UPDATE their own progress
- ✅ Maintains security - users can only access their own data

### Master Activity Function:
- ✅ Centralizes ALL XP awarding through a single, transactional function
- ✅ Ensures data consistency across all user activities
- ✅ Provides real-time updates through the DashboardContext

## Priority
1. **CRITICAL**: Run `FIX_RLS_IMMEDIATE_USER_PROGRESS.sql` first
2. **RECOMMENDED**: Run the master activity function second

After running step 1, your dashboard should load properly without RLS errors.
