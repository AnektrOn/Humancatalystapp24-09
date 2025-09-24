-- ========================================
-- SETUP DASHBOARD STORAGE BUCKET
-- ========================================
-- This script sets up the storage bucket for dashboard background images
-- Run this in Supabase SQL Editor after creating the bucket in the dashboard

-- ========================================
-- 1. CREATE STORAGE BUCKET (Run in Supabase Dashboard)
-- ========================================
-- Go to Storage in Supabase Dashboard and create a new bucket:
-- Name: dashboard_backgrounds
-- Public bucket: true
-- File size limit: 5MB
-- Allowed MIME types: image/*

-- ========================================
-- 2. CREATE STORAGE BUCKET AND POLICIES
-- ========================================

-- Note: Storage bucket creation and policies must be done through Supabase Dashboard
-- or using the Supabase CLI. The SQL approach below is for reference only.

-- ========================================
-- MANUAL STEPS REQUIRED:
-- ========================================

-- 1. Go to Supabase Dashboard > Storage
-- 2. Click "Create a new bucket"
-- 3. Set bucket name: dashboard_backgrounds
-- 4. Check "Public bucket" 
-- 5. Set file size limit: 5MB
-- 6. Set allowed MIME types: image/*
-- 7. Click "Create bucket"

-- ========================================
-- ALTERNATIVE: USE SUPABASE CLI
-- ========================================

-- If you have Supabase CLI installed, you can run:
-- supabase storage create dashboard_backgrounds --public --file-size-limit 5MB

-- ========================================
-- STORAGE POLICIES (Reference Only)
-- ========================================

-- These policies will be automatically created when you set up the bucket
-- through the dashboard, but here's what they should look like:

/*
-- Policy: Users can upload their own dashboard images
CREATE POLICY "Users can upload their own dashboard images" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'dashboard_backgrounds' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Users can view their own dashboard images  
CREATE POLICY "Users can view their own dashboard images" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'dashboard_backgrounds' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Users can update their own dashboard images
CREATE POLICY "Users can update their own dashboard images" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'dashboard_backgrounds' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- Policy: Users can delete their own dashboard images
CREATE POLICY "Users can delete their own dashboard images" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'dashboard_backgrounds' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );
*/

-- ========================================
-- 3. VERIFICATION QUERIES
-- ========================================

-- Check if policies were created
SELECT 
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE tablename = 'objects' 
AND schemaname = 'storage'
AND policyname LIKE '%dashboard%'
ORDER BY policyname;

-- Check if RLS is enabled on storage.objects
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename = 'objects' 
AND schemaname = 'storage';
