-- ========================================
-- FIX STORAGE SETUP FOR IMAGE UPLOADS
-- ========================================
-- This script properly sets up storage for dashboard background images

-- ========================================
-- 1. CREATE STORAGE BUCKET (if it doesn't exist)
-- ========================================

-- Note: This requires admin privileges
-- If you get permission errors, create the bucket manually in Supabase Dashboard

-- ========================================
-- 2. SET UP STORAGE POLICIES
-- ========================================

-- Enable RLS on storage.objects if not already enabled
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can upload their own dashboard images" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own dashboard images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own dashboard images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own dashboard images" ON storage.objects;

-- Create new policies for dashboard_backgrounds bucket
CREATE POLICY "Users can upload their own dashboard images" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'dashboard_backgrounds' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can view their own dashboard images" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'dashboard_backgrounds' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can update their own dashboard images" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'dashboard_backgrounds' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can delete their own dashboard images" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'dashboard_backgrounds' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- ========================================
-- 3. VERIFY STORAGE SETUP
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

-- ========================================
-- 4. MANUAL STEPS REQUIRED
-- ========================================

-- If the above policies don't work, you need to:

-- 1. Go to Supabase Dashboard > Storage
-- 2. Click "Create a new bucket"
-- 3. Set bucket name: dashboard_backgrounds
-- 4. Check "Public bucket" 
-- 5. Set file size limit: 5MB
-- 6. Set allowed MIME types: image/*
-- 7. Click "Create bucket"

-- Then go to Storage > Policies and add these policies manually:

/*
Policy Name: Users can upload their own dashboard images
Operation: INSERT
Target roles: authenticated
Policy definition: 
bucket_id = 'dashboard_backgrounds' AND auth.uid()::text = (storage.foldername(name))[1]

Policy Name: Users can view their own dashboard images
Operation: SELECT  
Target roles: authenticated
Policy definition:
bucket_id = 'dashboard_backgrounds' AND auth.uid()::text = (storage.foldername(name))[1]

Policy Name: Users can update their own dashboard images
Operation: UPDATE
Target roles: authenticated  
Policy definition:
bucket_id = 'dashboard_backgrounds' AND auth.uid()::text = (storage.foldername(name))[1]

Policy Name: Users can delete their own dashboard images
Operation: DELETE
Target roles: authenticated
Policy definition:
bucket_id = 'dashboard_backgrounds' AND auth.uid()::text = (storage.foldername(name))[1]
*/
